package com.arcode.arcode.view;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import com.arcode.arcode.model.Pedidos;
import com.arcode.arcode.repository.PedidosRepository;

@Controller
public class PedidosView {
    @Autowired
    private PedidosRepository pedidosRepository;

    @GetMapping("/main/module/pedidos")
    public String lista() {
        return "forward:/app/index.html";
    }

    @PostMapping("/pedidos/save")
    public String save(@ModelAttribute("pedido") Pedidos pedidos, RedirectAttributes ra) {
        pedidosRepository.save(pedidos);
        ra.addAttribute("message", "Pedido creado con éxito");
        return "redirect:/main/pedidos";
    }

    @PostMapping("/pedidos/delete/{id}")
    public String delete(@PathVariable Long id, RedirectAttributes ra) {
        pedidosRepository.deleteById(id);
        ra.addAttribute("message", "Pedido eliminado con éxito");
        return "redirect:/main/pedidos";
    }
}