package com.userrecovery.recovery.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RecoveryResponse {

    private String message;
    private String status;
    private Object data;

    public RecoveryResponse(String message, String status) {
        this.message = message;
        this.status = status;
    }
}