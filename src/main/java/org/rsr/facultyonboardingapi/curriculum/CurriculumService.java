package org.rsr.facultyonboardingapi.curriculum;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CurriculumService {

    private final CurriculumRepository repository;
    private final CurriculumMapper mapper;

    public CurriculumService(CurriculumRepository repository, CurriculumMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    public List<CurriculumDto> getAll() {
        return repository.findAll().stream()
                .map(mapper::toDto)
                .toList();
    }

    public CurriculumDto getById(Integer id) {
        return repository.findById(id)
                .map(mapper::toDto)
                .orElseThrow(() -> new RuntimeException("Curriculum not found"));
    }

    public CurriculumDto create(CurriculumDto dto) {
        Curriculum curriculum = mapper.toEntity(dto);
        return mapper.toDto(repository.save(curriculum));
    }

    public CurriculumDto update(Integer id, CurriculumDto dto) {
        Curriculum existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Curriculum not found"));

        Curriculum updated = mapper.toEntity(dto);
        updated.setId(existing.getId());

        return mapper.toDto(repository.save(updated));
    }

    public void delete(Integer id) {
        repository.deleteById(id);
    }
}
