import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Resource {
  name: string;
  type: string;
  desc: string;
  icon: string;
  color: string;
  status: string;
  meta: string;
  detailDesc: string;
  author: string;
  updatedAt: string;
  size: string;
  image: string;
}

interface Toast {
  id: number;
  type: string;
  title: string;
  body: string;
}

@Component({
  selector: 'app-resources',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './resources.component.html',
  styleUrls: ['./resources.component.css'],
})
export class ResourcesComponent {
  // Traditional resources list upgraded with rich details and cover illustrations
  resources: Resource[] = [
    {
      name: 'HCP Engagement Playbook',
      type: 'Guide',
      desc: 'Best practices for omnichannel HCP outreach and journey design.',
      icon: '📘',
      color: '#0DA7D9',
      status: 'Updated',
      meta: 'PDF · 24 pages',
      detailDesc: 'This playbook outlines standard procedures, frequency limits, and compliance instructions for contacting Healthcare Professionals (HCPs) via digital channels. Essential for field sales, medical science liaisons (MSLs), and marketing representatives.',
      author: 'Compliance & Medical Affairs Dept',
      updatedAt: 'June 2026',
      size: '4.8 MB',
      image: 'images/playbook.png'
    },
    {
      name: 'Email Template Library',
      type: 'Templates',
      desc: 'Pre-approved email layouts for product launches and follow-ups.',
      icon: '✉️',
      color: '#4CC0FF',
      status: 'Ready',
      meta: 'HTML · 18 templates',
      detailDesc: 'A comprehensive package of responsive, pre-approved HTML templates. Includes templates for product introductions, webinar invitations, medical congress updates, and standard post-visit follow-ups.',
      author: 'Omnichannel Marketing Team',
      updatedAt: 'May 2026',
      size: '1.2 MB',
      image: 'images/email.png'
    },
    {
      name: 'Journey Blueprint Pack',
      type: 'Journeys',
      desc: 'Ready-to-use onboarding, sample request, and win-back flows.',
      icon: '🛤️',
      color: '#8b5cf6',
      status: 'New',
      meta: 'PDF/PNG · 12 flows',
      detailDesc: 'Visual layouts and logic flowcharts for automated patient and physician journeys. Includes rules for logic branches, email open triggers, SMS fallback delays, and automated call scheduling.',
      author: 'CRM Journey Operations Team',
      updatedAt: 'June 2026',
      size: '8.4 MB',
      image: 'images/journey.png'
    },
    {
      name: 'Compliance Checklist',
      type: 'Compliance',
      desc: 'Regional guidelines for telecalls, SMS, and WhatsApp outreach.',
      icon: '🛡️',
      color: '#10b981',
      status: 'Verified',
      meta: 'PDF · 8 pages',
      detailDesc: 'Legal guardrails and consent checklists required before registering HCPs for SMS, automated dialer calls, or WhatsApp campaigns. Features region-specific rules (DND registration, consent auditing).',
      author: 'Legal & Regulatory Group',
      updatedAt: 'April 2026',
      size: '2.1 MB',
      image: 'images/compliance.png'
    },
    {
      name: 'Campaign Brief Template',
      type: 'Templates',
      desc: 'Standard brief format for field and inside sales alignment.',
      icon: '📋',
      color: '#FAD53E',
      status: 'Updated',
      meta: 'DOCX · 2 pages',
      detailDesc: 'The standard campaign planning sheet used to define targets, scripts, duration, budget, and channel mix. Must be completed and approved before launch.',
      author: 'Sales Operations',
      updatedAt: 'May 2026',
      size: '150 KB',
      image: 'images/brief.png'
    },
    {
      name: 'Analytics Glossary',
      type: 'Reference',
      desc: 'Definitions for KPIs, engagement score, and journey metrics.',
      icon: '📊',
      color: '#0DA7D9',
      status: 'Ready',
      meta: 'PDF · 5 pages',
      detailDesc: 'A cheat-sheet explaining metrics on the VOICE Dashboard: Touchpoint Frequency, HCP Connect Rate, Journey funnels, and Engagement Score logic.',
      author: 'Data & Analytics Team',
      updatedAt: 'March 2026',
      size: '980 KB',
      image: 'images/analytics.png'
    }
  ];

  // Filtering & Search
  searchTerm = '';
  selectedCategory = 'All';
  categories = ['All', 'Guides', 'Templates', 'Journeys', 'Compliance', 'Reference'];

  // Modal Controls
  selectedResource: Resource | null = null;
  showAddModal = false;

  // New Resource Form binding
  newResourceName = '';
  newResourceType = 'Guide';
  newResourceDesc = '';
  newResourceLength = '';
  newResourceIcon = '📘';
  newResourceColor = '#0DA7D9';

  // Dynamic Toast Notifications
  toasts: Toast[] = [];
  private nextToastId = 0;

  // Type color & icon maps for new resource additions
  typeMap: { [key: string]: { icon: string, color: string } } = {
    'Guide': { icon: '📘', color: '#0DA7D9' },
    'Templates': { icon: '✉️', color: '#4CC0FF' },
    'Journeys': { icon: '🛤️', color: '#8B5CF6' },
    'Compliance': { icon: '🛡️', color: '#10B981' },
    'Reference': { icon: '📊', color: '#0DA7D9' }
  };

  get filteredResources(): Resource[] {
    return this.resources.filter(resource => {
      // Category filter matching
      const matchesCategory =
        this.selectedCategory === 'All' ||
        (this.selectedCategory === 'Guides' && resource.type === 'Guide') ||
        (this.selectedCategory === 'Templates' && resource.type === 'Templates') ||
        (this.selectedCategory === 'Journeys' && resource.type === 'Journeys') ||
        (this.selectedCategory === 'Compliance' && resource.type === 'Compliance') ||
        (this.selectedCategory === 'Reference' && resource.type === 'Reference') ||
        resource.type.toLowerCase() === this.selectedCategory.toLowerCase();

      // Search term matching
      const searchLower = this.searchTerm.toLowerCase();
      const matchesSearch =
        resource.name.toLowerCase().includes(searchLower) ||
        resource.desc.toLowerCase().includes(searchLower) ||
        resource.type.toLowerCase().includes(searchLower);

      return matchesCategory && matchesSearch;
    });
  }

  // Set category tab
  selectCategory(category: string): void {
    this.selectedCategory = category;
  }

  // Open Document Preview Modal
  openPreview(resource: Resource): void {
    this.selectedResource = resource;
    this.showToast('info', 'Resources', `Opening preview for ${resource.name}...`);
  }

  // Close Document Preview Modal
  closePreview(): void {
    this.selectedResource = null;
  }

  // Open Add Resource Dialog
  openAddModal(): void {
    this.showAddModal = true;
    // Reset Form Fields
    this.newResourceName = '';
    this.newResourceType = 'Guide';
    this.newResourceDesc = '';
    this.newResourceLength = '';
  }

  // Close Add Resource Dialog
  closeAddModal(): void {
    this.showAddModal = false;
  }

  // Save new resource input dynamically
  saveNewResource(): void {
    if (!this.newResourceName.trim()) {
      this.showToast('error', 'Error', 'Please enter a resource name');
      return;
    }
    if (!this.newResourceDesc.trim()) {
      this.showToast('error', 'Error', 'Please enter a description');
      return;
    }

    const typeConfig = this.typeMap[this.newResourceType] || { icon: '📋', color: '#64748B' };
    const formatStr = this.newResourceType === 'Templates' ? 'HTML' : 'PDF';
    const lengthStr = this.newResourceLength.trim() ? this.newResourceLength : '1 page';

    const newRes: Resource = {
      name: this.newResourceName,
      type: this.newResourceType,
      desc: this.newResourceDesc,
      icon: typeConfig.icon,
      color: typeConfig.color,
      status: 'New',
      meta: `${formatStr} · ${lengthStr}`,
      detailDesc: `${this.newResourceDesc} Prepared by user on dynamic Angular update.`,
      author: 'VOICE Team Admin',
      updatedAt: 'June 2026',
      size: '100 KB',
      image: 'images/analytics.png'
    };

    this.resources.unshift(newRes);
    this.showAddModal = false;
    this.showToast('success', 'Resource Added', `"${this.newResourceName}" has been successfully added.`);
  }

  // Toast System implementation
  showToast(type: 'success' | 'error' | 'warning' | 'info', title: string, body: string): void {
    const id = this.nextToastId++;
    const toast: Toast = { id, type, title, body };
    this.toasts.push(toast);

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      this.toasts = this.toasts.filter(t => t.id !== id);
    }, 4000);
  }

  // Close a specific toast manually
  closeToast(id: number): void {
    this.toasts = this.toasts.filter(t => t.id !== id);
  }
}

