package com.userrecovery.recovery.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RecoveryRequest {

    @NotBlank(message = "Service name is required")
    private String serviceName;

    @NotBlank(message = "Operation type is required")
    private String operationType;

    private String requestData;
    private String responseData;
    private String errorMessage;
}