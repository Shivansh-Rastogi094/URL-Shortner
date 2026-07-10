package com.example.app.service;

import java.net.URI;

import org.springframework.stereotype.Service;

import com.example.app.dto.URLRequestDto;
import com.example.app.dto.URLResponseDto;

@Service
public interface URLService {

	public URLResponseDto shortenUrl(URLRequestDto requestDto);

	public URI getRedirectionUri(String shortcode);
}
