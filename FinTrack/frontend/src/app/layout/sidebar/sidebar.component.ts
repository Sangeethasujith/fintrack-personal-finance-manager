import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: false,
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {

   constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  navigationItems=[
    {
      label : 'Dashboard',
      icon : 'dashboard',
      route : '/dashboard',
    },
    {
      label: 'Transactions',
      icon: 'receipt_long',
      route: '/transactions'
    },
    {
      label: 'Categories',
      icon: 'category',
      route: '/categories'
    },
    {
      label: 'Budgets',
      icon: 'account_balance_wallet',
      route: '/budgets'
    },
    {
      label: 'Reports',
      icon: 'bar_chart',
      route: '/reports'
    }
  ]
  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
