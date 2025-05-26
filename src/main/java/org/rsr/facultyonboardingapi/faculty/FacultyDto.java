package org.rsr.facultyonboardingapi.faculty;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FacultyDto {

    private String id;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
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
