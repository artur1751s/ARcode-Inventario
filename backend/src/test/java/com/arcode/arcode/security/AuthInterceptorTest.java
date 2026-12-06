package com.arcode.arcode.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockHttpSession;

import com.arcode.arcode.model.Clientes;
import com.arcode.arcode.repository.ClientesRepository;

@ExtendWith(MockitoExtension.class)
class AuthInterceptorTest {
    @Mock
    private ClientesRepository clientesRepository;

    private AuthInterceptor interceptor;
    private MockHttpServletResponse response;

    @BeforeEach
    void preparar() {
        interceptor = new AuthInterceptor(clientesRepository);
        response = new MockHttpServletResponse();
    }

    private MockHttpServletRequest peticion(String metodo, String ruta, Long usuarioId) {
        MockHttpServletRequest request = new MockHttpServletRequest(metodo, ruta);
        if (usuarioId != null) {
            MockHttpSession sesion = new MockHttpSession();
            sesion.setAttribute(AuthInterceptor.USUARIO_SESION, usuarioId);
            request.setSession(sesion);
        }
        return request;
    }

    private Clientes cliente(String estado) {
        return Clientes.builder().id_cliente(1L).estado(estado).build();
    }

    @Test
    void permiteElPasoConUnaSesionActiva() throws Exception {
        when(clientesRepository.findById(1L)).thenReturn(Optional.of(cliente("ACTIVO")));

        assertTrue(interceptor.preHandle(peticion("GET", "/api/productos", 1L), response, new Object()));
        assertEquals("no-store", response.getHeader("Cache-Control"));
    }

    @Test
    void sinSesionLaApiResponde401() throws Exception {
        assertFalse(interceptor.preHandle(peticion("GET", "/api/productos", null), response, new Object()));
        assertEquals(401, response.getStatus());
    }

    @Test
    void sinSesionUnaPaginaRedirigeAlLogin() throws Exception {
        assertFalse(interceptor.preHandle(peticion("GET", "/dashboard", null), response, new Object()));
        assertEquals(302, response.getStatus());
        assertEquals("/clientes/login", response.getRedirectedUrl());
    }

    @Test
    void unUsuarioSuspendidoPierdeLaSesion() throws Exception {
        when(clientesRepository.findById(1L)).thenReturn(Optional.of(cliente("SUSPENDIDO")));
        MockHttpServletRequest request = peticion("GET", "/api/pedidos", 1L);
        // Se guarda la sesion antes: una vez invalidada, request.getSession(false) devuelve null
        MockHttpSession sesion = (MockHttpSession) request.getSession(false);

        assertFalse(interceptor.preHandle(request, response, new Object()));
        assertEquals(401, response.getStatus());
        assertTrue(sesion.isInvalid());
    }

    @Test
    void unUsuarioEliminadoPierdeLaSesion() throws Exception {
        when(clientesRepository.findById(1L)).thenReturn(Optional.empty());

        assertFalse(interceptor.preHandle(peticion("GET", "/api/pedidos", 1L), response, new Object()));
        assertEquals(401, response.getStatus());
    }

    @Test
    void laPeticionPreviaDeCorsPasaSinSesion() throws Exception {
        MockHttpServletRequest request = peticion("OPTIONS", "/api/productos", null);
        request.addHeader("Access-Control-Request-Method", "POST");

        assertTrue(interceptor.preHandle(request, response, new Object()));
    }
}
