
import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { AuthService } from '../../core/services/auth';
import { EmployeeService } from '../../core/services/employee';
import { Employee } from '../../core/models/employee';
import { environment } from '../../../environments/environment';

interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  totalDepartments: number;
}

@Component({
  imports: [RouterLink],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {

  private http = inject(HttpClient);
  authService = inject(AuthService);
  private employeeService = inject(EmployeeService);

  userName = this.authService.currentUser()?.name || 'User';

  stats = signal<DashboardStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    inactiveEmployees: 0,
    totalDepartments: 0
  });

  recentEmployees = signal<Employee[]>([]);

  ngOnInit(): void {
    this.loadDashboardStats();

    if (this.authService.currentUser()?.role === 'Admin') {
      this.loadRecentEmployees();
    }
  }

  loadDashboardStats(): void {
    this.http.get<{ success: boolean; data: DashboardStats }>(
      `${environment.apiUrl}/dashboard/stats`
    ).subscribe({
      next: response => {
        this.stats.set(response.data);
      },
      error: error => {
        console.error('Failed to load dashboard statistics:', error);
      }
    });
  }

  loadRecentEmployees(): void {
    this.employeeService.searchEmployees('', '', '').subscribe({
      next: employees => {
        this.recentEmployees.set(employees.slice(0, 5));
      },
      error: error => {
        console.error('Failed to load recent employees:', error);
      }
    });
  }
}
