package com.returnjar.controller;

import com.returnjar.repository.ReturnEventRepository;
import com.returnjar.repository.ReturnRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.Set;
import java.util.Locale;

@RestController
@RequestMapping("/api/returns")
public class ReturnController {
    private static final Set<String> ALLOWED_WORKFLOWS = Set.of("PERSONAL", "SELLER");
    private static final Set<String> ALLOWED_ISSUES = Set.of(
            "DAMAGED", "DEFECTIVE", "WRONG_ITEM", "NOT_RECEIVED",
            "CHANGED_MIND", "LATE_DELIVERY", "REFUND_DELAY", "OTHER");
    private static final Set<String> ALLOWED_RESOLUTIONS = Set.of(
            "REFUND", "REPLACEMENT", "EXCHANGE", "INFORMATION", "OTHER");
    private static final Set<String> ALLOWED_STATUSES = Set.of(
            "TO_RETURN", "RETURNED", "REFUND_PENDING", "REFUND_RECEIVED", "COMPLETED", "CANCELLED");
    private final ReturnRepository returns;
    private final ReturnEventRepository events;

    public ReturnController(ReturnRepository returns, ReturnEventRepository events) {
        this.returns = returns;
        this.events = events;
    }

    @GetMapping
    public List<Map<String, Object>> list(@AuthenticationPrincipal Jwt jwt) {
        return returns.findAllForUser(userId(jwt));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(@Valid @RequestBody CreateReturnRequest request,
                                      @AuthenticationPrincipal Jwt jwt) {
        String workflow = normalizedOptional(request.workflowType(), "PERSONAL");
        String issue = normalizedOptional(request.issueType(), null);
        String resolution = normalizedOptional(request.requestedResolution(), null);
        if (!ALLOWED_WORKFLOWS.contains(workflow)
                || (issue != null && !ALLOWED_ISSUES.contains(issue))
                || (resolution != null && !ALLOWED_RESOLUTIONS.contains(resolution))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported seller case value");
        }
        if ("PERSONAL".equals(workflow)
                && (request.customerName() != null || request.customerEmail() != null
                    || request.customerMessage() != null || request.responseDueAt() != null)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Customer details and response deadlines require SELLER workflow");
        }
        return returns.create(userId(jwt), request.retailer(), request.itemName(),
                request.orderReference(), request.purchasedAt(), request.returnDeadline(),
                request.reason(), request.quantity(), request.refundAmount(), workflow, issue,
                resolution, request.responseDueAt(), request.customerName(), request.customerEmail(),
                request.customerMessage());
    }

    @GetMapping("/{returnId}/events")
    public List<Map<String, Object>> events(@PathVariable UUID returnId,
                                             @AuthenticationPrincipal Jwt jwt) {
        return events.findForReturn(returnId, userId(jwt));
    }

    @PatchMapping("/{returnId}/status")
    public void updateStatus(@PathVariable UUID returnId, @Valid @RequestBody StatusUpdate update,
                             @AuthenticationPrincipal Jwt jwt) {
        String status = update.status().trim().toUpperCase(Locale.ROOT);
        if (!ALLOWED_STATUSES.contains(status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported return status");
        }
        if (returns.updateStatus(returnId, userId(jwt), status) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Return not found");
        }
    }

    @DeleteMapping("/{returnId}")
    public void delete(@PathVariable UUID returnId, @AuthenticationPrincipal Jwt jwt) {
        if (returns.delete(returnId, userId(jwt)) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Return not found");
        }
    }

    private String normalizedOptional(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.trim().toUpperCase(Locale.ROOT);
    }

    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }

    public record CreateReturnRequest(
            @NotBlank @Size(max = 120) String retailer,
            @NotBlank @Size(max = 240) String itemName,
            @Size(max = 160) String orderReference,
            LocalDate purchasedAt,
            LocalDate returnDeadline,
            @Size(max = 2000) String reason,
            @Min(1) Integer quantity,
            @DecimalMin("0.00") BigDecimal refundAmount,
            @Size(max = 20) String workflowType,
            @Size(max = 40) String issueType,
            @Size(max = 30) String requestedResolution,
            java.time.OffsetDateTime responseDueAt,
            @Size(max = 160) String customerName,
            @jakarta.validation.constraints.Email @Size(max = 320) String customerEmail,
            @Size(max = 10000) String customerMessage) {}

    public record StatusUpdate(@NotBlank @Size(max = 30) String status) {}
}