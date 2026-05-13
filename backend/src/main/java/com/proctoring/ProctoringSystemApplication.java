package com.proctoring;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ProctoringSystemApplication {

    public static void main(String[] args) {
        SpringApplication.run(ProctoringSystemApplication.class, args);
        System.out.println("\n===========================================");
        System.out.println("Proctoring System Backend Started");
        System.out.println("Server running on: http://localhost:8080");
        System.out.println("===========================================\n");
    }
}
