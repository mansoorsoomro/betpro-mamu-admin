import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const adminGuard: CanActivateFn = (route, state) => {
  // In a real application, inject your authentication service here
  // const authService = inject(AuthService);

  // Placeholder for admin check (replace with actual authentication logic)
  const isAdmin = true; // <-- Replace with your authentication service check

  const router = inject(Router);

  if (isAdmin) {
    return true;
  } else {
    // Redirect to login page or an unauthorized access page
    router.navigate(['/login']); // Or a different route for unauthorized access
    return false;
  }
};
