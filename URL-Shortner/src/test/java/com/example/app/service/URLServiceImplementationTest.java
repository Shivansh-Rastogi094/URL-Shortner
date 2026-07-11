package com.example.app.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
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
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import java.net.URI;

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

    @Mock
    private RedisTemplate<String, Object> redisTemplate;

    @Mock
    private ValueOperations<String, Object> valueOperations;

    @InjectMocks
    private URLServiceImplementation service;

    @org.junit.jupiter.api.BeforeEach
    public void setUp() {
        lenient().when(redisTemplate.opsForValue()).thenReturn(valueOperations);
    }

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

    @Test
    public void testGetRedirectionUri_CacheHit() {
        String shortcode = "cache12";
        URLEntity entity = new URLEntity();
        entity.setId(1L);
        entity.setShortcode(shortcode);
        entity.setMainUrl("https://cached-url.com");

        when(valueOperations.get("url:" + shortcode)).thenReturn(entity);
        when(urlUtil.getBrowser(anyString())).thenReturn("Chrome");
        when(urlUtil.getOperatingSystem(anyString())).thenReturn("Windows");

        URI result = service.getRedirectionUri(shortcode, "127.0.0.1", "Mozilla", "Google");

        assertNotNull(result);
        assertEquals("https://cached-url.com", result.toString());
        verify(clickAnalyticsRepo, times(1)).save(any());
        // Verify database findByShortcode was NOT called due to cache hit
        verify(urlRepo, never()).findByShortcode(anyString());
    }

    @Test
    public void testGetRedirectionUri_CacheMiss() {
        String shortcode = "miss123";
        URLEntity entity = new URLEntity();
        entity.setId(2L);
        entity.setShortcode(shortcode);
        entity.setMainUrl("https://miss-url.com");

        when(valueOperations.get("url:" + shortcode)).thenReturn(null);
        when(urlRepo.findByShortcode(shortcode)).thenReturn(Optional.of(entity));
        when(urlUtil.getBrowser(anyString())).thenReturn("Chrome");
        when(urlUtil.getOperatingSystem(anyString())).thenReturn("Windows");

        URI result = service.getRedirectionUri(shortcode, "127.0.0.1", "Mozilla", "Google");

        assertNotNull(result);
        assertEquals("https://miss-url.com", result.toString());
        verify(clickAnalyticsRepo, times(1)).save(any());
        // Verify database findByShortcode was called
        verify(urlRepo, times(1)).findByShortcode(shortcode);
        // Verify it was saved to cache
        verify(valueOperations, times(1)).set(eq("url:" + shortcode), eq(entity), anyLong(), any());
    }
}
