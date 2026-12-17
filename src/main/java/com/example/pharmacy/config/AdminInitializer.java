package com.example.pharmacy.config;

import com.example.pharmacy.entity.Admin;
import com.example.pharmacy.repository.AdminRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;

@Component
@RequiredArgsConstructor
public class AdminInitializer implements CommandLineRunner {

    private final AdminRepository adminRepository;

    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username}")
    private String username;

    @Value("${app.admin.password}")
    private String password;

    @Override
    public void run(String... args) {

        if (adminRepository.count() > 0) {
            return;
        }

        if (password == null
                || password.isBlank()
                || password.length() < 12
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new IllegalStateException(
                    "Set a valid PHARMACY_ADMIN_PASSWORD"
            );
        }

        Admin admin = new Admin();

        admin.setUsername(username);

        admin.setPassword(
                passwordEncoder.encode(password)
        );

        adminRepository.save(admin);

        System.out.println(
                "Initial administrator account created."
        );
    }
}