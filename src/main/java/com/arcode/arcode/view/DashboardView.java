package com.arcode.arcode.view;

import java.text.Normalizer;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

import com.arcode.arcode.model.Pedidos;
import com.arcode.arcode.repository.PedidosRepository;

@Controller
public class DashboardView {
    @Autowired
    private PedidosRepository pedidosRepository;

    @GetMapping("/main/module/dashboard")
    public String main() {
        return "forward:/app/index.html";
    }

    // La acción se mantiene en Spring para conservar la regla de no cancelar pedidos cerrados.
    @PostMapping("/main/dashboard/pedidos/{id}/cancelar")
    public ResponseEntity<Void> cancelarPedido(@PathVariable Long id) {
        Pedidos pedido = pedidosRepository.findById(id).orElse(null);
        if (pedido == null) {
            return ResponseEntity.notFound().build();
        }

        String tipo = tipoEstado(pedido.getEstado_pedido());
        if (tipo.equals("entregado") || tipo.equals("cancelado")) {
            return ResponseEntity.status(409).build();
        }

        pedido.setEstado_pedido("CANCELADO");
        pedidosRepository.save(pedido);
        return ResponseEntity.noContent().build();
    }

    private static String tipoEstado(String estado) {
        String valor = Normalizer.normalize(estado == null ? "" : estado, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT);

        if (valor.matches(".*\\b(cancel|anulad).*")) return "cancelado";
        if (valor.matches(".*(\\bpendiente|\\b(no|sin) (entreg|complet|finaliz)).*")) return "pendiente";
        if (valor.matches(".*\\b(entregad|complet|finaliz).*")) return "entregado";
        if (valor.matches(".*\\b(proceso|enviad|envio|camino|prepara|transito|despach).*")) return "proceso";
        return "otro";
    }
}