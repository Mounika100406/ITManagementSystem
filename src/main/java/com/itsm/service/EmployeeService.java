package com.itsm.service;


import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.itsm.dto.EmployeeRequest;
import com.itsm.dto.EmployeeResponse;
import com.itsm.dto.EmployeeUpdateRequest;
import com.itsm.entity.Employee;
import com.itsm.entity.Role;
import com.itsm.entity.User;
import com.itsm.repository.EmployeeRepository;
import com.itsm.repository.UserRepository;

@Service
@Transactional
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    public EmployeeService(
            EmployeeRepository employeeRepository,
            UserRepository userRepository) {

        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
    }

    // CREATE EMPLOYEE
    public EmployeeResponse createEmployee(EmployeeRequest request) {

        if (employeeRepository.existsByEmployeeCode(
                request.employeeCode())) {

            throw new IllegalArgumentException(
                    "Employee code already exists");
        }

        User user = userRepository.findById(request.userId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User not found"));

        if (user.getRole() != Role.EMPLOYEE) {
            throw new IllegalArgumentException(
                    "Only EMPLOYEE users can have an employee profile");
        }

        if (employeeRepository.existsByUserId(request.userId())) {
            throw new IllegalArgumentException(
                    "This user already has an employee profile");
        }

        Employee employee = new Employee(
                request.employeeCode(),
                request.department(),
                request.designation(),
                request.phone(),
                user
        );

        Employee savedEmployee = employeeRepository.save(employee);

        return convertToResponse(savedEmployee);
    }

    // GET ALL EMPLOYEES
    @Transactional(readOnly = true)
    public List<EmployeeResponse> getAllEmployees() {

        return employeeRepository.findAllByOrderByIdAsc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET EMPLOYEE BY ID
    @Transactional(readOnly = true)
    public EmployeeResponse getEmployeeById(Long id) {

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Employee not found"));

        return convertToResponse(employee);
    }

    // UPDATE EMPLOYEE
    public EmployeeResponse updateEmployee(
            Long id, EmployeeUpdateRequest request) {

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Employee not found"));

        if (employeeRepository.existsByEmployeeCodeAndIdNot(
                request.employeeCode(), id)) {

            throw new IllegalArgumentException(
                    "Employee code already exists");
        }

        employee.setEmployeeCode(request.employeeCode());
        employee.setDepartment(request.department());
        employee.setDesignation(request.designation());
        employee.setPhone(request.phone());

        Employee updatedEmployee = employeeRepository.save(employee);

        return convertToResponse(updatedEmployee);
    }

    // DELETE EMPLOYEE
    public void deleteEmployee(Long id) {

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Employee not found"));

        employeeRepository.delete(employee);
    }

    // CONVERT ENTITY TO DTO
    private EmployeeResponse convertToResponse(Employee employee) {

        User user = employee.getUser();

        return new EmployeeResponse(
                employee.getId(),
                employee.getEmployeeCode(),
                employee.getDepartment(),
                employee.getDesignation(),
                employee.getPhone(),
                user.getId(),
                user.getName(),
                user.getEmail()
        );
    }
}