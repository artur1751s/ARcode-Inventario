package com.arcode.arcode.view;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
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
    @Autowired
    private ClientesRepository clientesRepository;
    @GetMapping("/main/module/clientes")
    public String lista(Model model) {
        model.addAttribute("clientes", clientesRepository.findAll());
        return "components/clientes";
    }

    @GetMapping("/clientes/register")
    public String form(Model model) {
        model.addAttribute("clientes", new Clientes());
        return "auth/register";
    }

    @GetMapping("/clientes/login")
    public String main() {
        return "auth/login";
    }

    @PostMapping("/clientes/logout")
    public ResponseEntity<Void> logout(HttpSession sesion) {
        sesion.invalidate();
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/clientes/save")
    public String save(@ModelAttribute Clientes clientes) {
        // El registro siempre crea una cuenta nueva, nunca modifica una existente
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