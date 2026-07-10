package com.example.app.controller;

import java.net.URI;

import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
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

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class URLController {
	private final URLService service;

	@PostMapping("/shorten")
	public URLResponseDto shortenUrl(@RequestBody URLRequestDto requestDto) {
		return service.shortenUrl(requestDto);
	}

	@GetMapping("/{shortCode}")
	public ResponseEntity getRedirectionUri(@PathVariable String shortCode){
		return ResponseEntity.status(301).location(service.getRedirectionUri(shortCode)).build();
	}
}
