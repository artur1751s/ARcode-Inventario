package com.arcode.arcode.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.arcode.arcode.model.Bodegas;
import com.arcode.arcode.repository.BodegasRepository;

@RestController
@RequestMapping("/api/bodegas")
public class BodegasController {
    @Autowired
    private BodegasRepository bodegasRepository;

    @GetMapping
    public List<Bodegas> getAll() {
        return bodegasRepository.findAll();
    }
}