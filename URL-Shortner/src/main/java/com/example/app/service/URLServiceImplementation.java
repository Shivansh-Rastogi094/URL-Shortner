package com.example.app.service;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.net.URI;

import org.apache.commons.lang3.RandomStringUtils;
import org.modelmapper.ModelMapper;
import com.example.app.dto.URLRequestDto;
import com.example.app.dto.URLResponseDto;
import com.example.app.entity.URLEntity;
import com.example.app.repository.URLRepo;
import com.example.app.util.URLUtils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class URLServiceImplementation implements URLService{

	private final URLUtils urlUtil;
	private final URLRepo urlRepo;
	private final ModelMapper modelMapper;
	
	@Override
	public URLResponseDto shortenUrl(URLRequestDto requestDto) {
		boolean isValid = urlUtil.isValid(requestDto.getUrl());
		if(!isValid) {
			throw new RuntimeException("INVALID URL");
		}
		try {
			String shortcode =RandomStringUtils.secure().nextAlphanumeric(7);
		URLEntity newurl = new URLEntity();
		newurl.setMainUrl(requestDto.getUrl());
		newurl.setShortcode(shortcode);
		urlRepo.save(newurl);
		URLResponseDto response = modelMapper.map(newurl, URLResponseDto.class);
		return response;
		} catch (DataIntegrityViolationException e) {
		
			String shortcode =RandomStringUtils.secure().nextAlphanumeric(7);
			URLEntity newurl = new URLEntity();
			newurl.setMainUrl(requestDto.getUrl());
			newurl.setShortcode(shortcode);
			urlRepo.save(newurl);
			URLResponseDto response = modelMapper.map(newurl, URLResponseDto.class);
			return response;
		}
	}

	@Override
	public URI getRedirectionUri(String shortcode) {
		String urlToBeParsed= urlRepo.findByShortcode(shortcode).map(URLEntity::getMainUrl).orElse("/");
		
		return URI.create(urlToBeParsed);
	}

}
