package org.rsr.facultyonboardingapi.faculty;

import org.springframework.stereotype.Component;

@Component
public class FacultyMapper {

    public FacultyDto toDto(Faculty faculty) {
        if (faculty == null) return null;

        return FacultyDto.builder()
                .id(faculty.getId())
                .officePrimary(faculty.getOfficePrimary())
                .officeTagged(faculty.getOfficeTagged())
                .type(faculty.getType())
                .designation(faculty.getDesignation())
                .degreeLevel(faculty.getDegreeLevel())
                .email(faculty.getEmail())
                .name(faculty.getName())
                .citation(faculty.getCitation())
                .status(faculty.getStatus())
                .reportsTo(faculty.getReportsTo())
                .createdAt(faculty.getCreatedAt())
                .updatedAt(faculty.getUpdatedAt())
                .build();
    }

    public Faculty toEntity(FacultyDto dto) {
        if (dto == null) return null;

        return Faculty.builder()
                .officePrimary(dto.getOfficePrimary())
                .officeTagged(dto.getOfficeTagged())
                .type(dto.getType())
                .designation(dto.getDesignation())
                .degreeLevel(dto.getDegreeLevel())
                .email(dto.getEmail())
                .name(dto.getName())
                .citation(dto.getCitation())
                .status(dto.getStatus())
                .reportsTo(dto.getReportsTo())
                .build();
    }
}
