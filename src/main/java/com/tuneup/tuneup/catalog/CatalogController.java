package com.tuneup.tuneup.catalog;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class CatalogController {

    private final ServiceOfferingRepository services;

    public CatalogController(ServiceOfferingRepository services) {
        this.services = services;
    }

    @GetMapping
    public List<ServiceResponse> list() {
        return services.findByActiveTrueOrderByPriceCentsAsc().stream()
                .map(ServiceResponse::from)
                .toList();
    }
}