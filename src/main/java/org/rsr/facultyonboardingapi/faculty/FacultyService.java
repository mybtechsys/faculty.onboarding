package org.rsr.facultyonboardingapi.faculty;


import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FacultyService {

    private final FacultyRepository repository;
    private final FacultyMapper mapper;

    public FacultyService(FacultyRepository repository, FacultyMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    public List<FacultyDto> getAll() {
        return repository.findAll().stream()
                .map(mapper::toDto)
                .toList();
    }

    public FacultyDto getById(String id) {
        return repository.findById(id)
                .map(mapper::toDto)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
    }

    public FacultyDto create(FacultyDto dto) {
        Faculty faculty = mapper.toEntity(dto);
        return mapper.toDto(repository.save(faculty));
    }

    public FacultyDto update(String id, FacultyDto dto) {
        Faculty faculty = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        Faculty updated = mapper.toEntity(dto);
        updated.setId(faculty.getId());
        return mapper.toDto(repository.save(updated));
    }

    public void delete(String id) {
        repository.deleteById(id);
    }
}
