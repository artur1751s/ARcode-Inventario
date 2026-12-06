package com.arcode.arcode.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.arcode.arcode.model.Productos;

public interface ProductosRepository extends JpaRepository<Productos, Long>{
    // Se usa @Query porque el guion bajo de id_bodega impide los metodos derivados (countById_bodega)
    @Query("select count(p) from Productos p where p.id_bodega = :idBodega")
    long contarPorBodega(@Param("idBodega") Long idBodega);
}
