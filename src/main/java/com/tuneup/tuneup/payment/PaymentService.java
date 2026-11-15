package com.tuneup.tuneup.payment;

import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import com.tuneup.tuneup.booking.Booking;
import com.tuneup.tuneup.catalog.ServiceOffering;
import com.tuneup.tuneup.common.PaymentException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;

@Service
public class PaymentService {

    private final String baseUrl;

    public PaymentService(@Value("${app.base-url}") String baseUrl) {
        this.baseUrl = baseUrl;
    }

    public Session createDepositCheckout(Booking booking) {
        ServiceOffering service = booking.getService();

        SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setCustomerEmail(booking.getCustomer().getEmail())
                .setClientReferenceId(booking.getId().toString())
                .putMetadata("bookingId", booking.getId().toString())
                .setSuccessUrl(baseUrl + "/bookings?paid=" + booking.getId())
                .setCancelUrl(baseUrl + "/bookings?cancelled=" + booking.getId())
                .setExpiresAt(Instant.now().plus(Duration.ofMinutes(31)).getEpochSecond())
                .addLineItem(SessionCreateParams.LineItem.builder()
                        .setQuantity(1L)
                        .setPriceData(SessionCreateParams.LineItem.PriceData.builder()
                                .setCurrency("usd")
                                .setUnitAmount((long) service.getDepositCents())
                                .setProductData(SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                        .setName("Deposit: " + service.getName())
                                        .build())
                                .build())
                        .build())
                .build();

        try {
            return Session.create(params);
        } catch (StripeException e) {
            throw new PaymentException("Could not start checkout: " + e.getMessage(), e);
        }
    }
}