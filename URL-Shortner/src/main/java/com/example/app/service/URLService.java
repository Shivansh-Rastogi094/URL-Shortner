package com.example.app.service;

import java.net.URI;
import com.example.app.dto.URLRequestDto;
import com.example.app.dto.URLResponseDto;
import com.example.app.dto.AnalyticsResponseDto;

public interface URLService {

	public URLResponseDto shortenUrl(URLRequestDto requestDto);

	public URI getRedirectionUri(String shortcode, String ipAddress, String userAgent, String referrer);

	public AnalyticsResponseDto getAnalytics(String shortcode);
}
