package com.resolvex.incident;

import jakarta.validation.constraints.NotBlank;

public record IncidentRequest(
        @NotBlank String title,
        @NotBlank String description,
        @NotBlank String category,
        @NotBlank String severity,
        String status,
        String reporter
) {}
