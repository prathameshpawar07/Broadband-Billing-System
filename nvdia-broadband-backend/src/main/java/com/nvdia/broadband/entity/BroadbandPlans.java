package com.nvdia.broadband.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "broadband_plans")
public class BroadbandPlans {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "plan_name", nullable = false, unique = true, length = 100)
    private String planName;

    @Column(nullable = false, length = 50)
    private String speed;

    @Column(nullable = false)
    private Double price;

    @Column(nullable = false, length = 50)
    private String validity;

    @Column(name = "is_recommended")
    private Boolean isRecommended = false;

    @Column(name = "is_popular")
    private Boolean isPopular = false;

    @Column(length = 50)
    private String type = "Broadband"; // Broadband, OTT, Speed

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getPlanName() { return planName; }
    public void setPlanName(String planName) { this.planName = planName; }
    
    public String getSpeed() { return speed; }
    public void setSpeed(String speed) { this.speed = speed; }
    
    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }
    
    public String getValidity() { return validity; }
    public void setValidity(String validity) { this.validity = validity; }

    public Boolean getIsRecommended() { return isRecommended; }
    public void setIsRecommended(Boolean isRecommended) { this.isRecommended = isRecommended; }

    public Boolean getIsPopular() { return isPopular; }
    public void setIsPopular(Boolean isPopular) { this.isPopular = isPopular; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
}
