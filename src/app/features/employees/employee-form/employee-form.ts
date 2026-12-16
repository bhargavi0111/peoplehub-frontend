
import {
  Component,
  inject,
  OnInit,
  OnDestroy,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';

import { FormError } from '../../../shared/components/form-error/form-error';
import { EmployeeService } from '../../../core/services/employee';
import { DepartmentService } from '../../../core/services/department.service';
import { Department } from '../../../core/models/department.model';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormError],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css',
})
export class EmployeeForm implements OnInit, OnDestroy {

  private fb = inject(FormBuilder).nonNullable;
  private router = inject(Router);
  private employeeService = inject(EmployeeService);
  private departmentService = inject(DepartmentService);

  private successTimer: ReturnType<typeof setTimeout> | undefined;

  departments = signal<Department[]>([]);
  isLoadingDepartments = signal(true);
  departmentError = signal('');

  isSaving = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  employeeForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
    department: ['', Validators.required],
    designation: ['', Validators.required],
    joiningDate: ['', Validators.required],
    salary: [0, [Validators.required, Validators.min(1)]],
    status: this.fb.control<'Active' | 'Inactive'>('Active', Validators.required)
  });

  ngOnInit(): void {
    this.loadDepartments();
  }

  loadDepartments(): void {
    this.isLoadingDepartments.set(true);

    this.departmentService.getDepartments().subscribe({
      next: departments => {
        this.departments.set(departments);
        this.isLoadingDepartments.set(false);
      },
      error: error => {
        console.error('Failed to load departments:', error);
        this.departmentError.set('Unable to load departments. Please refresh the page.');
        this.isLoadingDepartments.set(false);
      }
    });
  }

  private clearSuccessTimer(): void {
    if (this.successTimer) {
      clearTimeout(this.successTimer);
      this.successTimer = undefined;
    }
  }

  private showSuccessMessage(message: string): void {
    this.clearSuccessTimer();

    this.successMessage.set(message);

    this.successTimer = setTimeout(() => {
      this.successMessage.set('');
      this.successTimer = undefined;
    }, 3000);
  }

  onSubmit(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    this.employeeForm.markAllAsTouched();

    if (this.employeeForm.invalid) return;

    this.isSaving.set(true);

    const formData = this.employeeForm.getRawValue();

    const [firstName, ...lastNameParts] = formData.name.trim().split(/\s+/);

    const employeeData = {
      employeeCode: `EMP${Date.now()}`,
      firstName,
      lastName: lastNameParts.join(' ') || '-',
      email: formData.email,
      phone: formData.phone,
      departmentId: Number(formData.department),
      designation: formData.designation,
      joiningDate: formData.joiningDate,
      salary: formData.salary,
      status: formData.status
    };

    this.employeeService.addEmployee(employeeData).subscribe({
      next: () => {
        this.isSaving.set(false);

        this.showSuccessMessage('Employee added successfully.');

        this.employeeForm.reset({
          name: '',
          email: '',
          phone: '',
          department: '',
          designation: '',
          joiningDate: '',
          salary: 0,
          status: 'Active'
        });

        setTimeout(() => {
          this.router.navigate(['/employees']);
        }, 1500);
      },

      error: error => {
        console.error('Employee creation failed:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to add employee.'
        );

        this.isSaving.set(false);
      }
    });
  }

  ngOnDestroy(): void {
    this.clearSuccessTimer();
  }
}
