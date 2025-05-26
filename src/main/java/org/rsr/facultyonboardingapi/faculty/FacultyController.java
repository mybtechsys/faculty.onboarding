package org.rsr.facultyonboardingapi.faculty;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/faculty")
public class FacultyController {

    private final FacultyService service;

    public FacultyController(FacultyService service) {
        this.service = service;
    }

    @GetMapping
    public List<FacultyDto> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public FacultyDto get(@PathVariable String id) {
        return service.getById(id);
    }

    @PostMapping
    public FacultyDto create(@RequestBody FacultyDto dto) {
        return service.create(dto);
    }

    @PutMapping("/{id}")
    public FacultyDto update(@PathVariable String id, @RequestBody FacultyDto dto) {
        return service.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        service.delete(id);
    }
}
