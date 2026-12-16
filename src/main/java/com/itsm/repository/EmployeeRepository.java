package com.itsm.repository;


import java.util.List;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.itsm.entity.Employee;

@Repository
public interface EmployeeRepository
        extends JpaRepository<Employee, Long> {

    boolean existsByEmployeeCode(String employeeCode);

    boolean existsByEmployeeCodeAndIdNot(
            String employeeCode, Long id);

    boolean existsByUserId(Long userId);

    Optional<Employee> findByUserId(Long userId);
    Optional<Employee> findByUserEmail(String email);

    List<Employee> findAllByOrderByIdAsc();
    long count();
}