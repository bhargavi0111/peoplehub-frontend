
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../../services/auth';

export const authGuard: CanActivateFn = () => {

  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.validateSession().pipe(
    map(isValid => {
      return isValid ? true : router.createUrlTree(['/login']);
    })
  );
};
