package com.example.app.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.net.URI;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;

import com.example.app.dto.URLRequestDto;
import com.example.app.dto.URLResponseDto;
import com.example.app.entity.URLEntity;
import com.example.app.exception.BadRequestException;
import com.example.app.exception.ResourceNotFoundException;
import com.example.app.repository.ClickAnalyticsRepo;
import com.example.app.repository.URLRepo;
import com.example.app.util.URLUtils;

@ExtendWith(MockitoExtension.class)
public class URLServiceImplementationTest {

    @Mock
    private URLUtils urlUtil;

    @Mock
    private URLRepo urlRepo;

    @Mock
    private ClickAnalyticsRepo clickAnalyticsRepo;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private URLServiceImplementation service;

    @Test
    public void testShortenUrl_Success() {
        URLRequestDto request = new URLRequestDto();
        request.setUrl("https://google.com");

        when(urlUtil.isValid(anyString())).thenReturn(true);
        when(urlRepo.findByShortcode(anyString())).thenReturn(Optional.empty());

        URLResponseDto responseDto = new URLResponseDto();
        responseDto.setShortcode("abc1234");
        when(modelMapper.map(any(), eq(URLResponseDto.class))).thenReturn(responseDto);

        URLResponseDto result = service.shortenUrl(request);

        assertNotNull(result);
        assertEquals("abc1234", result.getShortcode());
        verify(urlRepo, times(1)).save(any(URLEntity.class));
    }

    @Test
    public void testShortenUrl_InvalidUrl() {
        URLRequestDto request = new URLRequestDto();
        request.setUrl("invalid-url");

        when(urlUtil.isValid(anyString())).thenReturn(false);

        assertThrows(BadRequestException.class, () -> {
            service.shortenUrl(request);
        });
    }

    @Test
    public void testGetRedirectionUri_NotFound() {
        when(urlRepo.findByShortcode("missing")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> {
            service.getRedirectionUri("missing", "127.0.0.1", "Mozilla", "Google");
        });
    }
}
