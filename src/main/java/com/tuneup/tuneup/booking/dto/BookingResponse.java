package com.tuneup.tuneup.booking.dto;

import com.tuneup.tuneup.booking.Booking;
import com.tuneup.tuneup.booking.BookingStatus;
import com.tuneup.tuneup.booking.PianoType;

import java.time.Instant;

public record BookingResponse(Long id, String serviceName, Instant startsAt, Instant endsAt,
                              String address, PianoType pianoType, BookingStatus status,
                              int depositCents, String customerEmail) {

    public static BookingResponse from(Booking b) {
        return new BookingResponse(b.getId(), b.getService().getName(), b.getStartsAt(), b.getEndsAt(),
                b.getAddress(), b.getPianoType(), b.getStatus(),
                b.getService().getDepositCents(), b.getCustomer().getEmail());
    }
}