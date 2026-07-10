package com.example.app.util;

import java.net.InetAddress;
import java.net.URI;
import org.springframework.stereotype.Component;

@Component
public class URLUtils {

	public boolean isValid(String url) {
		try {
			URI uri = URI.create(url);
			String scheme = uri.getScheme();
			if (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) {
				return false;
			}

			String host = uri.getHost();
			if (host == null || host.isBlank()) {
				return false;
			}

			if ("localhost".equalsIgnoreCase(host)) {
				return false;
			}

			InetAddress address = InetAddress.getByName(host);
			if (address.isLoopbackAddress() || 
				address.isLinkLocalAddress() || 
				address.isSiteLocalAddress() || 
				address.isAnyLocalAddress() ||
				address.isMulticastAddress()) {
				return false;
			}

			uri.toURL();
			return true;
		} catch (Exception e) {
			return false;
		}
	}

	public String getBrowser(String userAgent) {
		if (userAgent == null || userAgent.isBlank()) return "Unknown";
		String ua = userAgent.toLowerCase();
		if (ua.contains("edg")) return "Edge";
		if (ua.contains("chrome") && !ua.contains("chromium")) return "Chrome";
		if (ua.contains("safari") && !ua.contains("chrome")) return "Safari";
		if (ua.contains("firefox")) return "Firefox";
		if (ua.contains("opr") || ua.contains("opera")) return "Opera";
		return "Other";
	}

	public String getOperatingSystem(String userAgent) {
		if (userAgent == null || userAgent.isBlank()) return "Unknown";
		String ua = userAgent.toLowerCase();
		if (ua.contains("windows")) return "Windows";
		if (ua.contains("macintosh") || ua.contains("mac os x")) return "macOS";
		if (ua.contains("android")) return "Android";
		if (ua.contains("iphone") || ua.contains("ipad")) return "iOS";
		if (ua.contains("linux")) return "Linux";
		return "Other";
	}
}
