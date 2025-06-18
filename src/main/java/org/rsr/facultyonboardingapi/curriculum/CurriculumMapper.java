package org.rsr.facultyonboardingapi.curriculum;

import org.rsr.facultyonboardingapi.program.Program;
import org.rsr.facultyonboardingapi.program.ProgramDto;
import org.rsr.facultyonboardingapi.program.ProgramMapper;
import org.springframework.stereotype.Component;

@Component
public class CurriculumMapper {

    private final ProgramMapper programMapper;

    public CurriculumMapper(ProgramMapper programMapper) {
        this.programMapper = programMapper;
    }

    public CurriculumDto toDto(Curriculum curriculum) {
        if (curriculum == null) return null;

        return CurriculumDto.builder()
                .id(curriculum.getId())
                .program(programMapper.toDto(curriculum.getProgram()))
                .effectivity(curriculum.getEffectivity())
                .status(curriculum.getStatus())
                .build();
    }

    public Curriculum toEntity(CurriculumDto dto) {
        if (dto == null) return null;

        return Curriculum.builder()
                .id(dto.getId())
                .program(programMapper.toEntity(dto.getProgram()))
                .effectivity(dto.getEffectivity())
                .status(dto.getStatus())
                .build();
    }
}
