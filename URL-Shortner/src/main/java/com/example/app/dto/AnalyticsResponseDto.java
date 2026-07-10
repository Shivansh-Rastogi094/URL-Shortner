package com.example.app.dto;

import java.util.Map;

public record AnalyticsResponseDto(
    long totalClicks,
    Map<String, Long> clicksByDate,
    Map<String, Long> clicksByReferrer,
    Map<String, Long> clicksByOs,
    Map<String, Long> clicksByBrowser
) {}
