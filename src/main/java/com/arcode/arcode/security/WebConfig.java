package com.arcode.arcode.security;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.arcode.arcode.repository.ClientesRepository;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final ClientesRepository clientesRepository;

    public WebConfig(ClientesRepository clientesRepository) {
        this.clientesRepository = clientesRepository;
    }

    // Las rutas de negocio siguen protegidas; la app y sus recursos estáticos pueden cargarse.
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new AuthInterceptor(clientesRepository))
                .addPathPatterns("/**")
                .excludePathPatterns(
                        "/clientes/login", "/clientes/register", "/clientes/save", "/clientes/logout",
                        "/api/clientes/login",
                        "/CSS/**", "/JS/**", "/img/**", "/app/**", "/favicon.ico", "/error");
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addRedirectViewController("/", "/main");
    }
}