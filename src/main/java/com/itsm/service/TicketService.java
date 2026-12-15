
package com.itsm.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.itsm.dto.TicketRequest;
import com.itsm.dto.TicketResponse;
import com.itsm.dto.TechnicianResponse;
import com.itsm.entity.Employee;
import com.itsm.entity.Ticket;
import com.itsm.entity.TicketStatus;
import com.itsm.entity.User;
import com.itsm.entity.Role;
import com.itsm.repository.EmployeeRepository;
import com.itsm.repository.TicketRepository;
import com.itsm.repository.UserRepository;

@Service
@Transactional
public class TicketService {

    private final TicketRepository ticketRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    public TicketService(
            TicketRepository ticketRepository,
            EmployeeRepository employeeRepository,
            UserRepository userRepository) {

        this.ticketRepository = ticketRepository;
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
    }

    // MODULE 6: CREATE TICKET
    public TicketResponse createTicket(
            TicketRequest request, String email) {

        Employee employee = employeeRepository.findByUserEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Employee profile not found"));

        Ticket ticket = new Ticket(
                request.title(),
                request.description(),
                request.category(),
                request.priority(),
                TicketStatus.OPEN,
                employee
        );

        Ticket savedTicket = ticketRepository.save(ticket);

        return convertToResponse(savedTicket);
    }

    // MODULE 6: GET EMPLOYEE'S TICKETS
    @Transactional(readOnly = true)
    public List<TicketResponse> getMyTickets(String email) {

        return ticketRepository
                .findByEmployeeUserEmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // MODULE 6: GET EMPLOYEE'S TICKET BY ID
    @Transactional(readOnly = true)
    public TicketResponse getMyTicketById(Long id, String email) {

        Ticket ticket = ticketRepository
                .findByIdAndEmployeeUserEmail(id, email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Ticket not found"));

        return convertToResponse(ticket);
    }

    // MODULE 6: CANCEL EMPLOYEE'S TICKET
    public TicketResponse cancelMyTicket(Long id, String email) {

        Ticket ticket = ticketRepository
                .findByIdAndEmployeeUserEmail(id, email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Ticket not found"));

        if (ticket.getStatus() != TicketStatus.OPEN) {
            throw new IllegalArgumentException(
                    "Only open tickets can be cancelled");
        }

        ticket.setStatus(TicketStatus.CANCELLED);

        Ticket updatedTicket = ticketRepository.save(ticket);

        return convertToResponse(updatedTicket);
    }

    // MODULE 6: ADMIN GET ALL TICKETS
    @Transactional(readOnly = true)
    public List<TicketResponse> getAllTickets() {

        return ticketRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // MODULE 6: ADMIN GET TICKET BY ID
    @Transactional(readOnly = true)
    public TicketResponse getTicketById(Long id) {

        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Ticket not found"));

        return convertToResponse(ticket);
    }

    // MODULE 6: ADMIN UPDATE TICKET STATUS
    public TicketResponse updateTicketStatus(
            Long id, TicketStatus status) {

        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Ticket not found"));

        if (ticket.getStatus() == TicketStatus.CANCELLED
                || ticket.getStatus() == TicketStatus.CLOSED) {

            throw new IllegalArgumentException(
                    "Cancelled or closed tickets cannot be updated");
        }

        ticket.setStatus(status);

        Ticket updatedTicket = ticketRepository.save(ticket);

        return convertToResponse(updatedTicket);
    }

    // MODULE 7: ADMIN GET ALL TECHNICIANS
    @Transactional(readOnly = true)
    public List<TechnicianResponse> getAllTechnicians() {

        return userRepository.findByRole(Role.TECHNICIAN)
                .stream()
                .map(user -> new TechnicianResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail()
                ))
                .toList();
    }

    // MODULE 7: ADMIN ASSIGN TICKET TO TECHNICIAN
    public TicketResponse assignTechnician(
            Long ticketId, Long technicianId) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Ticket not found"));

        if (ticket.getStatus() == TicketStatus.CLOSED
                || ticket.getStatus() == TicketStatus.CANCELLED
                || ticket.getStatus() == TicketStatus.RESOLVED) {

            throw new IllegalArgumentException(
                    "Cannot assign a closed, cancelled or resolved ticket");
        }

        User technician = userRepository.findById(technicianId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Technician not found"));

        if (technician.getRole() != Role.TECHNICIAN) {
            throw new IllegalArgumentException(
                    "Selected user is not a technician");
        }

        ticket.setAssignedTechnician(technician);

        Ticket updatedTicket = ticketRepository.save(ticket);

        return convertToResponse(updatedTicket);
    }

    // MODULE 7: TECHNICIAN GET ASSIGNED TICKETS
    @Transactional(readOnly = true)
    public List<TicketResponse> getAssignedTickets(String email) {

        return ticketRepository
                .findByAssignedTechnicianEmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // MODULE 7: TECHNICIAN GET ASSIGNED TICKET BY ID
    @Transactional(readOnly = true)
    public TicketResponse getAssignedTicketById(
            Long ticketId, String email) {

        Ticket ticket = ticketRepository
                .findByIdAndAssignedTechnicianEmail(ticketId, email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Assigned ticket not found"));

        return convertToResponse(ticket);
    }

    // MODULE 7: TECHNICIAN UPDATE ASSIGNED TICKET STATUS
    public TicketResponse updateAssignedTicketStatus(
            Long ticketId, TicketStatus status, String email) {

        Ticket ticket = ticketRepository
                .findByIdAndAssignedTechnicianEmail(ticketId, email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Assigned ticket not found"));

        if (ticket.getStatus() == TicketStatus.CLOSED
                || ticket.getStatus() == TicketStatus.CANCELLED
                || ticket.getStatus() == TicketStatus.RESOLVED) {

            throw new IllegalArgumentException(
                    "This ticket cannot be updated");
        }

        if (status != TicketStatus.IN_PROGRESS
                && status != TicketStatus.RESOLVED) {

            throw new IllegalArgumentException(
                    "Technician can only set IN_PROGRESS or RESOLVED");
        }

        ticket.setStatus(status);

        Ticket updatedTicket = ticketRepository.save(ticket);

        return convertToResponse(updatedTicket);
    }

    // COMMON METHOD: CONVERT ENTITY TO RESPONSE DTO
    private TicketResponse convertToResponse(Ticket ticket) {

        Employee employee = ticket.getEmployee();

        User technician = ticket.getAssignedTechnician();

        return new TicketResponse(
                ticket.getId(),
                ticket.getTitle(),
                ticket.getDescription(),
                ticket.getCategory(),
                ticket.getPriority(),
                ticket.getStatus(),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt(),
                employee.getId(),
                employee.getEmployeeCode(),
                employee.getUser().getName(),
                technician != null ? technician.getId() : null,
                technician != null ? technician.getName() : null,
                technician != null ? technician.getEmail() : null
        );
    }
}
