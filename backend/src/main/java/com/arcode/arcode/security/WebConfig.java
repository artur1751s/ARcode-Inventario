package com.arcode.arcode.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import com.arcode.arcode.repository.ClientesRepository;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final ClientesRepository clientesRepository;
    private final String[] origenesPermitidos;

    public WebConfig(
            ClientesRepository clientesRepository,
            @Value("${arcode.cors.origenes}") String[] origenesPermitidos) {
        this.clientesRepository = clientesRepository;
        this.origenesPermitidos = origenesPermitidos;
    }

    // Politica CORS: solo el frontend puede llamar a la API desde el navegador.
    // allowCredentials permite enviar la cookie de sesion entre origenes.
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins(origenesPermitidos)
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .allowedHeaders("Content-Type")
            .allowCredentials(true)
            .maxAge(3600);
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new AuthInterceptor(clientesRepository))
            .addPathPatterns("/**")
            .excludePathPatterns("/api/clientes/login", "/api/clientes/register", "/api/clientes/logout", "/error");
    }
}