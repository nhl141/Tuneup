package com.tuneup.tuneup.config;

import com.stripe.Stripe;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

// config/StripeConfig.java
@Configuration
public class StripeConfig {
    public StripeConfig(@Value("${stripe.secret-key}") String secretKey) {
        Stripe.apiKey = secretKey;
    }
}


