package com.itsm.repository;


import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.itsm.entity.Ticket;
import com.itsm.entity.TicketPriority;
import com.itsm.entity.TicketStatus;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {

    List<Ticket> findAllByOrderByCreatedAtDesc();

    List<Ticket> findByEmployeeUserEmailOrderByCreatedAtDesc(
            String email);

    Optional<Ticket> findByIdAndEmployeeUserEmail(
            Long id, String email);
    List<Ticket> findByAssignedTechnicianEmailOrderByCreatedAtDesc(
            String email);

    Optional<Ticket> findByIdAndAssignedTechnicianEmail(
            Long id, String email);
    long countByStatus(TicketStatus status);

    long countByPriority(TicketPriority priority);
}