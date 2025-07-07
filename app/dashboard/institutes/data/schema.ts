// Institute type definition
export interface InstituteData {
  id: string;
  shortName: string;
  name: string;
  location: string;
  status: "ACTIVE" | "INACTIVE";
}

// Create institute DTO
export interface CreateInstituteData {
  shortName: string;
  name: string;
  location: string;
  status: "ACTIVE" | "INACTIVE";
}

// Update institute DTO
export interface UpdateInstituteData {
  shortName?: string;
  name?: string;
  location?: string;
  status?: "ACTIVE" | "INACTIVE";
}
