package com.talenthive;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class TestDatabaseCleaner {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public void clean() {
        try {
            jdbcTemplate.execute("ALTER TABLE workforce_requirements DROP CONSTRAINT IF EXISTS workforce_requirements_hiring_type_check");
        } catch (Exception ignored) {
        }
        jdbcTemplate.execute("TRUNCATE TABLE users RESTART IDENTITY CASCADE");
    }
}
