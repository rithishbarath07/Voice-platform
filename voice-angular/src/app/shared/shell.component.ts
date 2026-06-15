import { CommonModule } from '@angular/common';
import { Component, HostListener, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService, AppUser } from '../core/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.css'],
})
export class ShellComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly user$ = this.authService.user$;
  showDropdown = false;
  showNotifications = false;
  sidebarOpen = false;
  searchTerm = '';
  currentPageLabel = 'Dashboard';

  notifications = [
    { message: '<strong>Spring Outreach</strong> hit 72% completion.', time: '2m ago', read: false },
    { message: 'New contact list uploaded — <strong>847 contacts</strong>.', time: '12m ago', read: false },
    { message: 'Voicemail left for <strong>Rahul Mehta</strong>.', time: '18m ago', read: true },
  ];

  readonly pageLabels: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/campaigns': 'My Campaign',
    '/calendar': 'Calendar',
    '/resources': 'Resources',
    '/settings': 'Settings',
  };

  currentUser: AppUser | null = null;

  constructor() {
    this.user$.subscribe((user) => (this.currentUser = user));
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.currentPageLabel = this.pageLabels[this.router.url.split('?')[0]] || 'Dashboard';
      });
  }

  get unreadCount(): number {
    return this.notifications.filter((note) => !note.read).length;
  }

  get userName(): string {
    return this.currentUser?.name ?? 'Guest';
  }

  get userRole(): string {
    return this.currentUser?.role ?? 'User';
  }

  get userInitials(): string {
    return this.currentUser ? this.currentUser.name.slice(0, 2).toUpperCase() : 'VB';
  }

  toggleSidebar(open: boolean): void {
    this.sidebarOpen = open;
  }

  toggleNotifications(event: Event): void {
    event.stopPropagation();
    this.showNotifications = !this.showNotifications;
  }

  toggleProfileDropdown(event: Event): void {
    event.stopPropagation();
    this.showDropdown = !this.showDropdown;
  }

  markAllNotificationsRead(): void {
    this.notifications = this.notifications.map((note) => ({ ...note, read: true }));
    this.showNotifications = false;
  }

  @HostListener('document:click')
  closeMenus(): void {
    this.showDropdown = false;
    this.showNotifications = false;
    this.sidebarOpen = false;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
