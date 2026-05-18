package com.nvdia.broadband.config;

import com.nvdia.broadband.entity.AdminSignIn;
import com.nvdia.broadband.entity.BroadbandPlans;
import com.nvdia.broadband.repository.AdminSignInRepository;
import com.nvdia.broadband.repository.BroadbandPlansRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private AdminSignInRepository adminRepo;

    @Autowired
    private BroadbandPlansRepository planRepo;

    @Override
    public void run(String... args) throws Exception {
        if (adminRepo.count() == 0) {
            AdminSignIn admin = new AdminSignIn();
            admin.setUsername("admin");
            admin.setPassword("admin123");
            adminRepo.save(admin);
        }

        if (planRepo.count() == 0) {
            // Basic
            BroadbandPlans basic = new BroadbandPlans();
            basic.setPlanName("Basic");
            basic.setSpeed("100 Mbps");
            basic.setPrice(699.0);
            basic.setValidity("30 Days");
            planRepo.save(basic);

            // Standard
            BroadbandPlans standard = new BroadbandPlans();
            standard.setPlanName("Standard");
            standard.setSpeed("200 Mbps");
            standard.setPrice(999.0);
            standard.setValidity("30 Days");
            planRepo.save(standard);

            // Premium
            BroadbandPlans premium = new BroadbandPlans();
            premium.setPlanName("Premium");
            premium.setSpeed("300 Mbps");
            premium.setPrice(1499.0);
            premium.setValidity("30 Days");
            planRepo.save(premium);

            // Ultra
            BroadbandPlans ultra = new BroadbandPlans();
            ultra.setPlanName("Ultra");
            ultra.setSpeed("500 Mbps");
            ultra.setPrice(1999.0);
            ultra.setValidity("30 Days");
            planRepo.save(ultra);

            // Gamer
            BroadbandPlans gamer = new BroadbandPlans();
            gamer.setPlanName("Gamer");
            gamer.setSpeed("1 Gbps");
            gamer.setPrice(2499.0);
            gamer.setValidity("30 Days");
            planRepo.save(gamer);
        }
    }
}
