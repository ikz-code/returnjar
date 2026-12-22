package com.returnjar.service;

import com.returnjar.repository.HealthRepository;
import org.springframework.stereotype.Service;

@Service
public class HealthService {
    private final HealthRepository healthRepository;

    public HealthService(HealthRepository healthRepository) {
        this.healthRepository = healthRepository;
    }

    public void checkDatabase() {
        healthRepository.checkConnection();
    }
}
