package com.arcode.arcode.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.web.server.ResponseStatusException;

import com.arcode.arcode.DTO.LoginDTO;
import com.arcode.arcode.model.Clientes;
import com.arcode.arcode.repository.ClientesRepository;
import com.arcode.arcode.security.AuthInterceptor;
import com.arcode.arcode.security.Contrasenas;

@ExtendWith(MockitoExtension.class)
class ClientesControllerTest {
    @Mock
    private ClientesRepository clientesRepository;
    @InjectMocks
    private ClientesController controller;

    private MockHttpServletRequest request;

    @BeforeEach
    void preparar() {
        request = new MockHttpServletRequest();
    }

    private LoginDTO credenciales(String correo, String contrasena) {
        LoginDTO dto = new LoginDTO();
        dto.setCorreo(correo);
        dto.setContrasena(contrasena);
        return dto;
    }

    private Clientes cliente(String contrasenaGuardada, String estado) {
        return Clientes.builder().id_cliente(7L).nombre("Ana").correo("ana@correo.co")
            .contrasena(contrasenaGuardada).estado(estado).build();
    }

    private Clientes registro(String correo, String contrasena, Integer identificacion) {
        return Clientes.builder().nombre("Luis").correo(correo).telefono("3001112233")
            .contrasena(contrasena).identificacion(identificacion).direccion("Calle 1").build();
    }

    // ---------- login ----------

    @Test
    void loginConCorreoNoRegistradoDevuelve401() {
        when(clientesRepository.findByCorreo("x@y.co")).thenReturn(Optional.empty());

        ResponseEntity<?> r = controller.login(credenciales("x@y.co", "Clave1234*"), request);

        assertEquals(401, r.getStatusCode().value());
        assertEquals("El correo no está registrado", r.getBody());
    }

    @Test
    void loginConContrasenaIncorrectaDevuelve401() {
        when(clientesRepository.findByCorreo("ana@correo.co"))
            .thenReturn(Optional.of(cliente(Contrasenas.cifrar("Clave1234*"), "ACTIVO")));

        ResponseEntity<?> r = controller.login(credenciales("ana@correo.co", "mala"), request);

        assertEquals(401, r.getStatusCode().value());
        assertEquals("Contraseña incorrecta", r.getBody());
    }

    @Test
    void loginDeUnUsuarioSuspendidoDevuelve403() {
        when(clientesRepository.findByCorreo("ana@correo.co"))
            .thenReturn(Optional.of(cliente(Contrasenas.cifrar("Clave1234*"), "SUSPENDIDO")));

        ResponseEntity<?> r = controller.login(credenciales("ana@correo.co", "Clave1234*"), request);

        assertEquals(403, r.getStatusCode().value());
    }

    @Test
    void loginCorrectoGuardaElUsuarioEnLaSesion() {
        when(clientesRepository.findByCorreo("ana@correo.co"))
            .thenReturn(Optional.of(cliente(Contrasenas.cifrar("Clave1234*"), "ACTIVO")));

        ResponseEntity<?> r = controller.login(credenciales("ana@correo.co", "Clave1234*"), request);

        assertEquals(200, r.getStatusCode().value());
        assertEquals(7L, request.getSession().getAttribute(AuthInterceptor.USUARIO_SESION));
        verify(clientesRepository, never()).save(any());
    }

    @Test
    void loginMigraLasContrasenasAntiguasEnTextoPlano() {
        Clientes antiguo = cliente("vieja123", "ACTIVO");
        when(clientesRepository.findByCorreo("ana@correo.co")).thenReturn(Optional.of(antiguo));

        controller.login(credenciales("ana@correo.co", "vieja123"), request);

        assertTrue(Contrasenas.estaCifrada(antiguo.getContrasena()));
        verify(clientesRepository).save(antiguo);
    }

    // ---------- registro ----------

    @Test
    void registroConContrasenaCortaDevuelve400() {
        ResponseEntity<?> r = controller.register(registro("l@l.co", "corta", 1));
        assertEquals(400, r.getStatusCode().value());
    }

    @Test
    void registroSinCorreoDevuelve400() {
        ResponseEntity<?> r = controller.register(registro(" ", "Clave1234*", 1));
        assertEquals(400, r.getStatusCode().value());
    }

    @Test
    void registroConCorreoRepetidoDevuelve409() {
        when(clientesRepository.findByCorreo("l@l.co")).thenReturn(Optional.of(cliente("x", "ACTIVO")));

        ResponseEntity<?> r = controller.register(registro("l@l.co", "Clave1234*", 1));

        assertEquals(409, r.getStatusCode().value());
        verify(clientesRepository, never()).save(any());
    }

    @Test
    void registroConDocumentoRepetidoDevuelve409() {
        when(clientesRepository.findByCorreo("l@l.co")).thenReturn(Optional.empty());
        when(clientesRepository.findAllByIdentificacion(99)).thenReturn(List.of(cliente("x", "ACTIVO")));

        ResponseEntity<?> r = controller.register(registro("l@l.co", "Clave1234*", 99));

        assertEquals(409, r.getStatusCode().value());
    }

    @Test
    void registroCorrectoCifraLaContrasenaYQuedaActivo() {
        when(clientesRepository.findByCorreo("l@l.co")).thenReturn(Optional.empty());
        when(clientesRepository.findAllByIdentificacion(99)).thenReturn(List.of());
        when(clientesRepository.save(any(Clientes.class))).thenAnswer(i -> i.getArgument(0));
        Clientes nuevo = registro("l@l.co", "Clave1234*", 99);
        nuevo.setId_cliente(500L);

        ResponseEntity<?> r = controller.register(nuevo);

        assertEquals(201, r.getStatusCode().value());
        assertEquals("ACTIVO", nuevo.getEstado());
        assertEquals(null, nuevo.getId_cliente());
        assertNotEquals("Clave1234*", nuevo.getContrasena());
        assertTrue(Contrasenas.estaCifrada(nuevo.getContrasena()));
    }

    // ---------- sesion ----------

    @Test
    void meSinSesionDevuelve401() {
        assertEquals(401, controller.me(new MockHttpSession()).getStatusCode().value());
    }

    @Test
    void meConSesionDevuelveNombreYCorreo() {
        MockHttpSession sesion = new MockHttpSession();
        sesion.setAttribute(AuthInterceptor.USUARIO_SESION, 7L);
        when(clientesRepository.findById(7L)).thenReturn(Optional.of(cliente("x", "ACTIVO")));

        ResponseEntity<Map<String, String>> r = controller.me(sesion);

        assertEquals(200, r.getStatusCode().value());
        assertEquals("ana@correo.co", r.getBody().get("correo"));
    }

    @Test
    void meDeUnUsuarioEliminadoDevuelve401() {
        MockHttpSession sesion = new MockHttpSession();
        sesion.setAttribute(AuthInterceptor.USUARIO_SESION, 7L);
        when(clientesRepository.findById(7L)).thenReturn(Optional.empty());

        assertEquals(401, controller.me(sesion).getStatusCode().value());
    }

    @Test
    void logoutInvalidaLaSesion() {
        MockHttpSession sesion = new MockHttpSession();

        ResponseEntity<Void> r = controller.logout(sesion);

        assertEquals(204, r.getStatusCode().value());
        assertTrue(sesion.isInvalid());
    }

    // ---------- CRUD ----------

    @Test
    void getAllDevuelveLaLista() {
        when(clientesRepository.findAll()).thenReturn(List.of(cliente("x", "ACTIVO")));
        assertEquals(1, controller.getAll().size());
    }

    @Test
    void getByIdInexistenteDevuelveNull() {
        when(clientesRepository.findById(404L)).thenReturn(Optional.empty());
        assertEquals(null, controller.getById(404L));
    }

    @Test
    void actualizarCambiaLosDatosDelCliente() {
        Clientes guardado = cliente("x", "ACTIVO");
        when(clientesRepository.findByCorreo("nuevo@correo.co")).thenReturn(Optional.empty());
        when(clientesRepository.findById(7L)).thenReturn(Optional.of(guardado));
        when(clientesRepository.save(any(Clientes.class))).thenAnswer(i -> i.getArgument(0));
        Clientes datos = registro("nuevo@correo.co", null, 55);

        Clientes resultado = controller.update(7L, datos);

        assertEquals("nuevo@correo.co", resultado.getCorreo());
        assertEquals("Luis", resultado.getNombre());
    }

    @Test
    void actualizarConElCorreoDeOtroClienteDevuelveConflicto() {
        Clientes otro = cliente("x", "ACTIVO");
        otro.setId_cliente(99L);
        when(clientesRepository.findByCorreo("ana@correo.co")).thenReturn(Optional.of(otro));

        assertThrows(ResponseStatusException.class,
            () -> controller.update(7L, registro("ana@correo.co", null, 1)));
    }

    @Test
    void noSePuedeSuspenderLaPropiaCuenta() {
        MockHttpSession sesion = new MockHttpSession();
        sesion.setAttribute(AuthInterceptor.USUARIO_SESION, 7L);

        assertThrows(ResponseStatusException.class, () -> controller.actualizarEstado(7L, "SUSPENDIDO", sesion));
    }

    @Test
    void sePuedeSuspenderOtroCliente() {
        MockHttpSession sesion = new MockHttpSession();
        sesion.setAttribute(AuthInterceptor.USUARIO_SESION, 1L);
        Clientes guardado = cliente("x", "ACTIVO");
        when(clientesRepository.findById(7L)).thenReturn(Optional.of(guardado));
        when(clientesRepository.save(any(Clientes.class))).thenAnswer(i -> i.getArgument(0));

        assertEquals("SUSPENDIDO", controller.actualizarEstado(7L, "SUSPENDIDO", sesion).getEstado());
    }

    @Test
    void eliminarLlamaAlRepositorio() {
        controller.delete(7L);
        verify(clientesRepository).deleteById(7L);
    }
}
