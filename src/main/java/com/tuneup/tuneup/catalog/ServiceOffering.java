package com.tuneup.tuneup.catalog;

import jakarta.persistence.*;

@Entity
@Table(name = "service_offering")
public class ServiceOffering {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;
    private int priceCents;
    private int depositCents;
    private int durationMinutes;
    private boolean active = true;

    protected ServiceOffering() {}

    public ServiceOffering(String name, int priceCents, int depositCents, int durationMinutes) {
        this.name = name;
        this.priceCents = priceCents;
        this.depositCents = depositCents;
        this.durationMinutes = durationMinutes;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public int getPriceCents() {
        return priceCents;
    }

    public void setPriceCents(int priceCents) {
        this.priceCents = priceCents;
    }

    public int getDepositCents() {
        return depositCents;
    }

    public void setDepositCents(int depositCents) {
        this.depositCents = depositCents;
    }

    public int getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(int durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    // ← generate getters and setters here

}
