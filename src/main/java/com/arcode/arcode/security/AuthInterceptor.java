package com.arcode.arcode.security;

import org.springframework.web.servlet.HandlerInterceptor;

import com.arcode.arcode.repository.ClientesRepository;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

// Se ejecuta antes de cada peticion protegida y exige una sesion iniciada.
public class AuthInterceptor implements HandlerInterceptor {
    public static final String USUARIO_SESION = "usuarioId";

    private final ClientesRepository clientesRepository;

    public AuthInterceptor(ClientesRepository clientesRepository) {
        this.clientesRepository = clientesRepository;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        HttpSession sesion = request.getSession(false);

        if (sesion != null && sesion.getAttribute(USUARIO_SESION) instanceof Long id) {
            // Si el usuario fue suspendido o eliminado, la sesion deja de servir.
            boolean activo = clientesRepository.findById(id)
                    .map(cliente -> "ACTIVO".equals(cliente.getEstado()))
                    .orElse(false);

            if (activo) {
                // Evita ver paginas protegidas con el boton "atras" despues de salir.
                response.setHeader("Cache-Control", "no-store");
                return true;
            }

            sesion.invalidate();
        }

        String ruta = request.getRequestURI().substring(request.getContextPath().length());

        // Las API responden 401 para que React pueda cerrar la sesión visual; las pantallas redirigen al login.
        if (ruta.startsWith("/api/") || ruta.startsWith("/main/dashboard/pedidos/")) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        } else {
            response.sendRedirect(request.getContextPath() + "/clientes/login");
        }

        return false;
    }
}