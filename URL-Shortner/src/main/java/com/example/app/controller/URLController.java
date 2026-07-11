package com.example.app.controller;

import java.net.URI;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.app.dto.URLRequestDto;
import com.example.app.dto.URLResponseDto;
import com.example.app.service.URLService;

import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "*")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class URLController {
	private final URLService service;

	@PostMapping("/shorten")
	public URLResponseDto shortenUrl(@jakarta.validation.Valid @RequestBody URLRequestDto requestDto) {
		return service.shortenUrl(requestDto);
	}

	@GetMapping("/{shortCode}")
	public ResponseEntity<Void> getRedirectionUri(
			@PathVariable String shortCode,
			jakarta.servlet.http.HttpServletRequest request) {
		String ip = request.getHeader("X-Forwarded-For");
		if (ip == null || ip.isBlank() || "unknown".equalsIgnoreCase(ip)) {
			ip = request.getRemoteAddr();
		}
		if (ip != null && ip.contains(",")) {
			ip = ip.split(",")[0].trim();
		}
		String userAgent = request.getHeader("User-Agent");
		String referrer = request.getHeader("Referer");

		URI uri = service.getRedirectionUri(shortCode, ip, userAgent, referrer);
		return ResponseEntity.status(org.springframework.http.HttpStatus.FOUND).location(uri).build();
	}

	@GetMapping("/analytics/{shortCode}")
	public ResponseEntity<com.example.app.dto.AnalyticsResponseDto> getAnalytics(@PathVariable String shortCode) {
		return ResponseEntity.ok(service.getAnalytics(shortCode));
	}
}
