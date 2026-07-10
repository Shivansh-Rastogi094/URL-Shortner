package com.example.app.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.URL;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class URLRequestDto {

    @NotBlank(message = "URL cannot be blank")
    @URL(message = "Malformed URL structure")
    @Size(max = 2083, message = "URL exceeds maximum length of 2083 characters")
    private String url;
}
