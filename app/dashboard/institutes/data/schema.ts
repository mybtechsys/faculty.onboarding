// Institute type definition
export interface InstituteData {
  id: string;
  shortName: string;
  name: string;
  location: string;
  status: "active" | "inactive";
}

// Create institute DTO
export interface CreateInstituteData {
  shortName: string;
  name: string;
  location: string;
  status: "active" | "inactive";
}

// Update institute DTO
export interface UpdateInstituteData {
  shortName?: string;
  name?: string;
  location?: string;
  status?: "active" | "inactive";
}