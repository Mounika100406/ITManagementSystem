package com.itsm.repository;


import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.itsm.entity.Maintenance;
import com.itsm.entity.MaintenanceStatus;

@Repository
public interface MaintenanceRepository
        extends JpaRepository<Maintenance, Long> {

    List<Maintenance> findAllByOrderByCreatedAtDesc();

    List<Maintenance> findByTechnicianEmailOrderByCreatedAtDesc(
            String email);

    Optional<Maintenance> findByIdAndTechnicianEmail(
            Long id, String email);

    boolean existsByAssetIdAndStatusIn(
            Long assetId, List<MaintenanceStatus> statuses);
    long countByStatus(MaintenanceStatus status);
}