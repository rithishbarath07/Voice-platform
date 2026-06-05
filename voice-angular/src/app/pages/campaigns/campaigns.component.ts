import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-campaigns',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './campaigns.component.html',
  styleUrl: './campaigns.component.css',
})
export class CampaignsComponent {
  readonly campaigns = [
    { name: 'Spring Outreach 2025', type: 'Outbound', status: 'Active', contacts: '11,700', progress: '72%', color: '#18A9E5' },
    { name: 'Product Demo Invite', type: 'Voice Blast', status: 'Live', contacts: '7,100', progress: '45%', color: '#F4C542' },
    { name: 'Q2 Survey Campaign', type: 'Outbound', status: 'Scheduled', contacts: '4,500', progress: '0%', color: '#8b5cf6' },
  ];

  readonly activities = [
    '3 campaigns live with 2.4K calls in the last 24h.',
    'Customer winback cohort improved response rate to 74%.',
    'AI suggestions recommend increasing SMS touchpoints for high-value HCPs.',
  ];
}
