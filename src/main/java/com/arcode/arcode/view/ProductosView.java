package com.arcode.arcode.view;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import com.arcode.arcode.model.Productos;
import com.arcode.arcode.repository.ProductosRepository;

@Controller
public class ProductosView {
    @Autowired
    private ProductosRepository productosRepository;

    @GetMapping("/main/module/inventario")
    public String lista() {
        return "forward:/app/index.html";
    }

    @PostMapping("/productos/save")
    public String save(@ModelAttribute("producto") Productos productos, RedirectAttributes ra) {
        productosRepository.save(productos);
        ra.addAttribute("message", "Producto creado con éxito");
        return "redirect:/main/inventario";
    }

    @PostMapping("/productos/delete/{id}")
    public String delete(@PathVariable Long id, RedirectAttributes ra) {
        productosRepository.deleteById(id);
        ra.addAttribute("message", "Producto eliminado con éxito");
        return "redirect:/main/inventario";
    }
}