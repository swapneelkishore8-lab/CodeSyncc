package com.codesync.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@ConfigurationProperties(prefix = "app.cors")
public class CorsProperties {

    private String allowedOrigins =
            "http://localhost:5173,http://localhost:3000,http://localhost";
    private String allowedOriginPatterns = "https://*.vercel.app";

    public List<String> resolveAllowedOriginPatterns() {
        List<String> patterns = new ArrayList<>();
        splitAndAdd(patterns, allowedOrigins);
        splitAndAdd(patterns, allowedOriginPatterns);
        return patterns;
    }

    private void splitAndAdd(List<String> target, String value) {
        if (value == null || value.isBlank()) {
            return;
        }
        Arrays.stream(value.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .forEach(target::add);
    }

    public String getAllowedOrigins() {
        return allowedOrigins;
    }

    public void setAllowedOrigins(String allowedOrigins) {
        this.allowedOrigins = allowedOrigins;
    }

    public String getAllowedOriginPatterns() {
        return allowedOriginPatterns;
    }

    public void setAllowedOriginPatterns(String allowedOriginPatterns) {
        this.allowedOriginPatterns = allowedOriginPatterns;
    }
}
