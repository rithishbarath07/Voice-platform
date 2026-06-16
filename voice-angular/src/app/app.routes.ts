import { Routes } from '@angular/router';
import { AuthGuard } from './core/auth.guard';
import { ShellComponent } from './shared/shell.component';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/landing/landing.component').then((m) => m.LandingComponent),
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'campaigns',
        loadComponent: () => import('./pages/campaigns/campaigns.component').then((m) => m.CampaignsComponent),
      },
      {
        path: 'calendar',
        loadComponent: () => import('./pages/calendar/calendar.component').then((m) => m.CalendarComponent),
      },
      {
        path: 'resources',
        loadComponent: () => import('./pages/resources/resources.component').then((m) => m.ResourcesComponent),
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/settings/settings.component').then((m) => m.SettingsComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];

