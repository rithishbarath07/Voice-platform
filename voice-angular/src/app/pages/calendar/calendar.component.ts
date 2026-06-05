import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.css',
})
export class CalendarComponent {
  readonly events = [
    { day: 'Mon', title: 'HCP onboarding session', time: '09:30', accent: '#18A9E5' },
    { day: 'Tue', title: 'Regional campaign review', time: '13:00', accent: '#F4C542' },
    { day: 'Wed', title: 'Pipeline sync', time: '15:15', accent: '#8b5cf6' },
  ];
}
