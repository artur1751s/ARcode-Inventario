package com.arcode.arcode.security;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import com.arcode.arcode.repository.ClientesRepository;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final ClientesRepository clientesRepository;
    public WebConfig(ClientesRepository clientesRepository) { this.clientesRepository = clientesRepository; }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new AuthInterceptor(clientesRepository))
            .addPathPatterns("/**")
            .excludePathPatterns("/api/clientes/login", "/api/clientes/register", "/api/clientes/logout", "/error");
    }
}