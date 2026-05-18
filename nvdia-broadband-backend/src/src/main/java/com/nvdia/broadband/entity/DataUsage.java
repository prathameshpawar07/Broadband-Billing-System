package com.nvdia.broadband.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "data_usage")
public class DataUsage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_mobile", nullable = false, length = 15)
    private String userMobile;

    @Column(name = "usage_date", nullable = false)
    private LocalDate usageDate;

    @Column(name = "data_consumed_gb", nullable = false)
    private Double dataConsumedGb;

    @Column(name = "total_limit_gb", nullable = false)
    private Double totalLimitGb;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUserMobile() { return userMobile; }
    public void setUserMobile(String userMobile) { this.userMobile = userMobile; }

    public LocalDate getUsageDate() { return usageDate; }
    public void setUsageDate(LocalDate usageDate) { this.usageDate = usageDate; }

    public Double getDataConsumedGb() { return dataConsumedGb; }
    public void setDataConsumedGb(Double dataConsumedGb) { this.dataConsumedGb = dataConsumedGb; }

    public Double getTotalLimitGb() { return totalLimitGb; }
    public void setTotalLimitGb(Double totalLimitGb) { this.totalLimitGb = totalLimitGb; }
}
