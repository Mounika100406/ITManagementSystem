package com.itsm.service;



import org.springframework.stereotype.Service;

import com.itsm.dto.ReportsResponse;
import com.itsm.entity.*;
import com.itsm.repository.*;

@Service
public class ReportsService {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final AssetRepository assetRepository;
    private final TicketRepository ticketRepository;
    private final MaintenanceRepository maintenanceRepository;

    public ReportsService(
            UserRepository userRepository,
            EmployeeRepository employeeRepository,
            AssetRepository assetRepository,
            TicketRepository ticketRepository,
            MaintenanceRepository maintenanceRepository) {

        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.assetRepository = assetRepository;
        this.ticketRepository = ticketRepository;
        this.maintenanceRepository = maintenanceRepository;
    }

    public ReportsResponse getReports() {

        ReportsResponse response = new ReportsResponse();

        // 1. User statistics
        response.setTotalAdmins(
                userRepository.countByRole(Role.ADMIN));

        response.setTotalEmployees(
                userRepository.countByRole(Role.EMPLOYEE));

        response.setTotalTechnicians(
                userRepository.countByRole(Role.TECHNICIAN));

        // 2. Employee statistics
        response.setTotalEmployeeProfiles(
                employeeRepository.count());

        // 3. Asset statistics
        response.setTotalAssets(
                assetRepository.count());

        response.setAvailableAssets(
                assetRepository.countByStatus(AssetStatus.AVAILABLE));

        response.setAssignedAssets(
                assetRepository.countByStatus(AssetStatus.ASSIGNED));

        response.setAssetsUnderMaintenance(
                assetRepository.countByStatus(AssetStatus.UNDER_MAINTENANCE));

        response.setRetiredAssets(
                assetRepository.countByStatus(AssetStatus.RETIRED));

        // 4. Ticket statistics
        response.setTotalTickets(
                ticketRepository.count());

        response.setOpenTickets(
                ticketRepository.countByStatus(TicketStatus.OPEN));

        response.setInProgressTickets(
                ticketRepository.countByStatus(TicketStatus.IN_PROGRESS));

        response.setResolvedTickets(
                ticketRepository.countByStatus(TicketStatus.RESOLVED));

        response.setClosedTickets(
                ticketRepository.countByStatus(TicketStatus.CLOSED));

        response.setCancelledTickets(
                ticketRepository.countByStatus(TicketStatus.CANCELLED));

        // 5. Ticket priority statistics
        response.setLowPriorityTickets(
                ticketRepository.countByPriority(TicketPriority.LOW));

        response.setMediumPriorityTickets(
                ticketRepository.countByPriority(TicketPriority.MEDIUM));

        response.setHighPriorityTickets(
                ticketRepository.countByPriority(TicketPriority.HIGH));

        response.setUrgentPriorityTickets(
                ticketRepository.countByPriority(TicketPriority.URGENT));

        // 6. Maintenance statistics
        response.setTotalMaintenance(
                maintenanceRepository.count());

        response.setScheduledMaintenance(
                maintenanceRepository.countByStatus(MaintenanceStatus.SCHEDULED));

        response.setInProgressMaintenance(
                maintenanceRepository.countByStatus(MaintenanceStatus.IN_PROGRESS));

        response.setCompletedMaintenance(
                maintenanceRepository.countByStatus(MaintenanceStatus.COMPLETED));

        response.setCancelledMaintenance(
                maintenanceRepository.countByStatus(MaintenanceStatus.CANCELLED));

        return response;
    }
}