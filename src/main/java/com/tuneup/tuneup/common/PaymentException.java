package com.tuneup.tuneup.common;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

// common/PaymentException.java
@ResponseStatus(HttpStatus.BAD_GATEWAY)
public class PaymentException extends RuntimeException {
    public PaymentException(String message, Throwable cause) { super(message, cause); }
}
