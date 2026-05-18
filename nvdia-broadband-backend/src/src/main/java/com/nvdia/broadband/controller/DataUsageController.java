package com.nvdia.broadband.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api/data-usage")
public class DataUsageController {

    @GetMapping("/{mobile}")
    public ResponseEntity<List<Map<String, Object>>> getUsageStats(@PathVariable String mobile) {
        // Generate mock data dynamically for the last 7 days
        List<Map<String, Object>> usageData = new ArrayList<>();
        LocalDate today = LocalDate.now();
        Random rand = new Random(mobile.hashCode()); // Predictable random based on mobile

        for (int i = 6; i >= 0; i--) {
            Map<String, Object> day = new HashMap<>();
            day.put("date", today.minusDays(i).toString());
            // Random GB between 2.0 and 15.0
            double gb = 2.0 + (rand.nextDouble() * 13.0);
            day.put("gbUsed", Math.round(gb * 10.0) / 10.0);
            usageData.add(day);
        }

        return ResponseEntity.ok(usageData);
    }
}
