package org.rsr.facultyonboardingapi.curriculum;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import org.rsr.facultyonboardingapi.program.ProgramDto;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CurriculumDto {
    private Integer id;
    private ProgramDto program;
    private String effectivity;
    private String status;
}
