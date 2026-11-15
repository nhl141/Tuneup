package com.tuneup.tuneup.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Serves the React app for its client-side routes, so deep links and page refreshes work.
 */
@Controller
public class SpaController {

    // Keep in sync with the routes in frontend/src/router.tsx
    static final String[] ROUTES = {"/book", "/bookings", "/admin"};

    @GetMapping({"/book", "/bookings", "/admin"})
    public String spa() {
        return "forward:/index.html";
    }
}
