package com.nvdia.broadband.controller;

import com.nvdia.broadband.entity.ServiceRequest;
import com.nvdia.broadband.exception.ResourceNotFoundException;
import com.nvdia.broadband.repository.ServiceRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
public class ServiceRequestController {

    @Autowired
    private ServiceRequestRepository requestRepo;

    @PostMapping
    public ResponseEntity<?> createRequest(@RequestBody ServiceRequest request) {
        request.setStatus("OPEN");
        return ResponseEntity.ok(requestRepo.save(request));
    }

    @GetMapping
    public ResponseEntity<?> getAllRequests() {
        return ResponseEntity.ok(requestRepo.findAll());
    }

    @GetMapping("/{mobile}")
    public ResponseEntity<?> getRequestsByMobile(@PathVariable String mobile) {
        return ResponseEntity.ok(requestRepo.findByUserMobile(mobile));
    }

    @PutMapping("/{id}/resolve")
    public ResponseEntity<?> resolveRequest(@PathVariable Long id) {
        ServiceRequest req = requestRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        req.setStatus("RESOLVED");
        return ResponseEntity.ok(requestRepo.save(req));
    }
}
