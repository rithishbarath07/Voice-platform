import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Toast {
  id: number;
  type: 'success' | 'warning' | 'info' | 'error';
  title: string;
  body: string;
  out?: boolean;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
})
export class SettingsComponent {
  activeTab: 'profile' | 'team' | 'billing' | 'integrations' | 'notifications' = 'profile';

  // Profile Form Models
  firstName: string = 'Rithish';
  lastName: string = 'Barath';
  email: string = 'rithish@voice.in';
  phone: string = '+91 98000 12345';
  twoFactorEnabled: boolean = false;

  // Team Members List
  teamMembers = [
    { name: 'Rithish Barath', role: 'Admin', email: 'rithish@voice.in', initials: 'RB' },
    { name: 'Ananya Krishnan', role: 'Manager', email: 'ananya@voice.in', initials: 'AK' },
    { name: 'Suresh Pillai', role: 'Agent', email: 'suresh@voice.in', initials: 'SP' },
    { name: 'Divya Mohan', role: 'Agent', email: 'divya@voice.in', initials: 'DM' },
  ];

  // Integrations List
  integrations = [
    { name: 'Salesforce', desc: 'CRM sync & contact management', connected: true, icon: '☁️' },
    { name: 'Zoho CRM', desc: 'Auto-update call logs', connected: false, icon: '🔶' },
    { name: 'HubSpot', desc: 'Marketing automation', connected: true, icon: '🧡' },
    { name: 'Slack', desc: 'Real-time notifications', connected: false, icon: '💬' },
    { name: 'Google Sheets', desc: 'Export reports & data', connected: true, icon: '📊' },
    { name: 'Zapier', desc: '1000+ app automations', connected: false, icon: '⚡' },
  ];

  // Email Notifications List
  emailNotifications = [
    { label: 'Campaign Completed', desc: 'Get notified when a campaign finishes', on: true },
    { label: 'Daily Report', desc: 'Receive a daily performance summary', on: true },
    { label: 'Low Credit Warning', desc: 'Alert when call credits drop below 1,000', on: false },
    { label: 'New Contact Imported', desc: 'Notify on successful contact uploads', on: true },
  ];

  // Push Notifications List
  pushNotifications = [
    { label: 'Live Call Alerts', desc: 'Instant alerts for connected calls', on: true },
    { label: 'Campaign Milestones', desc: 'Notify at 25%, 50%, 75% progress', on: false },
  ];

  // Toasts
  toasts: Toast[] = [];
  private toastIdCounter: number = 0;

  // Set Current Tab
  setTab(tab: 'profile' | 'team' | 'billing' | 'integrations' | 'notifications'): void {
    this.activeTab = tab;
  }

  // Save changes profile
  saveProfileChanges(): void {
    this.showToast('success', 'Profile Updated', 'Your changes have been saved.');
  }

  // Toggle 2FA switch
  toggle2FA(): void {
    this.twoFactorEnabled = !this.twoFactorEnabled;
    const state = this.twoFactorEnabled ? 'Enabled' : 'Disabled';
    this.showToast('info', 'Two-Factor Authentication', `2FA has been ${state.toLowerCase()}.`);
  }

  // Toggle Integration connection
  toggleIntegration(item: any): void {
    item.connected = !item.connected;
    const action = item.connected ? 'Connected' : 'Disconnected';
    const type = item.connected ? 'success' : 'info';
    this.showToast(type, item.name, `${item.name} has been ${action.toLowerCase()}.`);
  }

  // Toggle switch notifications
  toggleNotification(item: any): void {
    item.on = !item.on;
  }

  // Invite team member
  inviteTeamMember(): void {
    this.showToast('info', 'Invite Sent', 'Team invitation email has been sent.');
  }

  // --- TOAST NOTIFICATIONS ---
  showToast(type: 'success' | 'warning' | 'info' | 'error', title: string, body: string): void {
    const id = ++this.toastIdCounter;
    const newToast: Toast = { id, type, title, body };
    this.toasts.push(newToast);

    // Fade out
    setTimeout(() => {
      const t = this.toasts.find(x => x.id === id);
      if (t) {
        t.out = true;
      }
    }, 4000);

    // Remove
    setTimeout(() => {
      this.toasts = this.toasts.filter(x => x.id !== id);
    }, 4300);
  }

  dismissToast(id: number): void {
    this.toasts = this.toasts.filter(x => x.id !== id);
  }
}
