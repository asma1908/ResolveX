package com.resolvex.incident;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class IncidentService {
    private final IncidentRepository repository;

    public IncidentService(IncidentRepository repository) {
        this.repository = repository;
    }

    public List<Incident> findAll(String status) {
        return (status == null || status.isBlank())
                ? repository.findAll()
                : repository.findByStatusIgnoreCase(status);
    }

    public Incident findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new IncidentNotFoundException(id));
    }

    public Incident create(IncidentRequest request) {
        Incident incident = new Incident();
        apply(incident, request);
        return repository.save(incident);
    }

    public Incident update(Long id, IncidentRequest request) {
        Incident incident = findById(id);
        apply(incident, request);
        return repository.save(incident);
    }

    public void delete(Long id) {
        Incident incident = findById(id);
        repository.delete(incident);
    }

    public long count() { return repository.count(); }

    private void apply(Incident incident, IncidentRequest request) {
        incident.setTitle(request.title().trim());
        incident.setDescription(request.description().trim());
        incident.setCategory(request.category());
        incident.setSeverity(request.severity());
        incident.setPriority(calculatePriority(request.severity()));
        incident.setStatus(request.status() == null || request.status().isBlank()
                ? "OPEN" : request.status().toUpperCase());
        incident.setReporter(request.reporter() == null || request.reporter().isBlank()
                ? "Anonymous" : request.reporter().trim());
        incident.setAssignedTeam(suggestTeam(request.category()));
    }

    private String calculatePriority(String severity) {
        return switch (severity.toUpperCase()) {
            case "CRITICAL" -> "P1";
            case "HIGH" -> "P2";
            case "MEDIUM" -> "P3";
            default -> "P4";
        };
    }

    private String suggestTeam(String category) {
        return switch (category.toUpperCase()) {
            case "NETWORK" -> "Network Support";
            case "SOFTWARE" -> "Application Support";
            case "DATABASE" -> "Database Support";
            case "HARDWARE" -> "Hardware Support";
            default -> "General Support";
        };
    }
}
