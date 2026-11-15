package com.tuneup.tuneup.user;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserAccountService {

    private final UserAccountRepository users;
    private final Set<String> adminEmails;

    public UserAccountService(UserAccountRepository users,
                              @Value("${app.admin-emails}") String adminEmails) {
        this.users = users;
        this.adminEmails = Arrays.stream(adminEmails.split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());
    }

    @Transactional
    public UserAccount syncFromLogin(String email, String fullName) {
        Role role = adminEmails.contains(email.toLowerCase()) ? Role.ADMIN : Role.CUSTOMER;
        UserAccount user = users.findByEmail(email)
                .orElseGet(() -> new UserAccount(email, fullName, role));
        user.setFullName(fullName);
        user.setRole(role);
        return users.save(user);
    }
}
