package com.tuneup.tuneup.booking;

import com.tuneup.tuneup.booking.dto.BookingResponse;
import com.tuneup.tuneup.booking.dto.CreateBookingRequest;
import com.tuneup.tuneup.catalog.ServiceOffering;
import com.tuneup.tuneup.catalog.ServiceOfferingRepository;
import com.tuneup.tuneup.common.NotFoundException;
import com.tuneup.tuneup.common.SlotUnavailableException;
import com.tuneup.tuneup.user.UserAccount;
import com.tuneup.tuneup.user.UserAccountRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
public class BookingService {

    private static final List<BookingStatus> ACTIVE =
            List.of(BookingStatus.PENDING_PAYMENT, BookingStatus.CONFIRMED);

    private final BookingRepository bookings;
    private final ServiceOfferingRepository services;
    private final UserAccountRepository users;

    public BookingService(BookingRepository bookings, ServiceOfferingRepository services,
                          UserAccountRepository users) {
        this.bookings = bookings;
        this.services = services;
        this.users = users;
    }

    @Transactional
    public BookingResponse create(String customerEmail, CreateBookingRequest req) {
        UserAccount customer = users.findByEmail(customerEmail)
                .orElseThrow(() -> new NotFoundException("User not found"));
        ServiceOffering service = services.findById(req.serviceId())
                .filter(ServiceOffering::isActive)
                .orElseThrow(() -> new NotFoundException("Service not found"));

        Instant start = req.startsAt();
        Instant end = start.plus(Duration.ofMinutes(service.getDurationMinutes()));
        if (bookings.existsOverlapping(start, end, ACTIVE)) {
            throw new SlotUnavailableException("That time slot is already booked");
        }

        Booking booking = bookings.save(new Booking(customer, service, start, end,
                req.address(), req.pianoType(), req.pianoNotes()));
        return BookingResponse.from(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> findForCustomer(String email) {
        return bookings.findByCustomerEmailOrderByStartsAtDesc(email).stream()
                .map(BookingResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> findAll() {
        return bookings.findAllByOrderByStartsAtAsc().stream()
                .map(BookingResponse::from).toList();
    }

    @Transactional
    public BookingResponse updateStatus(Long id, BookingStatus newStatus) {
        Booking booking = bookings.findById(id)
                .orElseThrow(() -> new NotFoundException("Booking " + id + " not found"));
        booking.setStatus(newStatus);
        return BookingResponse.from(booking);
    }
}