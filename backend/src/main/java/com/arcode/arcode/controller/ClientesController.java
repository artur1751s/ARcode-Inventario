package com.arcode.arcode.controller;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.arcode.arcode.DTO.LoginDTO;
import com.arcode.arcode.model.Clientes;
import com.arcode.arcode.repository.ClientesRepository;
import com.arcode.arcode.security.AuthInterceptor;
import com.arcode.arcode.security.Contrasenas;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/clientes")
public class ClientesController {
    @Autowired private ClientesRepository clientesRepository;

    @GetMapping
    public List<Clientes> getAll() { return clientesRepository.findAll(); }

    @GetMapping("/me")
    public ResponseEntity<Map<String, String>> me(HttpSession sesion) {
        if (!(sesion.getAttribute(AuthInterceptor.USUARIO_SESION) instanceof Long id))
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        return clientesRepository.findById(id)
            .map(c -> ResponseEntity.ok(Map.of("nombre", String.valueOf(c.getNombre()), "correo", String.valueOf(c.getCorreo()))))
            .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDTO datos, HttpServletRequest request) {
        Optional<Clientes> cliente = clientesRepository.findByCorreo(datos.getCorreo());
        if (cliente.isEmpty()) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("El correo no está registrado");
        Clientes encontrado = cliente.get();
        if (!Contrasenas.coincide(datos.getContrasena(), encontrado.getContrasena()))
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Contraseña incorrecta");
        if (!"ACTIVO".equals(encontrado.getEstado()))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("El usuario se encuentra suspendido");
        if (!Contrasenas.estaCifrada(encontrado.getContrasena())) {
            encontrado.setContrasena(Contrasenas.cifrar(datos.getContrasena()));
            clientesRepository.save(encontrado);
        }
        request.getSession();
        request.changeSessionId();
        request.getSession().setAttribute(AuthInterceptor.USUARIO_SESION, encontrado.getId_cliente());
        return ResponseEntity.ok("Autenticación satisfactoria");
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Clientes cliente) {
        if (cliente.getCorreo() == null || cliente.getCorreo().isBlank()
                || cliente.getContrasena() == null || cliente.getContrasena().length() < 8)
            return ResponseEntity.badRequest().body("Revisa el correo y la contraseña (mínimo 8 caracteres)");
        if (clientesRepository.findByCorreo(cliente.getCorreo()).isPresent())
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Ese correo ya está registrado");
        if (cliente.getIdentificacion() != null && !clientesRepository.findAllByIdentificacion(cliente.getIdentificacion()).isEmpty())
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Ya existe un cliente con ese número de documento");
        cliente.setId_cliente(null);
        cliente.setEstado("ACTIVO");
        cliente.setContrasena(Contrasenas.cifrar(cliente.getContrasena()));
        return ResponseEntity.status(HttpStatus.CREATED).body(clientesRepository.save(cliente));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpSession sesion) {
        sesion.invalidate();
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public Clientes getById(@PathVariable Long id) { return clientesRepository.findById(id).orElse(null); }

    @PutMapping("/{id}")
    public Clientes update(@PathVariable Long id, @RequestBody Clientes datos) {
        boolean correoEnUso = clientesRepository.findByCorreo(datos.getCorreo())
            .map(otro -> !otro.getId_cliente().equals(id)).orElse(false);
        if (correoEnUso) throw new org.springframework.web.server.ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está registrado");
        return clientesRepository.findById(id).map(c -> {
            c.setNombre(datos.getNombre()); c.setIdentificacion(datos.getIdentificacion());
            c.setCorreo(datos.getCorreo()); c.setTelefono(datos.getTelefono()); c.setDireccion(datos.getDireccion());
            return clientesRepository.save(c);
        }).orElse(null);
    }

    @PutMapping("/{id}/estado")
    public Clientes actualizarEstado(@PathVariable Long id, @RequestBody String estado, HttpSession sesion) {
        if (id.equals(sesion.getAttribute(AuthInterceptor.USUARIO_SESION)) && !"ACTIVO".equals(estado))
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.CONFLICT, "No puedes suspender tu propia cuenta");
        return clientesRepository.findById(id).map(c -> { c.setEstado(estado); return clientesRepository.save(c); }).orElse(null);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { clientesRepository.deleteById(id); }
}