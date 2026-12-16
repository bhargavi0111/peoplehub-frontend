
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Department, DepartmentRequest } from '../models/department.model';

interface DepartmentResponse {
  success: boolean;
  count?: number;
  data: Department[];
}

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/departments`;

  // GET: Fetch all departments
  getDepartments(): Observable<Department[]> {
    return this.http.get<DepartmentResponse>(this.apiUrl).pipe(
      map(response => response.data)
    );
  }

  // POST: Create department
  addDepartment(department: DepartmentRequest): Observable<any> {
    return this.http.post(this.apiUrl, department);
  }

  // PUT: Update department
  updateDepartment(
    id: number,
    department: DepartmentRequest
  ): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, department);
  }

  // DELETE: Delete department
  deleteDepartment(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
