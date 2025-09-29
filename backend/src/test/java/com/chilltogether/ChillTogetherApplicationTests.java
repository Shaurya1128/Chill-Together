package com.chilltogether;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@TestPropertySource(locations = "classpath:application-test.properties")
class ChillTogetherApplicationTests {

    @Test
    void contextLoads() {
        // Test that the Spring application context loads successfully
        // This verifies that all beans are properly configured and dependencies are met
    }

    @Test
    void applicationStartsSuccessfully() {
        // Test that the application can start without throwing exceptions
        // This is implicitly tested by the context loading test above
    }
}