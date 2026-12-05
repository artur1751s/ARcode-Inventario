package com.arcode.arcode.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.arcode.arcode.model.Pedidos;
import com.arcode.arcode.model.Productos;
import com.arcode.arcode.model.Proveedores;
import com.arcode.arcode.repository.PedidosRepository;
import com.arcode.arcode.repository.ProductosRepository;
import com.arcode.arcode.repository.ProveedoresRepository;

// Pruebas del CRUD de productos, pedidos y proveedores (el repositorio se simula)
@ExtendWith(MockitoExtension.class)
class CrudControllersTest {
    @Mock private ProductosRepository productosRepository;
    @Mock private PedidosRepository pedidosRepository;
    @Mock private ProveedoresRepository proveedoresRepository;
    @InjectMocks private ProductosController productos;
    @InjectMocks private PedidosController pedidos;
    @InjectMocks private ProveedoresController proveedores;

    private Productos producto() {
        return Productos.builder().nombre("Café molido").descripcion("500 g").categoria("Café")
            .precio(18000.0).stock(40).id_bodega(1L).build();
    }

    private Proveedores proveedor() {
        return Proveedores.builder().nombre("Marta").correo("m@p.co").empresa("Cafés SA")
            .telefono("3100000000").identificacion(123).build();
    }

    // ---------- Productos ----------

    @Test
    void productosCrearGuardaElProducto() {
        Productos p = producto();
        when(productosRepository.save(p)).thenReturn(p);
        assertEquals(p, productos.create(p));
    }

    @Test
    void productosConsultarDevuelveLaLista() {
        when(productosRepository.findAll()).thenReturn(List.of(producto(), producto()));
        assertEquals(2, productos.getAll().size());
    }

    @Test
    void productosConsultarPorIdInexistenteDevuelveNull() {
        when(productosRepository.findById(9L)).thenReturn(Optional.empty());
        assertNull(productos.getById(9L));
    }

    @Test
    void productosActualizarConservaElIdDeLaRuta() {
        Productos p = producto();
        when(productosRepository.save(any(Productos.class))).thenAnswer(i -> i.getArgument(0));
        assertEquals(5L, productos.update(5L, p).getId_producto());
    }

    @Test
    void productosEliminarLlamaAlRepositorio() {
        productos.delete(5L);
        verify(productosRepository).deleteById(5L);
    }

    // ---------- Pedidos ----------

    @Test
    void pedidosCrearGuardaElPedido() {
        Pedidos p = Pedidos.builder().id_cliente(1L).fecha(LocalDate.of(2026, 12, 1)).estado_pedido("PENDIENTE").build();
        when(pedidosRepository.save(p)).thenReturn(p);
        assertEquals("PENDIENTE", pedidos.create(p).getEstado_pedido());
    }

    @Test
    void pedidosActualizarConservaElIdDeLaRuta() {
        Pedidos p = Pedidos.builder().fecha(LocalDate.now()).estado_pedido("ENTREGADO").build();
        when(pedidosRepository.save(any(Pedidos.class))).thenAnswer(i -> i.getArgument(0));
        assertEquals(3L, pedidos.update(3L, p).getId_pedido());
    }

    @Test
    void pedidosConsultarYEliminar() {
        when(pedidosRepository.findAll()).thenReturn(List.of());
        assertEquals(0, pedidos.getAll().size());
        pedidos.delete(3L);
        verify(pedidosRepository).deleteById(3L);
    }

    // ---------- Proveedores ----------

    @Test
    void proveedoresCrearAsignaEstadoActivoSiNoTrae() {
        Proveedores p = proveedor();
        when(proveedoresRepository.save(p)).thenReturn(p);
        assertEquals("ACTIVO", proveedores.create(p).getEstado());
    }

    @Test
    void proveedoresCrearRespetaElEstadoEnviado() {
        Proveedores p = proveedor();
        p.setEstado("SUSPENDIDO");
        when(proveedoresRepository.save(p)).thenReturn(p);
        assertEquals("SUSPENDIDO", proveedores.create(p).getEstado());
    }

    @Test
    void proveedoresActualizarCambiaLosDatos() {
        Proveedores guardado = proveedor();
        Proveedores nuevo = proveedor();
        nuevo.setEmpresa("Nueva empresa");
        when(proveedoresRepository.findById(2L)).thenReturn(Optional.of(guardado));
        when(proveedoresRepository.save(any(Proveedores.class))).thenAnswer(i -> i.getArgument(0));

        assertEquals("Nueva empresa", proveedores.update(2L, nuevo).getEmpresa());
    }

    @Test
    void proveedoresActualizarInexistenteDevuelveNull() {
        when(proveedoresRepository.findById(2L)).thenReturn(Optional.empty());
        assertNull(proveedores.update(2L, proveedor()));
    }

    @Test
    void proveedoresCambiarEstado() {
        when(proveedoresRepository.findById(2L)).thenReturn(Optional.of(proveedor()));
        when(proveedoresRepository.save(any(Proveedores.class))).thenAnswer(i -> i.getArgument(0));
        assertEquals("SUSPENDIDO", proveedores.actualizarEstado(2L, "SUSPENDIDO").getEstado());
    }

    @Test
    void proveedoresEliminarLlamaAlRepositorio() {
        proveedores.delete(2L);
        verify(proveedoresRepository).deleteById(2L);
    }
}
