package com.nvdia.broadband.service;

import com.nvdia.broadband.entity.Bill;
import com.nvdia.broadband.repository.BillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SystemCronJobs {

    @Autowired
    private BillRepository billRepository;

    // Run every day at midnight to mark overdue bills
    @Scheduled(cron = "0 0 0 * * ?")
    public void markOverdueBills() {
        System.out.println("Running CRON Job: Marking overdue bills...");
        List<Bill> pendingBills = billRepository.findAll();
        LocalDateTime now = LocalDateTime.now();
        int count = 0;

        for (Bill bill : pendingBills) {
            if ("PENDING".equalsIgnoreCase(bill.getStatus()) && bill.getDueDate() != null && bill.getDueDate().isBefore(now)) {
                bill.setStatus("OVERDUE");
                // Add late fee of 100 INR
                bill.setLateFee(100.0);
                billRepository.save(bill);
                count++;
                
                // Simulate sending email
                System.out.println("Reminder Email sent to " + bill.getCustomerMobile() + ": Your bill is overdue!");
            }
        }
        System.out.println("CRON Job finished. Overdue bills updated: " + count);
    }
}
