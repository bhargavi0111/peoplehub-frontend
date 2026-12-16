
export interface Department {
  id: number;
  name: string;
  description: string | null;
  employeeCount: number;
}

export interface DepartmentRequest {
  name: string;
  description: string;
}
