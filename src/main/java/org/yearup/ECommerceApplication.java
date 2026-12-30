package org.yearup;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Starts the store's Spring Boot application.
 */
@SpringBootApplication
public class ECommerceApplication
{

    /**
     * Starts the application. If the {@code DB_NAME} environment variable is set, the
     * startup banner is read from {@code banner-<db name>.txt} on the classpath, with
     * the name in lowercase.
     *
     * @param args command-line arguments passed to Spring Boot
     */
    public static void main(String[] args) {
        String dbName = System.getenv("DB_NAME");
        if (dbName != null && !dbName.isBlank()) {
            String bannerResource = "classpath:banner-" + dbName.toLowerCase() + ".txt";
            System.setProperty("spring.banner.location", bannerResource);
        }
        SpringApplication.run(ECommerceApplication.class, args);
    }

}
