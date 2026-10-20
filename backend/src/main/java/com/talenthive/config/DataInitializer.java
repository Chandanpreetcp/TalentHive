package com.talenthive.config;

import com.talenthive.model.Role;
import com.talenthive.model.User;
import com.talenthive.model.UserStatus;
import com.talenthive.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedAdmin();
        seedCandidate();
        seedEmployer();
    }

    private void seedAdmin() {
        final String email = "admin@talenthive.com";
        if (!userRepository.existsByEmailIgnoreCase(email)) {
            User admin = new User(
                    email,
                    passwordEncoder.encode("Admin@2026!"),
                    "Alex",
                    "Admin",
                    "+919876500001",
                    Role.ADMIN
            );
            admin.setStatus(UserStatus.ACTIVE);
            userRepository.save(admin);
            log.info("Default administrator account created: {}", email);
        }
    }

    private void seedCandidate() {
        final String email = "aman.sharma@example.com";
        if (!userRepository.existsByEmailIgnoreCase(email)) {
            User candidate = new User(
                    email,
                    passwordEncoder.encode("Password123!"),
                    "Aman",
                    "Sharma",
                    "+919876543210",
                    Role.CANDIDATE
            );
            candidate.setStatus(UserStatus.ACTIVE);
            userRepository.save(candidate);
            log.info("Default candidate account created: {}", email);
        }
    }

    private void seedEmployer() {
        final String email = "sarah.j@chanel.com";
        if (!userRepository.existsByEmailIgnoreCase(email)) {
            User employer = new User(
                    email,
                    passwordEncoder.encode("Password123!"),
                    "Sarah",
                    "Jenkins",
                    "+15559871234",
                    Role.EMPLOYER
            );
            employer.setStatus(UserStatus.ACTIVE);
            userRepository.save(employer);
            log.info("Default employer account created: {}", email);
        }
    }
}
