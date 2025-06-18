package org.rsr.facultyonboardingapi.curriculum;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/curriculums")
public class CurriculumController {

    private final CurriculumService service;

    public CurriculumController(CurriculumService service) {
        this.service = service;
    }

    @GetMapping
    public List<CurriculumDto> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public CurriculumDto get(@PathVariable Integer id) {
        return service.getById(id);
    }

    @PostMapping
    public CurriculumDto create(@RequestBody CurriculumDto dto) {
        return service.create(dto);
    }

    @PutMapping("/{id}")
    public CurriculumDto update(@PathVariable Integer id, @RequestBody CurriculumDto dto) {
        return service.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
