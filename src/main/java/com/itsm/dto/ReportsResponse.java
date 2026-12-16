package com.itsm.dto;



public class ReportsResponse {

    // User statistics
    private long totalAdmins;
    private long totalEmployees;
    private long totalTechnicians;

    // Employee statistics
    private long totalEmployeeProfiles;

    // Asset statistics
    private long totalAssets;
    private long availableAssets;
    private long assignedAssets;
    private long assetsUnderMaintenance;
    private long retiredAssets;

    // Ticket statistics
    private long totalTickets;
    private long openTickets;
    private long inProgressTickets;
    private long resolvedTickets;
    private long closedTickets;
    private long cancelledTickets;

    // Ticket priority statistics
    private long lowPriorityTickets;
    private long mediumPriorityTickets;
    private long highPriorityTickets;
    private long urgentPriorityTickets;

    // Maintenance statistics
    private long totalMaintenance;
    private long scheduledMaintenance;
    private long inProgressMaintenance;
    private long completedMaintenance;
    private long cancelledMaintenance;

    // Getters and Setters

    public long getTotalAdmins() {
        return totalAdmins;
    }

    public void setTotalAdmins(long totalAdmins) {
        this.totalAdmins = totalAdmins;
    }

    public long getTotalEmployees() {
        return totalEmployees;
    }

    public void setTotalEmployees(long totalEmployees) {
        this.totalEmployees = totalEmployees;
    }

    public long getTotalTechnicians() {
        return totalTechnicians;
    }

    public void setTotalTechnicians(long totalTechnicians) {
        this.totalTechnicians = totalTechnicians;
    }

    public long getTotalEmployeeProfiles() {
        return totalEmployeeProfiles;
    }

    public void setTotalEmployeeProfiles(long totalEmployeeProfiles) {
        this.totalEmployeeProfiles = totalEmployeeProfiles;
    }

    public long getTotalAssets() {
        return totalAssets;
    }

    public void setTotalAssets(long totalAssets) {
        this.totalAssets = totalAssets;
    }

    public long getAvailableAssets() {
        return availableAssets;
    }

    public void setAvailableAssets(long availableAssets) {
        this.availableAssets = availableAssets;
    }

    public long getAssignedAssets() {
        return assignedAssets;
    }

    public void setAssignedAssets(long assignedAssets) {
        this.assignedAssets = assignedAssets;
    }

    public long getAssetsUnderMaintenance() {
        return assetsUnderMaintenance;
    }

    public void setAssetsUnderMaintenance(long assetsUnderMaintenance) {
        this.assetsUnderMaintenance = assetsUnderMaintenance;
    }

    public long getRetiredAssets() {
        return retiredAssets;
    }

    public void setRetiredAssets(long retiredAssets) {
        this.retiredAssets = retiredAssets;
    }

    public long getTotalTickets() {
        return totalTickets;
    }

    public void setTotalTickets(long totalTickets) {
        this.totalTickets = totalTickets;
    }

    public long getOpenTickets() {
        return openTickets;
    }

    public void setOpenTickets(long openTickets) {
        this.openTickets = openTickets;
    }

    public long getInProgressTickets() {
        return inProgressTickets;
    }

    public void setInProgressTickets(long inProgressTickets) {
        this.inProgressTickets = inProgressTickets;
    }

    public long getResolvedTickets() {
        return resolvedTickets;
    }

    public void setResolvedTickets(long resolvedTickets) {
        this.resolvedTickets = resolvedTickets;
    }

    public long getClosedTickets() {
        return closedTickets;
    }

    public void setClosedTickets(long closedTickets) {
        this.closedTickets = closedTickets;
    }

    public long getCancelledTickets() {
        return cancelledTickets;
    }

    public void setCancelledTickets(long cancelledTickets) {
        this.cancelledTickets = cancelledTickets;
    }

    public long getLowPriorityTickets() {
        return lowPriorityTickets;
    }

    public void setLowPriorityTickets(long lowPriorityTickets) {
        this.lowPriorityTickets = lowPriorityTickets;
    }

    public long getMediumPriorityTickets() {
        return mediumPriorityTickets;
    }

    public void setMediumPriorityTickets(long mediumPriorityTickets) {
        this.mediumPriorityTickets = mediumPriorityTickets;
    }

    public long getHighPriorityTickets() {
        return highPriorityTickets;
    }

    public void setHighPriorityTickets(long highPriorityTickets) {
        this.highPriorityTickets = highPriorityTickets;
    }

    public long getUrgentPriorityTickets() {
        return urgentPriorityTickets;
    }

    public void setUrgentPriorityTickets(long urgentPriorityTickets) {
        this.urgentPriorityTickets = urgentPriorityTickets;
    }

    public long getTotalMaintenance() {
        return totalMaintenance;
    }

    public void setTotalMaintenance(long totalMaintenance) {
        this.totalMaintenance = totalMaintenance;
    }

    public long getScheduledMaintenance() {
        return scheduledMaintenance;
    }

    public void setScheduledMaintenance(long scheduledMaintenance) {
        this.scheduledMaintenance = scheduledMaintenance;
    }

    public long getInProgressMaintenance() {
        return inProgressMaintenance;
    }

    public void setInProgressMaintenance(long inProgressMaintenance) {
        this.inProgressMaintenance = inProgressMaintenance;
    }

    public long getCompletedMaintenance() {
        return completedMaintenance;
    }

    public void setCompletedMaintenance(long completedMaintenance) {
        this.completedMaintenance = completedMaintenance;
    }

    public long getCancelledMaintenance() {
        return cancelledMaintenance;
    }

    public void setCancelledMaintenance(long cancelledMaintenance) {
        this.cancelledMaintenance = cancelledMaintenance;
    }
}