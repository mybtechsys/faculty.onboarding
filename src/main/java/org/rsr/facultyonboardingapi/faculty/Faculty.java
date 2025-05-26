package org.rsr.facultyonboardingapi.faculty;

import jakarta.persistence.Entity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.rsr.facultyonboardingapi.entities.BaseEntity;

@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class Faculty extends BaseEntity {

    private String officePrimary;
    private String officeTagged;
    private String type;
    private String designation;
    private String degreeLevel;
    private String email;
    private String name;
    private String citation;
    private String status;
    private String reportsTo;
}
