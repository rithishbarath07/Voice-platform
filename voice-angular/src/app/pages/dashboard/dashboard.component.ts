import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, OnDestroy, NgZone, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

declare var Chart: any;

interface Campaign {
  id: number;
  name: string;
  type: string;
  status: 'active' | 'scheduled' | 'completed' | 'paused';
  progress: number;
  calls: number;
  rate: string;
  contacts: number;
  startDate: string;
  color: string;
}

interface AIRecommendation {
  tag: string;
  color: 'blue' | 'gold' | 'red';
  icon: string;
  text: string;
}

interface RegionStat {
  name: string;
  pct: number;
}

interface TimelineItem {
  label: string;
  bg: string;
  color: string;
  title: string;
  meta: string;
  time: string;
}

interface ActivityItem {
  text: string;
  time: string;
}

interface CarouselSlide {
  title: string;
  subtitle: string;
  ctaText: string;
  actionUrl: string;
  image: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly ngZone = inject(NgZone);

  userName = 'Rithish';

  // Welcome Popup State
  showWelcomeModal = false;

  // Carousel State
  currentSlideIndex = 0;
  private carouselInterval: any;

  carouselSlides: CarouselSlide[] = [
    {
      title: 'Actionable Performance Analytics',
      subtitle: 'Track campaign performance and engagement metrics in real-time.',
      ctaText: 'Analyze Activity',
      actionUrl: '/dashboard',
      image: 'images/analytics_insights_slide.png'
    },
    {
      title: 'Omnichannel HCP Engagement',
      subtitle: 'Monitor interactions across channels and optimize outreach.',
      ctaText: 'View Insights',
      actionUrl: '/campaigns',
      image: 'images/marketing_outreach_slide.png'
    },
    {
      title: 'Journey Performance Tracking',
      subtitle: 'Measure journey effectiveness and conversion outcomes.',
      ctaText: 'Explore Journeys',
      actionUrl: '/dashboard',
      image: 'images/journey_builder_slide.png'
    },
    {
      title: 'Campaign Intelligence',
      subtitle: 'Understand trends and improve healthcare engagement strategies.',
      ctaText: 'View Reports',
      actionUrl: '/resources',
      image: 'images/crm_hub_slide.png'
    }
  ];

  campaigns: Campaign[] = [
    { id: 1, name: 'Spring Outreach 2025', type: 'Outbound', status: 'active', progress: 72, calls: 8420, rate: '71%', contacts: 11700, startDate: 'May 15', color: '#0DA7D9' },
    { id: 2, name: 'Product Demo Invite', type: 'Voice Blast', status: 'active', progress: 45, calls: 3200, rate: '68%', contacts: 7100, startDate: 'May 18', color: '#FAD53E' },
    { id: 3, name: 'Q2 Survey Campaign', type: 'Outbound', status: 'scheduled', progress: 0, calls: 0, rate: '—', contacts: 4500, startDate: 'May 28', color: '#8b5cf6' },
    { id: 4, name: 'Customer Winback', type: 'Outbound', status: 'completed', progress: 100, calls: 6840, rate: '74%', contacts: 6840, startDate: 'Apr 20', color: '#10b981' },
    { id: 5, name: 'Event Reminder Blast', type: 'Voice Blast', status: 'completed', progress: 100, calls: 2200, rate: '88%', contacts: 2200, startDate: 'May 1', color: '#10b981' },
    { id: 6, name: 'Re-engagement Drive', type: 'Outbound', status: 'paused', progress: 33, calls: 1540, rate: '61%', contacts: 4700, startDate: 'May 10', color: '#f87171' },
    { id: 7, name: 'Upsell Campaign', type: 'Inbound', status: 'active', progress: 58, calls: 4100, rate: '79%', contacts: 7060, startDate: 'May 12', color: '#0DA7D9' },
    { id: 8, name: 'Feedback Collection', type: 'Outbound', status: 'scheduled', progress: 0, calls: 0, rate: '—', contacts: 3800, startDate: 'Jun 2', color: '#8b5cf6' },
  ];

  aiRecommendations: AIRecommendation[] = [
    { tag: 'Opportunity', color: 'blue', icon: '↑', text: 'South region telecall connect is 23% above average. Consider shifting more field capacity.' },
    { tag: 'Trend', color: 'gold', icon: '◆', text: 'WhatsApp engagement grew 18% week-over-week. Expand sample-request flows to Tier-2.' },
    { tag: 'Action', color: 'red', icon: '!', text: '428 HCPs inactive 30+ days in North. Launch a win-back sequence this week.' },
  ];

  regionStats: RegionStat[] = [
    { name: 'South', pct: 92 },
    { name: 'West', pct: 84 },
    { name: 'North', pct: 71 },
    { name: 'East', pct: 68 },
    { name: 'Central', pct: 61 },
  ];

  timelineItems: TimelineItem[] = [
    { label: 'TC', bg: 'rgba(13,167,217,0.12)', color: '#0DA7D9', title: 'Telecall completed with Dr. Sharma', meta: 'Cardiology · Mumbai', time: '2m ago' },
    { label: 'EM', bg: 'rgba(13,167,217,0.08)', color: '#0DA7D9', title: 'Email campaign opened by 142 HCPs', meta: 'Product Launch Q2', time: '18m ago' },
    { label: 'WA', bg: 'rgba(16,185,129,0.12)', color: '#059669', title: 'WhatsApp journey step completed', meta: 'Sample Request Flow', time: '34m ago' },
    { label: 'RG', bg: 'rgba(250,213,62,0.15)', color: '#D5B120', title: 'Region South crossed 90% engagement', meta: 'Regional milestone', time: '1h ago' },
    { label: 'JY', bg: 'rgba(139,92,246,0.12)', color: '#7C3AED', title: 'Journey Onboarding success rate +4.2%', meta: 'AI-detected uplift', time: '2h ago' },
    { label: 'SM', bg: 'rgba(13,167,217,0.12)', color: '#0DA7D9', title: 'SMS blast delivered to 2,840 recipients', meta: 'Webinar Reminder', time: '3h ago' },
  ];

  activityItems: ActivityItem[] = [
    { text: 'Telecall completed with Dr. Sharma (Cardiology)', time: '2 min ago' },
    { text: 'Email campaign opened by 142 HCPs', time: '18 min ago' },
    { text: 'WhatsApp journey step completed', time: '34 min ago' },
    { text: 'South region crossed 90% engagement', time: '1 hour ago' },
    { text: 'SMS blast delivered to 2,840 recipients', time: '2 hours ago' },
    { text: 'New HCP enrolled in West region', time: '3 hours ago' },
  ];

  private hcCharts: Record<string, any> = {};

  ngOnInit(): void {
    // Dynamic welcome name binding from auth service
    this.authService.user$.subscribe((user) => {
      this.userName = user ? user.name.split(' ')[0] : 'Rithish';
    });
    this.startCarouselRotation();

    // Trigger welcome modal once per session
    const welcomeDismissed = sessionStorage.getItem('voice_welcome_dismissed');
    if (welcomeDismissed !== 'true') {
      setTimeout(() => {
        this.showWelcomeModal = true;
      }, 500);
    }
  }

  ngAfterViewInit(): void {
    // Initialize all Chart.js instances and animations outside of Angular zone for performance
    this.ngZone.runOutsideAngular(() => {
      this.initDashboardCharts();
    });
  }

  ngOnDestroy(): void {
    this.stopCarouselRotation();
    // Destroy charts to prevent memory leaks when leaving page
    Object.values(this.hcCharts).forEach((chart) => chart && chart.destroy());
  }

  startCarouselRotation(): void {
    this.carouselInterval = setInterval(() => {
      this.nextSlide();
    }, 4500);
  }

  stopCarouselRotation(): void {
    if (this.carouselInterval) {
      clearInterval(this.carouselInterval);
    }
  }

  nextSlide(): void {
    this.currentSlideIndex = (this.currentSlideIndex + 1) % this.carouselSlides.length;
  }

  prevSlide(): void {
    this.currentSlideIndex = (this.currentSlideIndex - 1 + this.carouselSlides.length) % this.carouselSlides.length;
  }

  goToSlide(index: number): void {
    this.currentSlideIndex = index;
    this.stopCarouselRotation();
    this.startCarouselRotation();
  }

  dismissWelcomeModal(): void {
    this.showWelcomeModal = false;
    sessionStorage.setItem('voice_welcome_dismissed', 'true');
  }

  filterHcDashboard(period: string, event: Event): void {
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    if (target) {
      document.querySelectorAll('.hc-filter-pill[data-filter]').forEach((p) => p.classList.remove('active'));
      target.classList.add('active');
    }
    alert(`Filters Applied: Showing data for ${period}`);
  }

  exportDashboard(): void {
    alert('Exporting dashboard data...');
  }

  private initDashboardCharts(): void {
    if (typeof Chart === 'undefined') return;

    // --- Chart Defaults ---
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.color = '#64748B';
    Chart.defaults.plugins.legend.display = false;
    Chart.defaults.plugins.tooltip.backgroundColor = '#1E293B';
    Chart.defaults.plugins.tooltip.titleColor = '#F8FAFC';
    Chart.defaults.plugins.tooltip.bodyColor = '#CBD5E1';
    Chart.defaults.plugins.tooltip.padding = 12;
    Chart.defaults.plugins.tooltip.cornerRadius = 10;
    Chart.defaults.plugins.tooltip.titleFont = { family: "'Sora', sans-serif", weight: '600', size: 13 };
    Chart.defaults.plugins.tooltip.bodyFont = { family: "'Inter', sans-serif", size: 12 };
    Chart.defaults.animation.duration = 900;
    Chart.defaults.animation.easing = 'easeOutQuart';

    const HC_CHART_COLORS = {
      blue: '#0DA7D9',
      blueLight: 'rgba(13, 167, 217, 0.25)',
      gold: '#FAD53E',
      goldLight: 'rgba(250, 213, 62, 0.25)',
      green: '#10b981',
      red: '#f87171',
      purple: '#8b5cf6',
      navy: '#0B1E33',
    };

    const hcGradient = (ctx: CanvasRenderingContext2D, c1: string, c2: string, vertical = true) => {
      const g = vertical
        ? ctx.createLinearGradient(0, 0, 0, 280)
        : ctx.createLinearGradient(0, 0, 400, 0);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      return g;
    };

    const hcScaleDefaults = () => {
      return {
        x: {
          grid: { display: false, drawBorder: false },
          border: { display: false },
          ticks: { font: { family: "'Inter', sans-serif", size: 11 }, color: '#94A3B8' },
        },
        y: {
          grid: { color: 'rgba(24, 169, 229, 0.06)', drawBorder: false },
          border: { display: false },
          ticks: { font: { family: "'Inter', sans-serif", size: 11 }, color: '#94A3B8' },
        },
      };
    };

    // --- 1. Engagement Trend Line Chart ---
    const trendEl = document.getElementById('chartEngagementTrend') as HTMLCanvasElement;
    if (trendEl) {
      const ctx = trendEl.getContext('2d');
      if (ctx) {
        this.hcCharts['engTrend'] = new Chart(ctx, {
          type: 'line',
          data: {
            labels: ['May 8', 'May 10', 'May 12', 'May 14', 'May 16', 'May 18', 'May 20'],
            datasets: [{
              label: 'Engagement',
              data: [58, 61, 64, 62, 66, 67, 68.4],
              borderColor: HC_CHART_COLORS.blue,
              backgroundColor: hcGradient(ctx, 'rgba(13,167,217,0.28)', 'rgba(13,167,217,0)'),
              fill: true,
              tension: 0.45,
              borderWidth: 2.5,
              pointRadius: 3,
              pointBackgroundColor: '#fff',
              pointBorderColor: HC_CHART_COLORS.blue,
              pointBorderWidth: 2,
              pointHoverRadius: 6,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: hcScaleDefaults(),
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: (c: any) => `Engagement: ${c.parsed.y}%` } },
            },
          },
        });
      }
    }

    // --- 2. Channel Performance Bar Chart ---
    const chanEl = document.getElementById('chartChannelPerformance') as HTMLCanvasElement;
    if (chanEl) {
      const ctx = chanEl.getContext('2d');
      if (ctx) {
        this.hcCharts['channelPerf'] = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Telecalls', 'Email', 'SMS', 'WhatsApp'],
            datasets: [{
              data: [18420, 12480, 8920, 6420],
              backgroundColor: ['rgba(13,167,217,0.9)', 'rgba(13,167,217,0.65)', 'rgba(250,213,62,0.9)', 'rgba(16,185,129,0.85)'],
              borderRadius: 8,
              borderSkipped: false,
              barThickness: 28,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: hcScaleDefaults().x,
              y: {
                ...hcScaleDefaults().y,
                ticks: { font: { family: "'Inter', sans-serif", size: 11 }, color: '#94A3B8', callback: (v: any) => (v / 1000) + 'k' },
              },
            },
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: (c: any) => `${c.label}: ${c.parsed.y.toLocaleString()}` } },
            },
          },
        });
      }
    }

    // --- 3. Overall HCP Insights Line Chart ---
    const hcpEl = document.getElementById('chartOverallHcpInsights') as HTMLCanvasElement;
    if (hcpEl) {
      const ctx = hcpEl.getContext('2d');
      if (ctx) {
        this.hcCharts['insights'] = new Chart(ctx, {
          type: 'line',
          data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [
              {
                label: 'Enrolled',
                data: [820, 940, 1020, 1180, 1240, 1380, 1520, 1680, 1820, 1950, 2100, 2284],
                borderColor: HC_CHART_COLORS.blue,
                backgroundColor: hcGradient(ctx, 'rgba(13,167,217,0.35)', 'rgba(13,167,217,0)'),
                fill: true,
                tension: 0.42,
                borderWidth: 2.5,
                pointRadius: 0,
                pointHoverRadius: 6,
              },
              {
                label: 'Active',
                data: [620, 710, 780, 890, 920, 1040, 1120, 1240, 1310, 1420, 1480, 1562],
                borderColor: HC_CHART_COLORS.gold,
                backgroundColor: 'transparent',
                tension: 0.42,
                borderWidth: 2,
                pointRadius: 0,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { top: 8, right: 8, bottom: 0, left: 0 } },
            interaction: { mode: 'index', intersect: false },
            scales: {
              x: { grid: { display: false }, border: { display: false } },
              y: { grid: { color: 'rgba(0,0,0,0.04)' }, border: { display: false }, ticks: { callback: (v: any) => (v / 1000) + 'k' } },
            },
            plugins: {
              legend: { display: true, position: 'top', align: 'end', labels: { boxWidth: 8, usePointStyle: true, pointStyle: 'circle', padding: 16 } },
              tooltip: { callbacks: { label: (c: any) => `${c.dataset.label}: ${c.parsed.y.toLocaleString()}` } },
            },
          },
        });
      }
    }

    // --- 4. Overall HCP Activity Weekly Bar Chart ---
    const actEl = document.getElementById('chartOverallHcpActivity') as HTMLCanvasElement;
    if (actEl) {
      const ctx = actEl.getContext('2d');
      if (ctx) {
        this.hcCharts['activity'] = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
            datasets: [{
              label: 'Touchpoints',
              data: [4200, 5100, 4800, 6200, 5800, 7100, 6800, 7420],
              backgroundColor: (c: any) => {
                const g = c.chart.ctx.createLinearGradient(0, 0, 0, 280);
                g.addColorStop(0, '#4CC0FF');
                g.addColorStop(1, HC_CHART_COLORS.blue);
                return g;
              },
              borderRadius: { topLeft: 8, topRight: 8, bottomLeft: 4, bottomRight: 4 },
              borderSkipped: false,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: { grid: { display: false }, border: { display: false } },
              y: { grid: { color: 'rgba(0,0,0,0.04)' }, border: { display: false } },
            },
          },
        });
      }
    }

    // --- 5. Active/Inactive Doctors Donut Chart ---
    const docEl = document.getElementById('chartDoctorsDonut') as HTMLCanvasElement;
    if (docEl) {
      const ctx = docEl.getContext('2d');
      if (ctx) {
        this.hcCharts['doctors'] = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: ['Active Doctors', 'Inactive Doctors'],
            datasets: [{
              data: [1562, 722],
              backgroundColor: [HC_CHART_COLORS.blue, 'rgba(130, 146, 166, 0.35)'],
              borderWidth: 0,
              hoverOffset: 8,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '72%',
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: (c: any) => `${c.label}: ${c.parsed.toLocaleString()}` } },
            },
          },
        });
      }
    }

    // --- 6. Journey Performance Funnel Line Chart ---
    const journEl = document.getElementById('chartJourneyPerformance') as HTMLCanvasElement;
    if (journEl) {
      const ctx = journEl.getContext('2d');
      if (ctx) {
        this.hcCharts['journey'] = new Chart(ctx, {
          type: 'line',
          data: {
            labels: ['Awareness', 'Engage', 'Educate', 'Prescribe', 'Advocate'],
            datasets: [{
              label: 'Completion %',
              data: [100, 86, 72, 58, 41],
              borderColor: HC_CHART_COLORS.gold,
              backgroundColor: hcGradient(ctx, 'rgba(250,213,62,0.3)', 'rgba(250,213,62,0)'),
              fill: true,
              tension: 0.45,
              borderWidth: 3,
              pointBackgroundColor: '#fff',
              pointBorderColor: HC_CHART_COLORS.gold,
              pointBorderWidth: 2,
              pointRadius: 5,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: { min: 0, max: 100, ticks: { callback: (v: any) => v + '%' }, grid: { color: 'rgba(0,0,0,0.04)' } },
              x: { grid: { display: false } },
            },
          },
        });
      }
    }

    // --- 7. Journey Success Horizontal Bar Chart ---
    const succEl = document.getElementById('chartJourneySuccess') as HTMLCanvasElement;
    if (succEl) {
      const ctx = succEl.getContext('2d');
      if (ctx) {
        this.hcCharts['success'] = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Onboarding', 'Education', 'Sample', 'Follow-up', 'Retention'],
            datasets: [{
              data: [92, 78, 65, 71, 84],
              backgroundColor: [
                HC_CHART_COLORS.blue,
                '#4CC0FF',
                HC_CHART_COLORS.gold,
                '#94A3B8',
                '#64748B',
              ],
              borderRadius: 6,
            }],
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: { max: 100, ticks: { callback: (v: any) => v + '%' }, grid: { color: 'rgba(0,0,0,0.04)' } },
              y: { grid: { display: false } },
            },
          },
        });
      }
    }

    // --- 8. Active/Inactive Campaigns Portfolio Donut ---
    const campDonut = document.getElementById('chartCampaignsDonut') as HTMLCanvasElement;
    if (campDonut) {
      const ctx = campDonut.getContext('2d');
      if (ctx) {
        this.hcCharts['campaigns'] = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: ['Active', 'Inactive', 'Scheduled', 'Completed'],
            datasets: [{
              data: [24, 8, 12, 18],
              backgroundColor: [HC_CHART_COLORS.blue, '#94A3B8', HC_CHART_COLORS.gold, HC_CHART_COLORS.green],
              borderWidth: 0,
              hoverOffset: 6,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '68%',
            plugins: { legend: { position: 'bottom', labels: { padding: 14, usePointStyle: true } } },
          },
        });
      }
    }

    // --- 9. Channel Polar Mix and Share Chart ---
    const mixEl = document.getElementById('chartChannelMix') as HTMLCanvasElement;
    if (mixEl) {
      const ctx = mixEl.getContext('2d');
      if (ctx) {
        this.hcCharts['channels'] = new Chart(ctx, {
          type: 'polarArea',
          data: {
            labels: ['Telecalls', 'Email', 'SMS', 'WhatsApp'],
            datasets: [{
              data: [42, 28, 18, 12],
              backgroundColor: [
                'rgba(13,167,217,0.75)',
                'rgba(13,167,217,0.55)',
                'rgba(250,213,62,0.75)',
                'rgba(16,185,129,0.7)',
              ],
              borderWidth: 0,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { r: { grid: { color: 'rgba(0,0,0,0.05)' } } },
            plugins: {
              legend: { display: true, position: 'right', labels: { usePointStyle: true, padding: 12 } },
            },
          },
        });
      }
    }

    // --- 10. Engagement Funnel Heatmap grid generation ---
    const wrap = document.getElementById('hcEngagementHeatmap');
    if (wrap) {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const rows = 6;
      const intensities = [
        [0.3, 0.5, 0.7, 0.8, 0.6, 0.4, 0.35],
        [0.4, 0.6, 0.75, 0.85, 0.7, 0.5, 0.4],
        [0.5, 0.7, 0.9, 0.95, 0.8, 0.55, 0.45],
        [0.45, 0.65, 0.8, 0.88, 0.75, 0.5, 0.4],
        [0.35, 0.55, 0.7, 0.75, 0.65, 0.45, 0.3],
        [0.25, 0.4, 0.5, 0.55, 0.45, 0.35, 0.25],
      ];
      let html = '<div class="hc-heatmap-grid">';
      days.forEach((day, di) => {
        html += `<div class="hc-heatmap-col"><div class="hc-heatmap-day-label">${day}</div>`;
        for (let r = 0; r < rows; r++) {
          const op = intensities[r][di];
          html += `<div class="hc-heatmap-cell" style="background:rgba(13,167,217,${op})" title="${day} — ${Math.round(op * 100)}%"></div>`;
        }
        html += '</div>';
      });
      html += '</div>';
      wrap.innerHTML = html;
    }

    // --- 11. KPI sparklines drawing ---
    const sparkCanvases = document.querySelectorAll('.hc-spark-canvas');
    sparkCanvases.forEach((c: any) => {
      const color = c.dataset.color || HC_CHART_COLORS.blue;
      const data = (c.dataset.points || '3,5,4,7,6,8,9,7,10,11').split(',').map(Number);
      const ctx = c.getContext('2d');
      if (ctx) {
        const w = c.width = c.offsetWidth * 2;
        const h = c.height = 64;
        const max = Math.max(...data);
        const min = Math.min(...data);
        const range = max - min || 1;
        const step = w / (data.length - 1);

        ctx.clearRect(0, 0, w, h);
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        if (color.startsWith('#')) {
          const r = parseInt(color.slice(1, 3), 16);
          const g = parseInt(color.slice(3, 5), 16);
          const b = parseInt(color.slice(5, 7), 16);
          grad.addColorStop(0, `rgba(${r},${g},${b},0.35)`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        } else {
          grad.addColorStop(0, 'rgba(13,167,217,0.35)');
          grad.addColorStop(1, 'rgba(13,167,217,0)');
        }

        ctx.beginPath();
        data.forEach((v, i) => {
          const x = i * step;
          const y = h - ((v - min) / range) * (h - 16) - 8;
          if (i === 0) ctx.moveTo(x, y);
          else {
            const px = (i - 1) * step;
            const py = h - ((data[i - 1] - min) / range) * (h - 16) - 8;
            const cpx = (px + x) / 2;
            ctx.bezierCurveTo(cpx, py, cpx, y, x, y);
          }
        });
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        data.forEach((v, i) => {
          const x = i * step;
          const y = h - ((v - min) / range) * (h - 16) - 8;
          if (i === 0) ctx.moveTo(x, y);
          else {
            const px = (i - 1) * step;
            const py = h - ((data[i - 1] - min) / range) * (h - 16) - 8;
            const cpx = (px + x) / 2;
            ctx.bezierCurveTo(cpx, py, cpx, y, x, y);
          }
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    });

    // --- 12. Counter values animations ---
    const counters = document.querySelectorAll('.hc-counter');
    counters.forEach((el: any) => {
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const duration = 1600;
      const start = performance.now();
      const update = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = eased * target;
        el.textContent = prefix + (decimals ? val.toFixed(decimals) : Math.floor(val).toLocaleString()) + suffix;
        if (p < 1) requestAnimationFrame(update);
      };
      requestAnimationFrame(update);
    });

    // --- 13. Region bars animation ---
    const regionBars = document.querySelectorAll('.hc-region-bar');
    regionBars.forEach((bar: any) => {
      const w = bar.style.width;
      bar.style.width = '0';
      requestAnimationFrame(() => {
        setTimeout(() => { bar.style.width = w; }, 100);
      });
    });
  }
}
