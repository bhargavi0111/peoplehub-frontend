
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormError } from '../../../shared/components/form-error/form-error';
import { EmployeeService } from '../../../core/services/employee';
import { Router } from '@angular/router';

@Component({
  imports: [ReactiveFormsModule, FormError],
  selector: 'app-employee-form',
  styleUrl: './employee-form.css',
  templateUrl: './employee-form.html',
})
export class EmployeeForm {

  private fb = inject(FormBuilder).nonNullable;
  private router = inject(Router);
  private employeeService = inject(EmployeeService);

  employeeForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [
      Validators.required,
      Validators.pattern(/^[6-9]\d{9}$/)
    ]],
    department: ['', Validators.required],
    designation: ['', Validators.required],
    joiningDate: ['', Validators.required],
    salary: [0, [Validators.required, Validators.min(1)]],
    status: this.fb.control<'Active' | 'Inactive'>(
      'Active',
      Validators.required
    )
  });

  onSubmit() {

    this.employeeForm.markAllAsTouched();

    if (this.employeeForm.invalid) {
      return;
    }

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
        alert('Employee added successfully!');
        this.router.navigate(['/employees']);
      },
      error: (error) => {
        console.error('Error adding employee:', error);
        alert(error.error?.message || 'Failed to add employee.');
      }
    });
  }
}
