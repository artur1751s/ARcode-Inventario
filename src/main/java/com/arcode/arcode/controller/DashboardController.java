package com.arcode.arcode.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    @Value("${arcode.dashboard.stock-minimo:10}")
    private int stockMinimo;

    @GetMapping("/config")
    public Map<String, Integer> config() {
        return Map.of("stockMinimo", stockMinimo);
    }
}