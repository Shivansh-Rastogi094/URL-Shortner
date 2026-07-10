package com.example.app.repository;

import com.example.app.entity.ClickAnalyticsEntity;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ClickAnalyticsRepo extends JpaRepository<ClickAnalyticsEntity, Long> {

    long countByUrlEntityId(Long urlId);

    @Query("SELECT DATE(c.clickedAt) as clickDate, COUNT(c) as clickCount " +
           "FROM ClickAnalyticsEntity c " +
           "WHERE c.urlEntity.id = :urlId " +
           "AND c.clickedAt >= :since " +
           "GROUP BY DATE(c.clickedAt) " +
           "ORDER BY DATE(c.clickedAt) ASC")
    List<Object[]> getClicksOverTime(@Param("urlId") Long urlId, @Param("since") LocalDateTime since);

    @Query("SELECT COALESCE(c.referrer, 'Direct') as name, COUNT(c) as value " +
           "FROM ClickAnalyticsEntity c " +
           "WHERE c.urlEntity.id = :urlId " +
           "GROUP BY c.referrer " +
           "ORDER BY COUNT(c) DESC")
    List<Object[]> findReferrerStats(@Param("urlId") Long urlId);

    @Query("SELECT COALESCE(c.operatingSystem, 'Unknown') as name, COUNT(c) as value " +
           "FROM ClickAnalyticsEntity c " +
           "WHERE c.urlEntity.id = :urlId " +
           "GROUP BY c.operatingSystem " +
           "ORDER BY COUNT(c) DESC")
    List<Object[]> findOsStats(@Param("urlId") Long urlId);

    @Query("SELECT COALESCE(c.browser, 'Unknown') as name, COUNT(c) as value " +
           "FROM ClickAnalyticsEntity c " +
           "WHERE c.urlEntity.id = :urlId " +
           "GROUP BY c.browser " +
           "ORDER BY COUNT(c) DESC")
    List<Object[]> findBrowserStats(@Param("urlId") Long urlId);
}
