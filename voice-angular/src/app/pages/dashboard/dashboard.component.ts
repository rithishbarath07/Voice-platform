import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';

interface CarouselSlide {
  image: string;
  tag: string;
  title: string;
  desc: string;
  link: string;
  actionText: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Slides configuration matching the six assets cover images
  slides: CarouselSlide[] = [
    {
      image: 'images/crm_hub_slide.png',
      tag: 'Platform Feature',
      title: 'Unified Omnichannel CRM Hub',
      desc: 'Engage with healthcare providers across email, SMS, WhatsApp, and outbound telecalls from a single platform.',
      link: '/campaigns',
      actionText: 'Explore Campaign Hub'
    },
    {
      image: 'images/marketing_outreach_slide.png',
      tag: 'Marketing Automation',
      title: 'Smart Outreach Content',
      desc: 'Deploy pre-approved newsletters, medical congress alerts, and follow-up templates designed for high connect rates.',
      link: '/resources',
      actionText: 'View Template Library'
    },
    {
      image: 'images/journey_builder_slide.png',
      tag: 'Workflow Orchestration',
      title: 'Interactive Journey Builder',
      desc: 'Map branching physician paths with rules for link clicks, email open triggers, and automated fallbacks.',
      link: '/campaigns',
      actionText: 'Design Journeys'
    },
    {
      image: 'images/compliance_audit_slide.png',
      tag: 'Data Privacy & Security',
      title: 'Consent & Regulatory Audit',
      desc: 'Automate opt-in validation and region-specific legal checklists (GDPR/HIPAA) for secure communications.',
      link: '/resources',
      actionText: 'Check Compliance Guidelines'
    },
    {
      image: 'images/telecall_sales_slide.png',
      tag: 'Operational Efficiency',
      title: 'Outbound Dialing & Field Sales',
      desc: 'Schedule, coordinate, and assign outbound telecall projects directly to field sales representatives.',
      link: '/calendar',
      actionText: 'Manage Schedules'
    },
    {
      image: 'images/analytics_insights_slide.png',
      tag: 'Real-time Analytics',
      title: 'Advanced Engagement Insights',
      desc: 'Monitor live HCP connect scores, pipeline completion rates, and regional statistics in real time.',
      link: '/dashboard',
      actionText: 'View Analytics Reports'
    }
  ];

  currentSlide = 0;
  private autoplayIntervalId: any;

  ngOnInit(): void {
    this.startAutoplay();
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
  }

  private startAutoplay(): void {
    this.autoplayIntervalId = setInterval(() => {
      this.currentSlide = (this.currentSlide + 1) % this.slides.length;
    }, 4500);
  }

  private stopAutoplay(): void {
    if (this.autoplayIntervalId) {
      clearInterval(this.autoplayIntervalId);
    }
  }

  nextSlide(event: Event): void {
    event.stopPropagation();
    this.stopAutoplay();
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
    this.startAutoplay();
  }

  prevSlide(event: Event): void {
    event.stopPropagation();
    this.stopAutoplay();
    this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
    this.startAutoplay();
  }

  setSlide(index: number, event: Event): void {
    event.stopPropagation();
    this.stopAutoplay();
    this.currentSlide = index;
    this.startAutoplay();
  }
}

