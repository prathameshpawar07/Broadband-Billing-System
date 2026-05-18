package com.nvdia.broadband.service;

import com.nvdia.broadband.entity.Bill;
import com.nvdia.broadband.entity.BroadbandPlans;
import com.nvdia.broadband.exception.ResourceNotFoundException;
import com.nvdia.broadband.repository.BillRepository;
import com.nvdia.broadband.repository.BroadbandPlansRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BroadbandServiceImpl implements BroadbandService {

    @Autowired
    private BroadbandPlansRepository planRepo;

    @Autowired
    private BillRepository billRepo;

    @Override
    public List<BroadbandPlans> getAllPlans() {
        return planRepo.findAll();
    }

    @Override
    public BroadbandPlans addPlan(BroadbandPlans plan) {
        return planRepo.save(plan);
    }

    @Override
    public List<Bill> getAllBills() {
        return billRepo.findAll();
    }

    @Override
    public List<Bill> getBillsByMobile(String mobile) {
        return billRepo.findByCustomerMobile(mobile);
    }

    @Override
    public Bill getBillById(Long id) {
        return billRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Bill Not Found with id " + id));
    }

    @Override
    public Bill generateBill(Bill bill) {
        BroadbandPlans p = planRepo.findById(bill.getPlan().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Plan Not Found with id " + bill.getPlan().getId()));
        
        bill.setPlan(p);
        bill.setPlanName(p.getPlanName());
        bill.setSpeed(p.getSpeed());
        bill.setPrice(p.getPrice());
        bill.setValidity(p.getValidity());
        
        return billRepo.save(bill);
    }

    @Override
    public Bill updateBillStatus(Long id, String status) {
        Bill bill = billRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Bill Not Found with id " + id));
        bill.setStatus(status);
        return billRepo.save(bill);
    }

    @Override
    public void deletePlan(Long id) {
        planRepo.deleteById(id);
    }
}
