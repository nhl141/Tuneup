package com.tuneup.tuneup.catalog;

public record ServiceResponse(Long id, String name, String description,
                              int priceCents, int depositCents, int durationMinutes) {

    public static ServiceResponse from(ServiceOffering s) {
        return new ServiceResponse(s.getId(), s.getName(), s.getDescription(),
                s.getPriceCents(), s.getDepositCents(), s.getDurationMinutes());
    }
}
