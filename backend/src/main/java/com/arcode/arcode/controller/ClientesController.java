package com.arcode.arcode.controller;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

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
    @Autowired
    private ClientesRepository clientesRepository;

    @GetMapping
    public List<Clientes> getAll() {
        return clientesRepository.findAll();
    }

    // Datos del usuario que inicio sesion, para mostrarlos en el menu lateral
    @GetMapping("/me")
    public ResponseEntity<Map<String, String>> me(HttpSession sesion) {
        if (!(sesion.getAttribute(AuthInterceptor.USUARIO_SESION) instanceof Long id)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return clientesRepository.findById(id)
                .map(cliente -> ResponseEntity.ok(Map.of(
                        "nombre", String.valueOf(cliente.getNombre()),
                        "correo", String.valueOf(cliente.getCorreo()))))
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    @GetMapping("/{id}")
    public Clientes getById(@PathVariable Long id) {
        return clientesRepository.findById(id).orElse(null);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDTO datos, HttpServletRequest request) {
    // Buscar el cliente mediante su correo
    Optional<Clientes> cliente = clientesRepository.findByCorreo(datos.getCorreo());

    // Verificar que el cliente exista
    if (cliente.isEmpty()) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body("Error en la autenticación");
    }

    Clientes clienteEncontrado = cliente.get();

    // Verificar que la contraseña sea correcta
    if (!Contrasenas.coincide(datos.getContrasena(), clienteEncontrado.getContrasena())) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body("Error en la autenticación");
    }

    // Verificar que el cliente se encuentre activo
    if (!"ACTIVO".equals(clienteEncontrado.getEstado())) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("El usuario se encuentra suspendido");
    }

    // Las contraseñas antiguas en texto plano se cifran al primer ingreso
    if (!Contrasenas.estaCifrada(clienteEncontrado.getContrasena())) {
        clienteEncontrado.setContrasena(Contrasenas.cifrar(datos.getContrasena()));
        clientesRepository.save(clienteEncontrado);
    }

    // Si todas las validaciones son correctas, se inicia la sesion con un id nuevo
    request.getSession();
    request.changeSessionId();
    request.getSession().setAttribute(AuthInterceptor.USUARIO_SESION, clienteEncontrado.getId_cliente());

    return ResponseEntity.ok("Autenticación satisfactoria");
}

    @PutMapping("/{id}")
    public Clientes update(@PathVariable Long id, @RequestBody Clientes clientes) {
        boolean correoEnUso = clientesRepository.findByCorreo(clientes.getCorreo())
                .map(otro -> !otro.getId_cliente().equals(id))
                .orElse(false);

        if (correoEnUso) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está registrado");
        }

        return clientesRepository.findById(id).map(cliente -> {
            cliente.setNombre(clientes.getNombre());
            cliente.setIdentificacion(clientes.getIdentificacion());
            cliente.setCorreo(clientes.getCorreo());
            cliente.setTelefono(clientes.getTelefono());
            cliente.setDireccion(clientes.getDireccion());
            
            return clientesRepository.save(cliente);
        })
        .orElse(null);
    }

    @PutMapping("/{id}/estado")
    public Clientes actualizarEstado(@PathVariable Long id, @RequestBody String estado, HttpSession sesion) {
        // Nadie puede suspender su propia cuenta
        if (id.equals(sesion.getAttribute(AuthInterceptor.USUARIO_SESION)) && !"ACTIVO".equals(estado)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "No puedes suspender tu propia cuenta");
        }

        return clientesRepository.findById(id).map(cliente -> {
            cliente.setEstado(estado);
            
            return clientesRepository.save(cliente);
        })
        .orElse(null);
    }
    
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        clientesRepository.deleteById(id);
    }
}