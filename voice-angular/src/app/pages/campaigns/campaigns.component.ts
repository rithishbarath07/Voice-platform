import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, OnDestroy, NgZone, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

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
  hcpCount?: number;
}

interface Toast {
  id: number;
  type: 'success' | 'warning' | 'info' | 'error';
  title: string;
  body: string;
  out?: boolean;
}

const DEFAULT_CAMPAIGNS: Campaign[] = [
  { id: 1, name: 'Spring Outreach 2025', type: 'Outbound', status: 'active', progress: 72, calls: 8420, rate: '71%', contacts: 11700, startDate: 'May 15', color: '#18A9E5' },
  { id: 2, name: 'Product Demo Invite', type: 'Voice Blast', status: 'active', progress: 45, calls: 3200, rate: '68%', contacts: 7100, startDate: 'May 18', color: '#F4C542' },
  { id: 3, name: 'Q2 Survey Campaign', type: 'Outbound', status: 'scheduled', progress: 0, calls: 0, rate: '-', contacts: 4500, startDate: 'May 28', color: '#8b5cf6' },
  { id: 4, name: 'Customer Winback', type: 'Outbound', status: 'completed', progress: 100, calls: 6840, rate: '74%', contacts: 6840, startDate: 'Apr 20', color: '#10b981' },
  { id: 5, name: 'Event Reminder Blast', type: 'Voice Blast', status: 'completed', progress: 100, calls: 2200, rate: '88%', contacts: 2200, startDate: 'May 1', color: '#10b981' },
  { id: 6, name: 'Re-engagement Drive', type: 'Outbound', status: 'paused', progress: 33, calls: 1540, rate: '61%', contacts: 4700, startDate: 'May 10', color: '#f87171' },
  { id: 7, name: 'Upsell Campaign', type: 'Inbound', status: 'active', progress: 58, calls: 4100, rate: '79%', contacts: 7060, startDate: 'May 12', color: '#18A9E5' },
  { id: 8, name: 'Feedback Collection', type: 'Outbound', status: 'scheduled', progress: 0, calls: 0, rate: '-', contacts: 3800, startDate: 'Jun 2', color: '#8b5cf6' },
];

const DEFAULT_JOURNEYS: Record<number, any[]> = {
  1: [
    { id: 's1', type: 'channel', channel: 'email', template: 'HCP Introduction Email', duration: '0', condition: '', reminder: '', desc: 'Welcome HCPs to Spring program' },
    { id: 's2', type: 'channel', channel: 'sms', template: 'Webinar Reminder SMS', duration: '3', condition: '', reminder: '', desc: 'Follow-up after email' },
    { id: 's3', type: 'conditional', channel: 'whatsapp', template: 'WhatsApp Sample Flow', duration: '7', condition: 'If email not opened', reminder: '', desc: 'Re-engage non-openers' },
    { id: 's4', type: 'reminder', channel: 'telecall', template: 'Telecall Outreach Script', duration: '14', condition: '', reminder: 'Gentle follow-up', desc: 'Rep outreach for high-value HCPs' },
  ],
  7: [
    { id: 's1', type: 'channel', channel: 'telecall', template: 'Telecall Outreach Script', duration: '0', condition: '', reminder: '', desc: 'Inbound qualification call' },
    { id: 's2', type: 'channel', channel: 'email', template: 'Sample Request Follow-up', duration: '1', condition: '', reminder: '', desc: 'Post-call materials' },
    { id: 's3', type: 'reminder', channel: 'sms', template: 'Webinar Reminder SMS', duration: '5', condition: '', reminder: 'Final reminder', desc: 'Close the loop' },
  ],
};

@Component({
  selector: 'app-campaigns',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './campaigns.component.html',
  styleUrls: ['./campaigns.component.css'],
})
export class CampaignsComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly ngZone = inject(NgZone);

  // Data Keys
  private readonly CAMPAIGNS_KEY = 'voice_campaigns_data';
  private readonly JOURNEYS_KEY = 'voice_campaign_journeys';

  campaigns: Campaign[] = [];
  toasts: Toast[] = [];
  private toastIdCounter = 0;

  // Sidebar / static content
  readonly activities = [
    { icon: '✅', text: '<b>Spring Outreach</b> reached 72% completion', time: '2m ago' },
    { icon: '📧', text: 'Email journey sent to <b>142 HCPs</b>', time: '18m ago' },
    { icon: '📞', text: '<b>Upsell Campaign</b> connected 410 calls today', time: '34m ago' },
    { icon: '⏸', text: '<b>Customer Winback</b> marked completed', time: '1h ago' },
    { icon: '🛤️', text: 'New journey draft saved for Q2 Survey', time: '2h ago' },
  ];

  readonly aiSuggestions = [
    { tag: 'Opportunity', color: 'blue', text: 'Shift 15% capacity to Upsell — 79% connect rate vs 71% average.' },
    { tag: 'Alert', color: 'gold', text: 'Q2 Survey launches in 7 days — preload 4,500 HCP segment.' },
    { tag: 'Insight', color: 'green', text: 'WhatsApp reminders show 18% higher open rates this week.' },
  ];

  readonly channelMeta: Record<string, { icon: string; label: string; color: string; bg: string }> = {
    email: { icon: '✉', label: 'Email', color: '#18A9E5', bg: 'rgba(24,169,229,0.12)' },
    sms: { icon: '💬', label: 'SMS', color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)' },
    whatsapp: { icon: '📱', label: 'WhatsApp', color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
    telecall: { icon: '📞', label: 'Telecall', color: '#F4C542', bg: 'rgba(244,197,66,0.15)' },
  };

  readonly channelsList = [
    { key: 'email', pct: 32, trend: '+4%' },
    { key: 'sms', pct: 24, trend: '+2%' },
    { key: 'whatsapp', pct: 28, trend: '+8%' },
    { key: 'telecall', pct: 16, trend: '-1%' }
  ];

  // Table State
  currentFilter = 'all';
  currentPage = 1;
  pageSize = 10;
  searchQuery = '';
  sortKey = 'name';
  sortDir: 'asc' | 'desc' = 'asc';
  selectedRows = new Set<number>();

  // Advanced Filters
  isFilterDrawerOpen = false;
  advancedFilters = {
    type: '',
    minHcp: null as number | null,
    dateFrom: '',
    dateTo: '',
  };

  // Modals & Overlays Controllers
  isCampaignViewOpen = false;
  viewCampaignId: number | null = null;
  viewingCampaign: Campaign | null = null;
  viewJourneySteps: any[] = [];

  isJourneyBuilderOpen = false;
  journeyState = {
    campaignId: null as number | null,
    steps: [] as any[],
    selectedStepId: null as string | null,
    stepCounter: 0,
  };

  isNewCampaignModalOpen = false;
  currentWizardStep = 1;
  wizardData = {
    name: '',
    type: 'Outbound',
    callerId: '',
    timeZone: 'IST (UTC+5:30)',
    scriptTemplate: '',
    scriptContent: '',
    startDate: '',
    endDate: '',
    timeFrom: '09:00',
    timeTo: '18:00',
    cpm: 30,
    retryEnabled: false,
  };

  // Chart References
  private campCharts: Record<string, any> = {};

  // Init
  ngOnInit(): void {
    this.loadCampaigns();
  }

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.initCampCharts();
    });
  }

  ngOnDestroy(): void {
    Object.values(this.campCharts).forEach((chart) => chart && chart.destroy());
  }

  // --- LOCAL STORAGE HELPERS ---
  private loadCampaigns(): void {
    try {
      const data = localStorage.getItem(this.CAMPAIGNS_KEY);
      if (data) {
        this.campaigns = JSON.parse(data);
      } else {
        this.campaigns = [...DEFAULT_CAMPAIGNS];
        this.saveCampaigns();
      }
    } catch {
      this.campaigns = [...DEFAULT_CAMPAIGNS];
    }
  }

  private saveCampaigns(): void {
    try {
      localStorage.setItem(this.CAMPAIGNS_KEY, JSON.stringify(this.campaigns));
    } catch { /* ignore */ }
  }

  private loadCampaignJourneys(): Record<number, any[]> {
    try {
      const raw = localStorage.getItem(this.JOURNEYS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  private saveCampaignJourneys(store: Record<number, any[]>): void {
    try {
      localStorage.setItem(this.JOURNEYS_KEY, JSON.stringify(store));
    } catch { /* ignore */ }
  }

  getCampaignJourney(campaignId: number): any[] | null {
    const store = this.loadCampaignJourneys();
    if (store[campaignId]?.length) return store[campaignId];
    return DEFAULT_JOURNEYS[campaignId] || null;
  }

  setCampaignJourney(campaignId: number, steps: any[]): void {
    const store = this.loadCampaignJourneys();
    store[campaignId] = steps.map((s) => ({ ...s }));
    this.saveCampaignJourneys(store);
  }

  hasCampaignJourney(campaignId: number): boolean {
    const j = this.getCampaignJourney(campaignId);
    return !!(j && j.length > 0);
  }

  // --- STATS COMPUTED GETTERS ---
  getHcpCount(c: Campaign | null): number {
    if (!c) return 0;
    return c.hcpCount || Math.round(c.contacts * 0.78);
  }

  get activeCampaignsCount(): number {
    return this.campaigns.filter((c) => c.status === 'active').length;
  }

  get totalContactsCount(): string {
    const hcp = this.campaigns.reduce((s, c) => s + this.getHcpCount(c), 0);
    return `${(hcp / 1000).toFixed(1)}K`;
  }

  get avgEngagementRate(): string {
    const rates = this.campaigns.filter((c) => c.rate !== '-');
    if (!rates.length) return '0%';
    const avg = rates.reduce((s, c) => s + parseFloat(c.rate), 0) / rates.length;
    return `${avg.toFixed(1)}%`;
  }

  get callsThisMonthCount(): string {
    const calls = this.campaigns.reduce((s, c) => s + c.calls, 0);
    return `${(calls / 1000).toFixed(1)}K`;
  }

  get featuredCampaign(): Campaign | null {
    if (!this.campaigns.length) return null;
    return [...this.campaigns].sort((a, b) => b.progress - a.progress)[0];
  }

  get configuredJourneysCount(): number {
    return this.campaigns.filter((c) => this.hasCampaignJourney(c.id)).length;
  }

  get averageCallsPerDay(): number {
    const total = this.campaigns.reduce((s, c) => s + c.calls, 0);
    return Math.round(total / 30);
  }

  get journeyHealthScore(): number {
    if (!this.campaigns.length) return 0;
    return Math.round((this.configuredJourneysCount / this.campaigns.length) * 100);
  }

  get activeOutreachPercent(): number {
    if (!this.campaigns.length) return 0;
    const active = this.campaigns.filter((c) => c.status === 'active').length;
    return Math.round((active / this.campaigns.length) * 100);
  }

  get topPerformingCampaigns(): Campaign[] {
    return [...this.campaigns]
      .filter((c) => c.rate !== '-')
      .sort((a, b) => parseFloat(b.rate) - parseFloat(a.rate))
      .slice(0, 4);
  }

  // --- DATA FILTERING & SORTING ---
  get filteredCampaignsList(): Campaign[] {
    let list = [...this.campaigns];

    // Tab Filter
    if (this.currentFilter !== 'all') {
      list = list.filter((c) => c.status === this.currentFilter);
    }

    // Search Query
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.type.toLowerCase().includes(q) ||
          String(this.getHcpCount(c)).includes(q)
      );
    }

    // Advanced Filters
    if (this.advancedFilters.type) {
      list = list.filter((c) => c.type === this.advancedFilters.type);
    }
    if (this.advancedFilters.minHcp !== null && this.advancedFilters.minHcp > 0) {
      list = list.filter((c) => this.getHcpCount(c) >= (this.advancedFilters.minHcp ?? 0));
    }

    // Sorting
    list.sort((a, b) => {
      let va: any, vb: any;
      if (this.sortKey === 'hcp') {
        va = this.getHcpCount(a);
        vb = this.getHcpCount(b);
      } else if (this.sortKey === 'date') {
        va = new Date(a.startDate + ' 2026').getTime();
        vb = new Date(b.startDate + ' 2026').getTime();
      } else {
        va = a.name.toLowerCase();
        vb = b.name.toLowerCase();
      }

      if (va < vb) return this.sortDir === 'asc' ? -1 : 1;
      if (va > vb) return this.sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }

  get pagedCampaigns(): Campaign[] {
    const list = this.filteredCampaignsList;
    const start = (this.currentPage - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  }

  get totalFilteredPages(): number {
    return Math.max(1, Math.ceil(this.filteredCampaignsList.length / this.pageSize));
  }

  get paginationStart(): number {
    if (this.filteredCampaignsList.length === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get paginationEnd(): number {
    return Math.min(this.paginationStart + this.pageSize - 1, this.filteredCampaignsList.length);
  }

  get pageNumbers(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalFilteredPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  // Action methods
  setFilter(filterValue: string): void {
    this.currentFilter = filterValue;
    this.currentPage = 1;
  }

  toggleSort(key: string): void {
    if (this.sortKey === key) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortDir = 'asc';
    }
    this.currentPage = 1;
  }

  onSearch(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.searchQuery = val;
    this.currentPage = 1;
  }

  goToPage(p: number): void {
    this.currentPage = p;
  }

  previousPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.totalFilteredPages) this.currentPage++;
  }

  changePageSize(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.pageSize = parseInt(val, 10);
    this.currentPage = 1;
  }

  // --- SELECTION STATE ---
  isAllSelected(): boolean {
    const paged = this.pagedCampaigns;
    if (!paged.length) return false;
    return paged.every((c) => this.selectedRows.has(c.id));
  }

  toggleSelectAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const paged = this.pagedCampaigns;
    if (checked) {
      paged.forEach((c) => this.selectedRows.add(c.id));
    } else {
      paged.forEach((c) => this.selectedRows.delete(c.id));
    }
  }

  isRowSelected(id: number): boolean {
    return this.selectedRows.has(id);
  }

  toggleRowSelect(event: Event, id: number): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.selectedRows.add(id);
    } else {
      this.selectedRows.delete(id);
    }
  }

  // --- ACTIONS ---
  viewCampaign(id: number): void {
    const c = this.campaigns.find((x) => x.id === id);
    if (!c) return;
    this.viewCampaignId = id;
    this.viewingCampaign = c;
    this.viewJourneySteps = this.getCampaignJourney(id) || [];
    this.isCampaignViewOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeCampaignView(): void {
    this.isCampaignViewOpen = false;
    this.viewCampaignId = null;
    this.viewingCampaign = null;
    this.viewJourneySteps = [];
    document.body.style.overflow = '';
  }

  stopCampaign(id: number): void {
    const c = this.campaigns.find((x) => x.id === id);
    if (!c) return;
    if (confirm(`Stop campaign "${c.name}"?`)) {
      c.status = 'paused';
      this.saveCampaigns();
      this.showToast('warning', 'Campaign stopped', `"${c.name}" is now inactive.`);
    }
  }

  deleteCampaign(id: number): void {
    const c = this.campaigns.find((x) => x.id === id);
    if (!c) return;
    if (confirm(`Delete "${c.name}"? This cannot be undone.`)) {
      this.campaigns = this.campaigns.filter((x) => x.id !== id);
      this.saveCampaigns();
      // Delete associated journey
      const store = this.loadCampaignJourneys();
      delete store[id];
      this.saveCampaignJourneys(store);
      this.showToast('info', 'Deleted', `"${c.name}" removed.`);
    }
  }

  exportCampaigns(): void {
    this.showToast('success', 'Export started', 'Campaign report will download shortly.');
  }

  // --- ADVANCED FILTERS DRAWER ---
  openFilterDrawer(): void {
    this.isFilterDrawerOpen = true;
  }

  closeFilterDrawer(): void {
    this.isFilterDrawerOpen = false;
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.closeFilterDrawer();
    this.showToast('info', 'Filters applied', 'Campaign list updated.');
  }

  resetFilters(): void {
    this.advancedFilters = {
      type: '',
      minHcp: null,
      dateFrom: '',
      dateTo: '',
    };
    this.currentPage = 1;
    this.closeFilterDrawer();
    this.showToast('info', 'Filters reset', 'Filters cleared.');
  }

  // --- JOURNEY BUILDER ---
  createJourney(campaignId: number): void {
    this.openJourneyBuilder(campaignId);
  }

  openJourneyBuilder(campaignId?: number): void {
    this.isJourneyBuilderOpen = true;
    document.body.style.overflow = 'hidden';

    const c = campaignId ? this.campaigns.find((x) => x.id === campaignId) : null;
    this.journeyState.campaignId = campaignId || null;

    const existing = campaignId ? this.getCampaignJourney(campaignId) : null;
    this.journeyState.steps = existing
      ? existing.map((s, i) => ({ ...s, id: s.id || `step_${i + 1}` }))
      : [];
    this.journeyState.selectedStepId = null;
    this.journeyState.stepCounter = this.journeyState.steps.length;
  }

  closeJourneyBuilder(): void {
    this.isJourneyBuilderOpen = false;
    document.body.style.overflow = '';
  }

  addJourneyStep(type: string, channel: string): void {
    this.journeyState.stepCounter += 1;
    const step = {
      id: 'step_' + this.journeyState.stepCounter,
      type,
      channel: channel || 'email',
      template: '',
      duration: '1',
      condition: '',
      reminder: '',
      desc: '',
    };
    this.journeyState.steps.push(step);
    this.selectJourneyStep(step.id);
  }

  addJourneyChannel(): void {
    this.addJourneyStep('channel', 'email');
  }

  addConditionalChannel(): void {
    this.addJourneyStep('conditional', 'sms');
  }

  addReminderChannel(): void {
    this.addJourneyStep('reminder', 'whatsapp');
  }

  selectJourneyStep(id: string): void {
    this.journeyState.selectedStepId = id;
  }

  get selectedStep() {
    return this.journeyState.steps.find((s) => s.id === this.journeyState.selectedStepId) || null;
  }

  selectJourneyChannel(channel: string): void {
    const step = this.selectedStep;
    if (step) {
      step.channel = channel;
    }
  }

  removeSelectedJourneyStep(): void {
    if (!this.journeyState.selectedStepId) return;
    this.journeyState.steps = this.journeyState.steps.filter((s) => s.id !== this.journeyState.selectedStepId);
    this.journeyState.selectedStepId = null;
  }

  saveJourneyDraft(): void {
    if (!this.journeyState.steps.length) {
      this.showToast('warning', 'Add channels', 'Add at least one channel to save.');
      return;
    }
    if (!this.journeyState.campaignId) {
      this.showToast('warning', 'Select campaign', 'Open journey from a campaign row to link it.');
      return;
    }
    this.setCampaignJourney(this.journeyState.campaignId, this.journeyState.steps);
    this.showToast('success', 'Draft saved', 'Journey workflow saved for this campaign.');
  }

  submitJourney(): void {
    if (!this.journeyState.steps.length) {
      this.showToast('warning', 'Add channels', 'Add at least one channel to submit.');
      return;
    }
    if (this.journeyState.campaignId) {
      this.setCampaignJourney(this.journeyState.campaignId, this.journeyState.steps);
    }
    this.closeJourneyBuilder();
    this.showToast('success', 'Journey submitted', `${this.journeyState.steps.length} step(s) scheduled successfully.`);
  }

  durationLabel(days: string): string {
    if (days === '0') return 'Immediately';
    if (days === '1') return 'After 1 day';
    if (days === '3') return 'After 3 days';
    if (days === '7') return 'After 7 days';
    if (days === '14') return 'After 14 days';
    return `After ${days} days`;
  }

  // --- NEW CAMPAIGN CREATOR WIZARD ---
  showNewCampaignModal(): void {
    this.isNewCampaignModalOpen = true;
    this.currentWizardStep = 1;
    this.wizardData = {
      name: '',
      type: 'Outbound',
      callerId: '',
      timeZone: 'IST (UTC+5:30)',
      scriptTemplate: '',
      scriptContent: '',
      startDate: '',
      endDate: '',
      timeFrom: '09:00',
      timeTo: '18:00',
      cpm: 30,
      retryEnabled: false,
    };
    document.body.style.overflow = 'hidden';
  }

  hideNewCampaignModal(): void {
    this.isNewCampaignModalOpen = false;
    document.body.style.overflow = '';
  }

  selectWizardType(type: string): void {
    this.wizardData.type = type;
  }

  onScriptTemplateChange(): void {
    const template = this.wizardData.scriptTemplate;
    if (template === 'Sales Introduction') {
      this.wizardData.scriptContent = "Hello, this is {agent_name} from VOICE. I'm calling to introduce our new medical outreach device designed to improve clinic efficiency. Use {contact_name} and {company} as dynamic variables.";
    } else if (template === 'Follow-up Call') {
      this.wizardData.scriptContent = "Hello Dr. {contact_name}, this is {agent_name} from VOICE. I am following up on the sample request materials we sent to {company} last week. I wanted to verify if you had any questions...";
    } else if (template === 'Survey Script') {
      this.wizardData.scriptContent = "Good day! This is {agent_name} conducting a brief 2-minute clinical satisfaction survey on behalf of {company}. Could you tell us your main challenges with the current treatment protocol?";
    } else if (template === 'Appointment Reminder') {
      this.wizardData.scriptContent = "Hello, this is {agent_name} reminding you that {company} has scheduled a webinar session for tomorrow. The callback verification number is {callback_number}. We look forward to your attendance.";
    } else {
      this.wizardData.scriptContent = '';
    }
  }

  modalBack(): void {
    if (this.currentWizardStep > 1) {
      this.currentWizardStep--;
    }
  }

  modalNext(): void {
    if (this.currentWizardStep === 1) {
      if (!this.wizardData.name.trim()) {
        this.showToast('error', 'Required Field', 'Please enter a campaign name.');
        return;
      }
      this.currentWizardStep = 2;
    } else if (this.currentWizardStep === 2) {
      this.currentWizardStep = 3;
    } else if (this.currentWizardStep === 3) {
      this.currentWizardStep = 4;
    } else if (this.currentWizardStep === 4) {
      this.launchCampaign();
    }
  }

  launchCampaign(): void {
    // Generate a new Campaign ID
    const nextId = this.campaigns.length ? Math.max(...this.campaigns.map((c) => c.id)) + 1 : 1;
    const colors = ['#18A9E5', '#F4C542', '#8b5cf6', '#10b981', '#f87171'];
    const randomColor = colors[nextId % colors.length];

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let startDateStr = 'Jun 15';
    if (this.wizardData.startDate) {
      const d = new Date(this.wizardData.startDate);
      startDateStr = `${months[d.getMonth()]} ${d.getDate()}`;
    }

    const newCamp: Campaign = {
      id: nextId,
      name: this.wizardData.name,
      type: this.wizardData.type,
      status: 'active',
      progress: 0,
      calls: 0,
      rate: '-',
      contacts: 5284,
      startDate: startDateStr,
      color: randomColor,
    };

    this.campaigns.push(newCamp);
    this.saveCampaigns();
    this.hideNewCampaignModal();
    this.showToast('success', 'Campaign Launched! 🚀', 'Your campaign is now active and running.');
  }

  // --- CHART RENDERING ---
  private initCampCharts(): void {
    if (typeof Chart === 'undefined') return;

    // Line Chart
    const perfEl = document.getElementById('campPerfChart') as HTMLCanvasElement;
    if (perfEl) {
      const ctx = perfEl.getContext('2d');
      if (ctx) {
        const lineGrad = ctx.createLinearGradient(0, 0, 0, 140);
        lineGrad.addColorStop(0, 'rgba(24,169,229,0.15)');
        lineGrad.addColorStop(1, 'rgba(24,169,229,0)');

        this.campCharts['perf'] = new Chart(ctx, {
          type: 'line',
          data: {
            labels: ['W1', 'W2', 'W3', 'W4'],
            datasets: [
              {
                label: 'Engagement %',
                data: [68, 71, 74, 72],
                borderColor: '#18A9E5',
                backgroundColor: lineGrad,
                fill: true,
                tension: 0.4,
                borderWidth: 2,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#18A9E5',
                pointBorderWidth: 1.5,
                pointRadius: 3.5,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: {
                beginAtZero: true,
                max: 100,
                grid: { color: 'rgba(24,169,229,0.06)' },
                ticks: { color: '#94A3B8', font: { size: 10 } },
              },
              x: {
                grid: { display: false },
                ticks: { color: '#94A3B8', font: { size: 10 } },
              },
            },
          },
        });
      }
    }

    // Doughnut Chart
    const chEl = document.getElementById('campChannelChart') as HTMLCanvasElement;
    if (chEl) {
      const ctx = chEl.getContext('2d');
      if (ctx) {
        this.campCharts['channel'] = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: ['Email', 'SMS', 'WhatsApp', 'Calls'],
            datasets: [
              {
                data: [32, 24, 28, 16],
                backgroundColor: ['#18A9E5', '#8b5cf6', '#10b981', '#F4C542'],
                borderWidth: 0,
                hoverOffset: 6,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
              legend: {
                display: true,
                position: 'bottom',
                labels: { boxWidth: 8, padding: 10, usePointStyle: true, font: { size: 11, family: "'Inter', sans-serif" } },
              },
            },
          },
        });
      }
    }
  }

  // --- TOAST NOTIFICATIONS ---
  showToast(type: 'success' | 'warning' | 'info' | 'error', title: string, body: string): void {
    const id = ++this.toastIdCounter;
    const newToast: Toast = { id, type, title, body };
    this.toasts.push(newToast);

    // After 4s start fading out
    setTimeout(() => {
      const t = this.toasts.find((x) => x.id === id);
      if (t) {
        t.out = true;
      }
    }, 4000);

    // After 4.3s remove completely
    setTimeout(() => {
      this.toasts = this.toasts.filter((x) => x.id !== id);
    }, 4300);
  }

  dismissToast(id: number): void {
    this.toasts = this.toasts.filter((x) => x.id !== id);
  }

  // Helpers
  adjustBrightness(color: string, percent: number): string {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, Math.max(0, (num >> 16) + amt));
    const G = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amt));
    const B = Math.min(255, Math.max(0, (num & 0xff) + amt));
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
  }
}
