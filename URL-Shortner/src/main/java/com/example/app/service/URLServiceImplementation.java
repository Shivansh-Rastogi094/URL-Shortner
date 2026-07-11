package com.example.app.service;

import org.apache.commons.lang3.RandomStringUtils;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import java.net.URI;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.example.app.dto.URLRequestDto;
import com.example.app.dto.URLResponseDto;
import com.example.app.dto.AnalyticsResponseDto;
import com.example.app.entity.URLEntity;
import com.example.app.entity.ClickAnalyticsEntity;
import com.example.app.repository.URLRepo;
import com.example.app.repository.ClickAnalyticsRepo;
import com.example.app.util.URLUtils;
import com.example.app.exception.BadRequestException;
import com.example.app.exception.ResourceNotFoundException;
import org.springframework.data.redis.core.RedisTemplate;
import java.util.concurrent.TimeUnit;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class URLServiceImplementation implements URLService {

	private final URLUtils urlUtil;
	private final URLRepo urlRepo;
	private final ClickAnalyticsRepo clickAnalyticsRepo;
	private final ModelMapper modelMapper;
	private final RedisTemplate<String, Object> redisTemplate;

	private URLEntity getUrlByShortcode(String shortcode) {
		String key = "url:" + shortcode;
		try {
			Object cached = redisTemplate.opsForValue().get(key);
			if (cached instanceof URLEntity) {
				return (URLEntity) cached;
			}
		} catch (Exception e) {
			System.err.println("Redis lookup failed: " + e.getMessage());
		}

		URLEntity urlEntity = urlRepo.findByShortcode(shortcode)
				.orElseThrow(() -> new ResourceNotFoundException("Shortcode not found: " + shortcode));

		try {
			redisTemplate.opsForValue().set(key, urlEntity, 1, TimeUnit.DAYS);
		} catch (Exception e) {
			System.err.println("Failed to write to Redis: " + e.getMessage());
		}

		return urlEntity;
	}

	@Override
	public URLResponseDto shortenUrl(URLRequestDto requestDto) {
		boolean isValid = urlUtil.isValid(requestDto.getUrl());
		if (!isValid) {
			throw new BadRequestException("Invalid or malformed URL");
		}

		String shortcode = null;
		int retries = 0;
		while (retries < 5) {
			String tempCode = RandomStringUtils.secure().nextAlphanumeric(7);
			if (!urlRepo.findByShortcode(tempCode).isPresent()) {
				shortcode = tempCode;
				break;
			}
			retries++;
		}

		if (shortcode == null) {
			throw new RuntimeException("Unable to generate unique shortcode");
		}

		URLEntity newurl = new URLEntity();
		newurl.setMainUrl(requestDto.getUrl());
		newurl.setShortcode(shortcode);
		urlRepo.save(newurl);

		try {
			String key = "url:" + shortcode;
			redisTemplate.opsForValue().set(key, newurl, 1, TimeUnit.DAYS);
		} catch (Exception e) {
			System.err.println("Failed to write to Redis: " + e.getMessage());
		}

		return modelMapper.map(newurl, URLResponseDto.class);
	}

	@Override
	public URI getRedirectionUri(String shortcode, String ipAddress, String userAgent, String referrer) {
		URLEntity urlEntity = getUrlByShortcode(shortcode);

		ClickAnalyticsEntity click = new ClickAnalyticsEntity();
		click.setUrlEntity(urlEntity);
		click.setClickedAt(LocalDateTime.now());
		click.setReferrer(referrer != null ? referrer : "Direct");
		click.setBrowser(urlUtil.getBrowser(userAgent));
		click.setOperatingSystem(urlUtil.getOperatingSystem(userAgent));
		click.setIpAddress(ipAddress);
		clickAnalyticsRepo.save(click);

		return URI.create(urlEntity.getMainUrl());
	}

	@Override
	public AnalyticsResponseDto getAnalytics(String shortcode) {
		URLEntity urlEntity = getUrlByShortcode(shortcode);

		Long urlId = urlEntity.getId();
		long totalClicks = clickAnalyticsRepo.countByUrlEntityId(urlId);

		LocalDateTime since = LocalDateTime.now().minusDays(30);
		List<Object[]> overTimeData = clickAnalyticsRepo.getClicksOverTime(urlId, since);
		Map<String, Long> clicksByDate = new LinkedHashMap<>();
		for (Object[] row : overTimeData) {
			clicksByDate.put(row[0].toString(), (Long) row[1]);
		}

		List<Object[]> referrerData = clickAnalyticsRepo.findReferrerStats(urlId);
		Map<String, Long> clicksByReferrer = new LinkedHashMap<>();
		for (Object[] row : referrerData) {
			clicksByReferrer.put((String) row[0], (Long) row[1]);
		}

		List<Object[]> osData = clickAnalyticsRepo.findOsStats(urlId);
		Map<String, Long> clicksByOs = new LinkedHashMap<>();
		for (Object[] row : osData) {
			clicksByOs.put((String) row[0], (Long) row[1]);
		}

		List<Object[]> browserData = clickAnalyticsRepo.findBrowserStats(urlId);
		Map<String, Long> clicksByBrowser = new LinkedHashMap<>();
		for (Object[] row : browserData) {
			clicksByBrowser.put((String) row[0], (Long) row[1]);
		}

		return new AnalyticsResponseDto(totalClicks, clicksByDate, clicksByReferrer, clicksByOs, clicksByBrowser);
	}
}
