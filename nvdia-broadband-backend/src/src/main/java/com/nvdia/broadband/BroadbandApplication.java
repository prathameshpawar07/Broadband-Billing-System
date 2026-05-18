package com.nvdia.broadband;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class BroadbandApplication {

	public static void main(String[] args) {
		SpringApplication.run(BroadbandApplication.class, args);
	}

}
