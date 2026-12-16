import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  imports: [],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
    pageTitle = 'Dashboard';

    private authService = inject(AuthService);
private router = inject(Router);
get userName(): string {
  return this.authService.currentUser()?.name || 'User';
}

  get userRole(): string {
    const role = this.authService.currentUser()?.role;
    return role === 'Admin' ? 'Administrator' : 'Employee';
  }
logout(): void {
  this.authService.logout();
  this.router.navigate(['/login']);
}
}
