package org.rsr.facultyonboardingapi.curriculum;

import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.rsr.facultyonboardingapi.entities.BaseEntity;
import org.rsr.facultyonboardingapi.program.Program;

@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class Curriculum extends BaseEntity {

    private Integer id;

    @ManyToOne
    private Program program;

    private String effectivity;

    private String status;
}
