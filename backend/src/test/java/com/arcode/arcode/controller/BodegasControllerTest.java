package com.arcode.arcode.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import com.arcode.arcode.model.Bodegas;
import com.arcode.arcode.repository.BodegasRepository;
import com.arcode.arcode.repository.ProductosRepository;

@ExtendWith(MockitoExtension.class)
class BodegasControllerTest {
    @Mock private BodegasRepository repository;
    @Mock private ProductosRepository productosRepository;
    @InjectMocks private BodegasController controller;

    private Bodegas bodega(String nombre, String ubicacion) {
        return Bodegas.builder().nombre(nombre).ubicacion(ubicacion).build();
    }

    @Test
    void consultarDevuelveLaLista() {
        when(repository.findAll()).thenReturn(List.of(bodega("Principal", "Bogotá")));
        assertEquals(1, controller.getAll().size());
    }

    @Test
    void consultarPorIdInexistenteDevuelveNull() {
        when(repository.findById(9L)).thenReturn(Optional.empty());
        assertNull(controller.getById(9L));
    }

    @Test
    void crearGuardaLaBodegaSinEspaciosSobrantes() {
        when(repository.save(any(Bodegas.class))).thenAnswer(i -> i.getArgument(0));
        Bodegas nueva = bodega("  Principal ", " Bogotá  ");
        nueva.setId_bodega(77L);

        ResponseEntity<?> r = controller.create(nueva);

        assertEquals(200, r.getStatusCode().value());
        assertEquals("Principal", nueva.getNombre());
        assertEquals("Bogotá", nueva.getUbicacion());
        assertNull(nueva.getId_bodega());
    }

    @Test
    void crearSinNombreOUbicacionDevuelve400() {
        assertEquals(400, controller.create(bodega(" ", "Bogotá")).getStatusCode().value());
        assertEquals(400, controller.create(bodega("Principal", null)).getStatusCode().value());
        verify(repository, never()).save(any());
    }

    @Test
    void actualizarCambiaNombreYUbicacion() {
        Bodegas guardada = bodega("Vieja", "Cali");
        when(repository.findById(1L)).thenReturn(Optional.of(guardada));
        when(repository.save(any(Bodegas.class))).thenAnswer(i -> i.getArgument(0));

        ResponseEntity<?> r = controller.update(1L, bodega("Nueva", "Medellín"));

        assertEquals(200, r.getStatusCode().value());
        assertEquals("Nueva", guardada.getNombre());
        assertEquals("Medellín", guardada.getUbicacion());
    }

    @Test
    void actualizarInexistenteDevuelve404() {
        when(repository.findById(1L)).thenReturn(Optional.empty());
        assertEquals(404, controller.update(1L, bodega("Nueva", "Medellín")).getStatusCode().value());
    }

    @Test
    void actualizarConDatosVaciosDevuelve400() {
        assertEquals(400, controller.update(1L, bodega("", "Medellín")).getStatusCode().value());
    }

    @Test
    void eliminarUnaBodegaSinProductosLaBorra() {
        when(productosRepository.contarPorBodega(1L)).thenReturn(0L);

        assertEquals(204, controller.delete(1L).getStatusCode().value());
        verify(repository).deleteById(1L);
    }

    @Test
    void noSeEliminaUnaBodegaConProductos() {
        when(productosRepository.contarPorBodega(1L)).thenReturn(3L);

        ResponseEntity<?> r = controller.delete(1L);

        assertEquals(409, r.getStatusCode().value());
        verify(repository, never()).deleteById(any());
    }
}
