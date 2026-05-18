package com.nvdia.broadband.service;

import com.nvdia.broadband.entity.Bill;
import com.nvdia.broadband.entity.BroadbandPlans;

import java.util.List;

public interface BroadbandService {
    List<BroadbandPlans> getAllPlans();
    BroadbandPlans addPlan(BroadbandPlans plan);
    List<Bill> getAllBills();
    List<Bill> getBillsByMobile(String mobile);
    Bill getBillById(Long id);
    Bill generateBill(Bill bill);
    Bill updateBillStatus(Long id, String status);
    void deletePlan(Long id);
}
