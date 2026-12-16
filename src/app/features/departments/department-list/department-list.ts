
import { Component, inject, OnInit, signal, OnDestroy } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { DepartmentService } from '../../../core/services/department.service';
import { AuthService } from '../../../core/services/auth';
import { Department } from '../../../core/models/department.model';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './department-list.html',
  styleUrl: './department-list.css'
})
export class DepartmentList implements OnInit, OnDestroy {

  // Dependency Injection
  private fb = inject(FormBuilder).nonNullable;
  private departmentService = inject(DepartmentService);

  authService = inject(AuthService);

  private successTimer: ReturnType<typeof setTimeout> | undefined;

  // Department data
  departments = signal<Department[]>([]);

  // Loading states
  isLoading = signal(false);
  isSaving = signal(false);
  isDeleting = signal(false);

  // Modal states
  showModal = signal(false);
  deleteModalOpen = signal(false);

  // Selected departments
  selectedDepartment = signal<Department | null>(null);
  departmentToDelete = signal<Department | null>(null);

  // Messages
  errorMessage = signal('');
  deleteErrorMessage = signal('');
  pageErrorMessage = signal('');
  successMessage = signal('');

  // Reactive Form
  departmentForm = this.fb.group({
    name: ['', [
      Validators.required,
      Validators.maxLength(100)
    ]],
    description: ['', [
      Validators.maxLength(500)
    ]]
  });

  // Check whether logged-in user is Admin
  get isAdmin(): boolean {
    return this.authService.currentUser()?.role === 'Admin';
  }

  // Component initialization
  ngOnInit(): void {
    this.loadDepartments();
  }

  // Clear success message timer
  private clearSuccessTimer(): void {
    if (this.successTimer) {
      clearTimeout(this.successTimer);
      this.successTimer = undefined;
    }
  }

  // Show success message for 3 seconds
  private showSuccessMessage(message: string): void {
    this.clearSuccessTimer();

    this.successMessage.set(message);

    this.successTimer = setTimeout(() => {
      this.successMessage.set('');
      this.successTimer = undefined;
    }, 3000);
  }

  // Clear all messages
  clearMessages(): void {
    this.clearSuccessTimer();

    this.errorMessage.set('');
    this.deleteErrorMessage.set('');
    this.pageErrorMessage.set('');
    this.successMessage.set('');
  }

  // Fetch all departments
  loadDepartments(): void {
    this.isLoading.set(true);
    this.pageErrorMessage.set('');

    this.departmentService.getDepartments().subscribe({
      next: departments => {
        this.departments.set(departments);
        this.isLoading.set(false);
      },
      error: error => {
        console.error('Failed to load departments:', error);

        this.pageErrorMessage.set(
          error.error?.message || 'Unable to load departments.'
        );

        this.isLoading.set(false);
      }
    });
  }

  // Open Add Department modal
  openAddModal(): void {
    this.clearMessages();

    this.selectedDepartment.set(null);

    this.departmentForm.reset({
      name: '',
      description: ''
    });

    this.showModal.set(true);
  }

  // Open Edit Department modal
  openEditModal(department: Department): void {
    this.clearMessages();

    this.selectedDepartment.set(department);

    this.departmentForm.reset({
      name: department.name,
      description: department.description || ''
    });

    this.showModal.set(true);
  }

  // Close Add/Edit modal
  closeModal(): void {
    if (this.isSaving()) return;

    this.clearMessages();

    this.showModal.set(false);
    this.selectedDepartment.set(null);

    this.departmentForm.reset({
      name: '',
      description: ''
    });
  }

  // Add or Update Department
  saveDepartment(): void {
    this.errorMessage.set('');
    this.departmentForm.markAllAsTouched();

    if (this.departmentForm.invalid) {
      return;
    }

    this.isSaving.set(true);

    const departmentData = this.departmentForm.getRawValue();
    const selected = this.selectedDepartment();

    const request = selected
      ? this.departmentService.updateDepartment(
          selected.id,
          departmentData
        )
      : this.departmentService.addDepartment(departmentData);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.showModal.set(false);

        this.selectedDepartment.set(null);

        this.departmentForm.reset({
          name: '',
          description: ''
        });

        this.showSuccessMessage(
          selected
            ? 'Department updated successfully.'
            : 'Department added successfully.'
        );

        this.loadDepartments();
      },

      error: error => {
        console.error('Department save failed:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to save department.'
        );

        this.isSaving.set(false);
      }
    });
  }

  // Open Delete Confirmation modal
  openDeleteModal(department: Department): void {
    this.clearMessages();

    this.departmentToDelete.set(department);
    this.deleteModalOpen.set(true);
  }

  // Close Delete Confirmation modal
  closeDeleteModal(): void {
    if (this.isDeleting()) return;

    this.clearMessages();

    this.deleteModalOpen.set(false);
    this.departmentToDelete.set(null);
  }

  // Delete Department after confirmation
  confirmDelete(): void {
    const department = this.departmentToDelete();

    if (!department) return;

    this.deleteErrorMessage.set('');
    this.isDeleting.set(true);

    this.departmentService.deleteDepartment(department.id).subscribe({
      next: () => {
        this.isDeleting.set(false);

        this.deleteModalOpen.set(false);
        this.departmentToDelete.set(null);

        this.showSuccessMessage(
          'Department deleted successfully.'
        );

        this.loadDepartments();
      },

      error: error => {
        console.error('Department deletion failed:', error);

        this.deleteErrorMessage.set(
          error.error?.message || 'Unable to delete department.'
        );

        this.isDeleting.set(false);
      }
    });
  }

  // Clear timer when component is destroyed
  ngOnDestroy(): void {
    this.clearSuccessTimer();
  }
}
