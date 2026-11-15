package com.tuneup.tuneup.booking;

import com.tuneup.tuneup.booking.dto.BookingResponse;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/bookings")
public class AdminBookingController {

    private final BookingService bookingService;

    public AdminBookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    public List<BookingResponse> all() {
        return bookingService.findAll();
    }

    @PostMapping("/{id}/complete")
    public BookingResponse complete(@PathVariable Long id) {
        return bookingService.updateStatus(id, BookingStatus.COMPLETED);
    }

    @PostMapping("/{id}/cancel")
    public BookingResponse cancel(@PathVariable Long id) {
        return bookingService.updateStatus(id, BookingStatus.CANCELLED);
    }
}