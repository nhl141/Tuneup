package com.tuneup.tuneup.booking;

import com.tuneup.tuneup.booking.dto.BookingResponse;
import com.tuneup.tuneup.booking.dto.CheckoutResponse;
import com.tuneup.tuneup.booking.dto.CreateBookingRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CheckoutResponse create(@AuthenticationPrincipal OidcUser user,
                                   @Valid @RequestBody CreateBookingRequest request) {
        return bookingService.create(user.getEmail(), request);
    }

    @GetMapping("/mine")
    public List<BookingResponse> mine(@AuthenticationPrincipal OidcUser user) {
        return bookingService.findForCustomer(user.getEmail());
    }
}