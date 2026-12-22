package com.returnjar.controller;

import com.returnjar.dto.HealthResponse;
import com.returnjar.service.HealthService;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {
    private final HealthService healthService;

    public HealthController(HealthService healthService) {
        this.healthService = healthService;
    }

    @GetMapping
    public HealthResponse health() {
        return new HealthResponse("UP");
    }

    @GetMapping("/db")
    public HealthResponse databaseHealth() {
        healthService.checkDatabase();
        return new HealthResponse("UP");
    }

    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<HealthResponse> databaseUnavailable() {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(new HealthResponse("DOWN"));
    }
}
