package com.tuneup.tuneup.payment;

import com.stripe.exception.EventDataObjectDeserializationException;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.EventDataObjectDeserializer;
import com.stripe.model.StripeObject;
import com.stripe.model.checkout.Session;
import com.stripe.net.Webhook;
import com.tuneup.tuneup.booking.BookingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/webhooks/stripe")
public class StripeWebhookController {

    private static final Logger log = LoggerFactory.getLogger(StripeWebhookController.class);

    private final BookingService bookingService;
    private final String webhookSecret;

    public StripeWebhookController(BookingService bookingService,
                                   @Value("${stripe.webhook-secret}") String webhookSecret) {
        this.bookingService = bookingService;
        this.webhookSecret = webhookSecret;
    }

    @PostMapping
    public ResponseEntity<Void> handle(@RequestBody String payload,
                                       @RequestHeader("Stripe-Signature") String signature) {
        Event event;
        try {
            event = Webhook.constructEvent(payload, signature, webhookSecret);
        } catch (SignatureVerificationException e) {
            log.warn("Rejected webhook with invalid signature");
            return ResponseEntity.badRequest().build();
        }

        switch (event.getType()) {
            case "checkout.session.completed" -> sessionFrom(event)
                    .filter(s -> "paid".equals(s.getPaymentStatus()))
                    .ifPresent(s -> bookingService.markPaid(s.getId()));
            case "checkout.session.expired" -> sessionFrom(event)
                    .ifPresent(s -> bookingService.markExpired(s.getId()));
            default -> log.debug("Ignoring Stripe event {}", event.getType());
        }
        return ResponseEntity.ok().build();
    }

    private Optional<Session> sessionFrom(Event event) {
        EventDataObjectDeserializer deserializer = event.getDataObjectDeserializer();
        try {
            StripeObject obj = deserializer.getObject().isPresent()
                    ? deserializer.getObject().get()
                    : deserializer.deserializeUnsafe();   // API versions differ: read it anyway
            return Optional.of((Session) obj);
        } catch (EventDataObjectDeserializationException e) {
            log.error("Could not read event {}", event.getId(), e);
            return Optional.empty();
        }
    }
}