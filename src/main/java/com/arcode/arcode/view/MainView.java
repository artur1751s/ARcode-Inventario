package com.arcode.arcode.view;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/main")
public class MainView {
    private static final String REACT_APP = "forward:/app/index.html";

    @GetMapping
    public String main() {
        return REACT_APP;
    }

    // Conserva las URL principales anteriores y permite cargar rutas directas de React.
    @GetMapping("/{ruta}")
    public String ruta(@PathVariable String ruta) {
        return REACT_APP;
    }

    @GetMapping("/module/{ruta}")
    public String modulo(@PathVariable String ruta) {
        return REACT_APP;
    }
}