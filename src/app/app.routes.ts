
import { Routes } from '@angular/router';
import { MainLayout } from './core/layout/main-layout/main-layout';
import { authGuard } from './core/guards/auth.guard/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [

  // Login page - without MainLayout
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then(m => m.Login)
  },

  // Protected application layout
  {
    path: '',
    component: MainLayout,
    children: [

      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },

      {
        path: 'dashboard',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/dashboard/dashboard')
            .then(m => m.Dashboard)
      },

      {
  path: 'employees',
  canActivate: [authGuard, roleGuard(['Admin'])],
  loadComponent: () =>
    import('./features/employees/employee-list/employee-list')
      .then(m => m.EmployeeList)
},
{
  path: 'employees/add',
  canActivate: [authGuard, roleGuard(['Admin'])],
  loadComponent: () =>
    import('./features/employees/employee-form/employee-form')
      .then(m => m.EmployeeForm)
},

      {
        path: 'departments',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/departments/department-list/department-list')
            .then(m => m.DepartmentList)
      }
    ]
  },

  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
