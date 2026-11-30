package com.arcode.arcode.view;

import java.text.Normalizer;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

import com.arcode.arcode.model.Bodegas;
import com.arcode.arcode.model.Clientes;
import com.arcode.arcode.model.Pedidos;
import com.arcode.arcode.model.Productos;
import com.arcode.arcode.repository.BodegasRepository;
import com.arcode.arcode.repository.ClientesRepository;
import com.arcode.arcode.repository.PedidosRepository;
import com.arcode.arcode.repository.ProductosRepository;
import com.arcode.arcode.repository.ProveedoresRepository;

@SuppressWarnings("null")
@Controller
public class DashboardView {
    @Autowired
    private ProductosRepository productosRepository;

    @Autowired
    private PedidosRepository pedidosRepository;

    @Autowired
    private ClientesRepository clientesRepository;

    @Autowired
    private ProveedoresRepository proveedoresRepository;

    @Autowired
    private BodegasRepository bodegasRepository;

    // Un producto con este stock o menos se considera "stock bajo"
    @Value("${arcode.dashboard.stock-minimo:10}")
    private int stockMinimo;

    public record FilaProducto(String nombre, String categoria, String bodega, int stock, double precio, double valorTotal) {}

    // porcentaje: ancho de la barra respecto al valor mas alto de la grafica
    public record Barra(String etiqueta, double valor, double porcentaje) {}

    public record FilaPedido(Long id, String cliente, String fecha, String estado, String tipo) {}

    @GetMapping("/main/module/dashboard")
    public String main(Model model) {
        Map<Long, String> bodegas = bodegasRepository.findAll().stream()
                .collect(Collectors.toMap(Bodegas::getId_bodega, b -> texto(b.getNombre(), "Sin nombre")));
        Map<Long, String> clientes = clientesRepository.findAll().stream()
                .collect(Collectors.toMap(Clientes::getId_cliente, c -> texto(c.getNombre(), "Sin nombre")));

        // Inventario
        List<FilaProducto> productos = productosRepository.findAll().stream()
                .map(p -> filaProducto(p, bodegas))
                .sorted(Comparator.comparingDouble(FilaProducto::valorTotal).reversed())
                .toList();

        List<FilaProducto> stockBajo = productos.stream()
                .filter(p -> p.stock() <= stockMinimo)
                .sorted(Comparator.comparingInt(FilaProducto::stock))
                .toList();

        // Pedidos (los mas recientes primero)
        List<FilaPedido> pedidos = pedidosRepository.findAll().stream()
                .sorted(Comparator.comparing(Pedidos::getFecha, Comparator.nullsFirst(Comparator.<LocalDate>naturalOrder()))
                        .thenComparing(Pedidos::getId_pedido)
                        .reversed())
                .map(p -> filaPedido(p, clientes))
                .toList();

        // Pendiente = todo lo que no se ha entregado ni cancelado
        List<FilaPedido> pendientes = pedidos.stream()
                .filter(p -> !p.tipo().equals("entregado") && !p.tipo().equals("cancelado"))
                .toList();

        model.addAttribute("valorInventario", productos.stream().mapToDouble(FilaProducto::valorTotal).sum());
        model.addAttribute("unidades", productos.stream().mapToLong(FilaProducto::stock).sum());
        model.addAttribute("productos", productos);
        model.addAttribute("stockBajo", stockBajo);
        model.addAttribute("stockMinimo", stockMinimo);

        model.addAttribute("totalPedidos", pedidos.size());
        model.addAttribute("pendientes", pendientes);
        model.addAttribute("recientes", pedidos.stream().limit(5).toList());

        model.addAttribute("clientesActivos", clientesRepository.findAll().stream()
                .filter(c -> "ACTIVO".equals(c.getEstado())).count());
        model.addAttribute("proveedoresActivos", proveedoresRepository.findAll().stream()
                .filter(p -> "ACTIVO".equals(p.getEstado())).count());

        model.addAttribute("porCategoria", barras(productos, FilaProducto::categoria, FilaProducto::valorTotal));
        model.addAttribute("porBodega", barras(productos, FilaProducto::bodega, FilaProducto::valorTotal));
        model.addAttribute("porEstado", barras(pedidos, p -> nombreTipo(p.tipo()), p -> 1));

        return "components/dashboard";
    }

    // Cambia solo el estado del pedido; el resto de sus datos no se toca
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

    private FilaProducto filaProducto(Productos p, Map<Long, String> bodegas) {
        int stock = p.getStock() == null ? 0 : p.getStock();
        double precio = p.getPrecio() == null ? 0 : p.getPrecio();

        return new FilaProducto(
                texto(p.getNombre(), "Sin nombre"),
                texto(p.getCategoria(), "Sin categoría"),
                bodegas.getOrDefault(p.getId_bodega(), "Sin bodega"),
                stock,
                precio,
                precio * stock);
    }

    private FilaPedido filaPedido(Pedidos p, Map<Long, String> clientes) {
        return new FilaPedido(
                p.getId_pedido(),
                clientes.getOrDefault(p.getId_cliente(), "Cliente no encontrado"),
                p.getFecha() == null ? "Sin fecha" : p.getFecha().toString(),
                texto(p.getEstado_pedido(), "Sin estado"),
                tipoEstado(p.getEstado_pedido()));
    }

    // El estado se escribe a mano, por eso se agrupa sin importar mayusculas ni tildes
    private static String tipoEstado(String estado) {
        String e = Normalizer.normalize(texto(estado, ""), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT);

        if (e.matches(".*\\b(cancel|anulad).*")) return "cancelado";
        if (e.matches(".*(\\bpendiente|\\b(no|sin) (entreg|complet|finaliz)).*")) return "pendiente";
        if (e.matches(".*\\b(entregad|complet|finaliz).*")) return "entregado";
        if (e.matches(".*\\b(proceso|enviad|envio|camino|prepara|transito|despach).*")) return "proceso";
        return "otro";
    }

    private static String nombreTipo(String tipo) {
        return switch (tipo) {
            case "pendiente" -> "Pendientes";
            case "proceso" -> "En proceso";
            case "entregado" -> "Entregados";
            case "cancelado" -> "Cancelados";
            default -> "Otros";
        };
    }

    private static <T> List<Barra> barras(List<T> datos, Function<T, String> grupo, Function<T, Number> valor) {
        Map<String, Double> totales = datos.stream().collect(Collectors.groupingBy(
                grupo, LinkedHashMap::new, Collectors.summingDouble(d -> valor.apply(d).doubleValue())));
        double maximo = totales.values().stream().mapToDouble(Double::doubleValue).max().orElse(0);

        List<Barra> barras = new ArrayList<>();
        totales.forEach((etiqueta, total) ->
                barras.add(new Barra(etiqueta, total, maximo == 0 ? 0 : total * 100 / maximo)));
        barras.sort(Comparator.comparingDouble(Barra::valor).reversed());

        return barras;
    }

    private static String texto(String valor, String porDefecto) {
        return valor == null || valor.isBlank() ? porDefecto : valor.trim();
    }
}