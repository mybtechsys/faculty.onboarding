"use client";

import {
  InputField,
  SelectField,
  TextareaField,
} from "@/components/ui/form-modal";

const FACULTY_TYPES = [
  { label: "Full-time", value: "Full-time" },
  { label: "Part-time", value: "Part-time" },
  { label: "Adjunct", value: "Adjunct" },
  { label: "Visiting", value: "Visiting" },
];

const ENROLL_OPTIONS = [
  { label: "Yes", value: "Yes" },
  { label: "No", value: "No" },
];

const STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

interface FacultyFormFieldsProps {
  form: any;
}

export function FacultyFormFields({ form }: FacultyFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <InputField
        form={form}
        name="facultyId"
        label="Faculty ID"
        placeholder="Enter faculty ID"
        required
      />
      <InputField
        form={form}
        name="email"
        label="Email"
        type="email"
        placeholder="Enter email address"
        required
      />
      <InputField
        form={form}
        name="name"
        label="Full Name"
        placeholder="Enter full name"
        required
      />
      <SelectField
        form={form}
        name="type"
        label="Faculty Type"
        options={FACULTY_TYPES}
        placeholder="Select faculty type"
        required
      />
      <InputField
        form={form}
        name="designationLevel"
        label="Designation Level"
        placeholder="Enter designation level"
        required
      />
      <InputField
        form={form}
        name="officePrimary"
        label="Primary Office"
        placeholder="Enter primary office"
        required
      />
      <SelectField
        form={form}
        name="enroll"
        label="Enrollment Status"
        options={ENROLL_OPTIONS}
        placeholder="Select enrollment status"
        required
      />
      <SelectField
        form={form}
        name="status"
        label="Status"
        options={STATUS_OPTIONS}
        placeholder="Select status"
        required
      />
      <InputField
        form={form}
        name="reportsTo"
        label="Reports To"
        placeholder="Enter reporting manager"
        required
      />
      <div className="md:col-span-2">
        <TextareaField
          form={form}
          name="citation"
          label="Citation"
          placeholder="Enter citation information"
          required
        />
      </div>
    </div>
  );
}
