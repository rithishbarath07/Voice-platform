import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-resources',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resources.component.html',
  styleUrl: './resources.component.css',
})
export class ResourcesComponent {
  readonly resources = [
    { title: 'Sales Playbook', status: 'Updated', meta: 'PDF · 18 pages' },
    { title: 'Clinical Briefs', status: 'Ready', meta: 'Deck · 7 slides' },
    { title: 'Onboarding Kit', status: 'New', meta: 'Guide · 12 modules' },
  ];
}
