package com.tuneup.tuneup.booking.dto;

import com.tuneup.tuneup.booking.PianoType;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record CreateBookingRequest(
        @NotNull Long serviceId,
        @NotNull @Future Instant startsAt,
        @NotBlank @Size(max = 500) String address,
        @NotNull PianoType pianoType,
        @Size(max = 1000) String pianoNotes) {
}
