package com.itsm.service;


import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.itsm.dto.TicketRequest;
import com.itsm.dto.TicketResponse;
import com.itsm.entity.Employee;
import com.itsm.entity.Ticket;
import com.itsm.entity.TicketStatus;
import com.itsm.repository.EmployeeRepository;
import com.itsm.repository.TicketRepository;

@Service
@Transactional
public class TicketService {

    private final TicketRepository ticketRepository;
    private final EmployeeRepository employeeRepository;

    public TicketService(
            TicketRepository ticketRepository,
            EmployeeRepository employeeRepository) {

        this.ticketRepository = ticketRepository;
        this.employeeRepository = employeeRepository;
    }

    // CREATE TICKET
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

    // GET EMPLOYEE'S TICKETS
    @Transactional(readOnly = true)
    public List<TicketResponse> getMyTickets(String email) {

        return ticketRepository
                .findByEmployeeUserEmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET EMPLOYEE'S TICKET BY ID
    @Transactional(readOnly = true)
    public TicketResponse getMyTicketById(Long id, String email) {

        Ticket ticket = ticketRepository
                .findByIdAndEmployeeUserEmail(id, email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Ticket not found"));

        return convertToResponse(ticket);
    }

    // CANCEL EMPLOYEE'S TICKET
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

    // ADMIN: GET ALL TICKETS
    @Transactional(readOnly = true)
    public List<TicketResponse> getAllTickets() {

        return ticketRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ADMIN: GET TICKET BY ID
    @Transactional(readOnly = true)
    public TicketResponse getTicketById(Long id) {

        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Ticket not found"));

        return convertToResponse(ticket);
    }

    // ADMIN: UPDATE TICKET STATUS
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

    // CONVERT ENTITY TO RESPONSE DTO
    private TicketResponse convertToResponse(Ticket ticket) {

        Employee employee = ticket.getEmployee();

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
                employee.getUser().getName()
        );
    }
}