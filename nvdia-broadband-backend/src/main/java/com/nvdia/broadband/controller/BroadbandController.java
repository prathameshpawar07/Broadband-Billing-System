package com.nvdia.broadband.controller;

import com.nvdia.broadband.entity.Bill;
import com.nvdia.broadband.entity.BroadbandPlans;
import com.nvdia.broadband.service.BroadbandService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.nvdia.broadband.service.PdfService;
import java.io.ByteArrayInputStream;

@RestController
@RequestMapping("/api/broadband")
public class BroadbandController {

    @Autowired
    private BroadbandService broadbandService;

    @Autowired
    private PdfService pdfService;

    @GetMapping("/plans")
    public ResponseEntity<?> getPlans() {
        return ResponseEntity.ok(broadbandService.getAllPlans());
    }

    @PostMapping("/plans")
    public ResponseEntity<?> addPlan(@RequestBody BroadbandPlans plan) {
        return ResponseEntity.ok(broadbandService.addPlan(plan));
    }

    @DeleteMapping("/plans/{id}")
    public ResponseEntity<?> deletePlan(@PathVariable Long id) {
        broadbandService.deletePlan(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/bills")
    public ResponseEntity<?> getAllBills() {
        return ResponseEntity.ok(broadbandService.getAllBills());
    }

    @GetMapping("/bills/{mobile}")
    public ResponseEntity<?> getBillsByMobile(@PathVariable String mobile) {
        return ResponseEntity.ok(broadbandService.getBillsByMobile(mobile));
    }

    @PostMapping("/bills")
    public ResponseEntity<?> generateBill(@RequestBody Bill bill) {
        return ResponseEntity.ok(broadbandService.generateBill(bill));
    }

    @PutMapping("/bills/{id}/pay")
    public ResponseEntity<?> payBill(@PathVariable Long id) {
        return ResponseEntity.ok(broadbandService.updateBillStatus(id, "PAID"));
    }

    @GetMapping(value = "/bills/{id}/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<InputStreamResource> downloadInvoice(@PathVariable Long id) {
        Bill bill = broadbandService.getBillById(id);
        ByteArrayInputStream bis = pdfService.generateInvoice(bill);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "inline; filename=invoice-" + id + ".pdf");

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(bis));
    }
}
