
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {

  private authService = inject(AuthService);

  menuItems = [
    {
      label: 'Dashboard',
      icon: '⌂',
      route: '/dashboard',
      roles: ['Admin', 'Employee']
    },
    {
      label: 'Employees',
      icon: '♙',
      route: '/employees',
      roles: ['Admin']
    },
    {
      label: 'Departments',
      icon: '▦',
      route: '/departments',
      roles: ['Admin', 'Employee']
    }
  ];

  get filteredMenuItems() {
    const role = this.authService.currentUser()?.role;

    return this.menuItems.filter(item =>
      role && item.roles.includes(role)
    );
  }
}
