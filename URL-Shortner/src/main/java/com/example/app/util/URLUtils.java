package com.example.app.util;

import java.net.URI;

import org.springframework.stereotype.Component;

@Component
public class URLUtils {

	public boolean isValid(String url) {
		try {
			URI.create(url).toURL();
			return true;
		} catch (Exception e) {
			return false;
		}
	}
}
