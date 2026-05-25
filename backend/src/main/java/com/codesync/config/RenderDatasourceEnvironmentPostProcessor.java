package com.codesync.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Converts Render/Heroku-style DATABASE_URL (postgres://...) to Spring JDBC properties.
 */
public class RenderDatasourceEnvironmentPostProcessor implements EnvironmentPostProcessor {

    private static final String PROPERTY_SOURCE = "renderDatabase";

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String databaseUrl = environment.getProperty("DATABASE_URL");
        if (databaseUrl == null || databaseUrl.isBlank()) {
            return;
        }
        if (databaseUrl.startsWith("jdbc:")) {
            return;
        }

        try {
            ParsedDb parsed = parsePostgresUrl(databaseUrl);
            Map<String, Object> props = new HashMap<>();
            props.put("SPRING_DATASOURCE_URL", parsed.jdbcUrl());
            props.put("SPRING_DATASOURCE_USERNAME", parsed.username());
            props.put("SPRING_DATASOURCE_PASSWORD", parsed.password());
            props.put("SPRING_DATASOURCE_DRIVER_CLASS_NAME", "org.postgresql.Driver");

            environment.getPropertySources().addFirst(new MapPropertySource(PROPERTY_SOURCE, props));
        } catch (Exception e) {
            throw new IllegalStateException("Failed to parse DATABASE_URL for Render deployment", e);
        }
    }

    static ParsedDb parsePostgresUrl(String databaseUrl) {
        String normalized = databaseUrl.replaceFirst("^postgres(ql)?://", "");
        int at = normalized.lastIndexOf('@');
        if (at < 0) {
            throw new IllegalArgumentException("Invalid DATABASE_URL format");
        }

        String userInfo = normalized.substring(0, at);
        String hostAndDb = normalized.substring(at + 1);

        String username;
        String password = "";
        int colon = userInfo.indexOf(':');
        if (colon >= 0) {
            username = decode(userInfo.substring(0, colon));
            password = decode(userInfo.substring(colon + 1));
        } else {
            username = decode(userInfo);
        }

        String host;
        int port = 5432;
        String database;
        int slash = hostAndDb.indexOf('/');
        String hostPort = slash >= 0 ? hostAndDb.substring(0, slash) : hostAndDb;
        database = slash >= 0 ? hostAndDb.substring(slash + 1) : "codesync";
        if (database.contains("?")) {
            database = database.substring(0, database.indexOf('?'));
        }

        int portSep = hostPort.lastIndexOf(':');
        if (portSep >= 0) {
            host = hostPort.substring(0, portSep);
            port = Integer.parseInt(hostPort.substring(portSep + 1));
        } else {
            host = hostPort;
        }

        String jdbcUrl = String.format(
                "jdbc:postgresql://%s:%d/%s?sslmode=require",
                host, port, database
        );

        return new ParsedDb(jdbcUrl, username, password);
    }

    private static String decode(String value) {
        return URLDecoder.decode(value, StandardCharsets.UTF_8);
    }

    record ParsedDb(String jdbcUrl, String username, String password) {}
}
