package com.arcode.arcode.view;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import com.arcode.arcode.model.Clientes;
import com.arcode.arcode.repository.ClientesRepository;
import com.arcode.arcode.security.Contrasenas;

import jakarta.servlet.http.HttpSession;

@Controller
public class ClientesView {
    private static final String REACT_APP = "forward:/app/index.html";

    @Autowired
    private ClientesRepository clientesRepository;

    @GetMapping("/main/module/clientes")
    public String lista() {
        return REACT_APP;
    }

    @GetMapping("/clientes/register")
    public String form() {
        return REACT_APP;
    }

    @GetMapping("/clientes/login")
    public String main() {
        return REACT_APP;
    }

    @PostMapping("/clientes/logout")
    public ResponseEntity<Void> logout(HttpSession sesion) {
        sesion.invalidate();
        return ResponseEntity.noContent().build();
    }

    // Se conserva el registro tradicional para guardar la cuenta con la misma lógica y cifrado.
    @PostMapping("/clientes/save")
    public String save(@ModelAttribute Clientes clientes) {
        clientes.setId_cliente(null);

        if (clientes.getCorreo() == null || clientes.getCorreo().isBlank()
                || clientes.getContrasena() == null || clientes.getContrasena().length() < 8) {
            return "redirect:/clientes/register?invalido";
        }

        if (clientesRepository.existsByCorreo(clientes.getCorreo())) {
            return "redirect:/clientes/register?duplicado";
        }

        clientes.setEstado("ACTIVO");
        clientes.setContrasena(Contrasenas.cifrar(clientes.getContrasena()));
        clientesRepository.save(clientes);
        return "redirect:/clientes/login?registrado";
    }

    @PostMapping("/clientes/delete/{id}")
    public String delete(@PathVariable Long id, RedirectAttributes ra) {
        clientesRepository.deleteById(id);
        ra.addAttribute("message", "Cliente eliminado con exito");
        return "redirect:/main/clientes";
    }
}