package com.arcode.arcode.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.arcode.arcode.model.Clientes;

public interface ClientesRepository extends JpaRepository<Clientes, Long>{
    Optional<Clientes> findByCorreo(String correo);

    // Los metodos existsBy... fallan porque el id se llama id_cliente (el guion bajo se lee como separador de propiedades)
    List<Clientes> findAllByIdentificacion(Integer identificacion);
}