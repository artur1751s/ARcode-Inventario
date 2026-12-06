package com.arcode.arcode.controller;

import java.util.List;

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

import com.arcode.arcode.model.Bodegas;
import com.arcode.arcode.repository.BodegasRepository;
import com.arcode.arcode.repository.ProductosRepository;

@RestController
@RequestMapping("/api/bodegas")
public class BodegasController {
    private final BodegasRepository repository;
    private final ProductosRepository productosRepository;

    public BodegasController(BodegasRepository repository, ProductosRepository productosRepository) {
        this.repository = repository;
        this.productosRepository = productosRepository;
    }

    @GetMapping
    public List<Bodegas> getAll() { return repository.findAll(); }

    @GetMapping("/{id}")
    public Bodegas getById(@PathVariable Long id) { return repository.findById(id).orElse(null); }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Bodegas bodega) {
        if (esVacio(bodega.getNombre()) || esVacio(bodega.getUbicacion()))
            return ResponseEntity.badRequest().body("El nombre y la ubicación son obligatorios");
        bodega.setId_bodega(null);
        bodega.setNombre(bodega.getNombre().trim());
        bodega.setUbicacion(bodega.getUbicacion().trim());
        return ResponseEntity.ok(repository.save(bodega));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Bodegas datos) {
        if (esVacio(datos.getNombre()) || esVacio(datos.getUbicacion()))
            return ResponseEntity.badRequest().body("El nombre y la ubicación son obligatorios");
        return repository.findById(id).<ResponseEntity<?>>map(bodega -> {
            bodega.setNombre(datos.getNombre().trim());
            bodega.setUbicacion(datos.getUbicacion().trim());
            return ResponseEntity.ok(repository.save(bodega));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).body("La bodega no existe"));
    }

    // Una bodega con productos no se elimina: dejaria productos sin bodega
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        long productos = productosRepository.contarPorBodega(id);
        if (productos > 0)
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body("No se puede eliminar: la bodega tiene " + productos + " producto(s) asignado(s)");
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private boolean esVacio(String texto) { return texto == null || texto.isBlank(); }
}
