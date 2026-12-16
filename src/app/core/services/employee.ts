
import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Employee } from '../models/employee';
import { environment } from '../../../environments/environment';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/employees`;

  private employees = signal<Employee[]>([]);

  employeeList = this.employees.asReadonly();

  totalEmployees = computed(() => this.employees().length);

  activeEmployees = computed(() =>
    this.employees().filter(employee => employee.status === 'Active').length
  );

  inactiveEmployees = computed(() =>
    this.employees().filter(employee => employee.status === 'Inactive').length
  );

  // GET - Employees with search and filters
  searchEmployees(
    searchTerm: string,
    department: string,
    status: string
  ): Observable<Employee[]> {

    let params = new HttpParams();

    if (searchTerm) {
      params = params.set('search', searchTerm);
    }

    if (department) {
      params = params.set('department', department);
    }

    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<any>(this.apiUrl, { params }).pipe(
      map(response => {

        const employeeList: Employee[] = response.data.map((employee: any) => ({
          id: employee.id,
          employeeCode: employee.employeeCode,
          name: `${employee.firstName} ${employee.lastName}`,
          email: employee.email,
          phone: employee.phone,
          department: employee.department,
          designation: employee.designation,
          joiningDate: employee.joiningDate,
          salary: Number(employee.salary),
          status: employee.status
        }));

        this.employees.set(employeeList);

        return employeeList;
      })
    );
  }

  // POST - Add employee
  addEmployee(employee: any): Observable<any> {
    return this.http.post(this.apiUrl, employee);
  }

  // PUT - Update employee
  updateEmployee(id: number, employee: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, employee);
  }

  // DELETE - Delete employee
  deleteEmployee(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

}
