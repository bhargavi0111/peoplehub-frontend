
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  startWith,
  switchMap,
  Subject
} from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { EmployeeService } from '../../../core/services/employee';
import { DepartmentService } from '../../../core/services/department.service';
import { AuthService } from '../../../core/services/auth';
import { Employee } from '../../../core/models/employee';
import { Department } from '../../../core/models/department.model';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-employee-list',
  styleUrl: './employee-list.css',
  templateUrl: './employee-list.html',
})
export class EmployeeList {

  private fb = inject(FormBuilder).nonNullable;

  employeeService = inject(EmployeeService);
  departmentService = inject(DepartmentService);
  authService = inject(AuthService);

  // Search and filters
  searchControl = new FormControl('', { nonNullable: true });
  departmentControl = new FormControl('', { nonNullable: true });
  statusControl = new FormControl('', { nonNullable: true });

  private refresh$ = new Subject<void>();

  // Employee list
  employees = toSignal(
    combineLatest([
      this.searchControl.valueChanges.pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged()
      ),
      this.departmentControl.valueChanges.pipe(startWith('')),
      this.statusControl.valueChanges.pipe(startWith('')),
      this.refresh$.pipe(startWith(undefined))
    ]).pipe(
      switchMap(([search, department, status]) =>
        this.employeeService.searchEmployees(search, department, status)
      )
    ),
    { initialValue: this.employeeService.employeeList() }
  );

  // Departments
  departments = signal<Department[]>([]);

  // Modal states
  showEditModal = signal(false);
  showDeleteModal = signal(false);

  // Selected employee
  selectedEmployee = signal<Employee | null>(null);
  employeeToDelete = signal<Employee | null>(null);

  // Loading states
  isSaving = signal(false);
  isDeleting = signal(false);

  // Messages
  successMessage = signal('');
  errorMessage = signal('');
  deleteErrorMessage = signal('');

  // Edit form
  employeeForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [
      Validators.required,
      Validators.pattern(/^[6-9]\d{9}$/)
    ]],
    departmentId: ['', Validators.required],
    designation: ['', Validators.required],
    joiningDate: ['', Validators.required],
    salary: [0, [Validators.required, Validators.min(1)]],
    status: this.fb.control<'Active' | 'Inactive'>(
      'Active',
      Validators.required
    )
  });

  // Admin permission
  get isAdmin(): boolean {
    return this.authService.currentUser()?.role === 'Admin';
  }

  constructor() {
    this.loadDepartments();
  }

  // Load departments for dropdown
  loadDepartments(): void {
    this.departmentService.getDepartments().subscribe({
      next: departments => this.departments.set(departments),
      error: error => console.error('Failed to load departments:', error)
    });
  }

  // Refresh employee list
  refreshEmployees(): void {
    this.refresh$.next();
  }

  // Clear messages
  clearMessages(): void {
    this.successMessage.set('');
    this.errorMessage.set('');
    this.deleteErrorMessage.set('');
  }

  // Open Edit Modal
  openEditModal(employee: Employee): void {
    this.clearMessages();

    this.selectedEmployee.set(employee);

    const department = this.departments().find(
      item => item.name === employee.department
    );

    this.employeeForm.reset({
      name: employee.name,
      email: employee.email,
      phone: employee.phone || '',
      departmentId: department ? String(department.id) : '',
      designation: employee.designation,
      joiningDate: employee.joiningDate?.substring(0, 10) || '',
      salary: employee.salary,
      status: employee.status
    });

    this.showEditModal.set(true);
  }

  // Close Edit Modal
  closeEditModal(): void {
    if (this.isSaving()) return;

    this.showEditModal.set(false);
    this.selectedEmployee.set(null);
    this.employeeForm.reset();
    this.clearMessages();
  }

  // Update Employee
  updateEmployee(): void {
    this.employeeForm.markAllAsTouched();

    if (this.employeeForm.invalid) return;

    const employee = this.selectedEmployee();

    if (!employee) return;

    this.isSaving.set(true);
    this.errorMessage.set('');

    const formData = this.employeeForm.getRawValue();

    const [firstName, ...lastNameParts] = formData.name.trim().split(/\s+/);

    const employeeData = {
      employeeCode: employee.employeeCode,
      firstName,
      lastName: lastNameParts.join(' ') || '-',
      email: formData.email,
      phone: formData.phone,
      departmentId: Number(formData.departmentId),
      designation: formData.designation,
      joiningDate: formData.joiningDate,
      salary: formData.salary,
      status: formData.status
    };

    this.employeeService.updateEmployee(
      employee.id,
      employeeData
    ).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.showEditModal.set(false);
        this.selectedEmployee.set(null);

        this.successMessage.set('Employee updated successfully.');

        this.refreshEmployees();
      },
      error: error => {
        console.error('Employee update failed:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to update employee.'
        );

        this.isSaving.set(false);
      }
    });
  }

  // Open Delete Modal
  openDeleteModal(employee: Employee): void {
    this.clearMessages();

    this.employeeToDelete.set(employee);
    this.showDeleteModal.set(true);
  }

  // Close Delete Modal
  closeDeleteModal(): void {
    if (this.isDeleting()) return;

    this.showDeleteModal.set(false);
    this.employeeToDelete.set(null);
    this.deleteErrorMessage.set('');
  }

  // Delete Employee
  confirmDelete(): void {
    const employee = this.employeeToDelete();

    if (!employee) return;

    this.isDeleting.set(true);
    this.deleteErrorMessage.set('');

    this.employeeService.deleteEmployee(employee.id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.showDeleteModal.set(false);
        this.employeeToDelete.set(null);

        this.successMessage.set('Employee deleted successfully.');

        this.refreshEmployees();
      },
      error: error => {
        console.error('Employee deletion failed:', error);

        this.deleteErrorMessage.set(
          error.error?.message || 'Unable to delete employee.'
        );

        this.isDeleting.set(false);
      }
    });
  }
}
