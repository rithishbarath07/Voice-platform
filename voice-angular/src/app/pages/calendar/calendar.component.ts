import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Toast {
  id: number;
  type: 'success' | 'warning' | 'info' | 'error';
  title: string;
  body: string;
  out?: boolean;
}

interface CalDayCell {
  dayNum: number;
  dateStr: string;
  otherMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  events: any[];
}

interface CalWeekDayHeader {
  name: string;
  dayNum: number;
  dateStr: string;
  isToday: boolean;
  isSelected: boolean;
}

interface CalWeekEventBlock {
  event: any;
  colIndex: number;
  style: any;
}

interface CalDayEventBlock {
  event: any;
  style: any;
}

interface CalAgendaGroup {
  dateStr: string;
  dateLabel: string;
  events: any[];
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css'],
})
export class CalendarComponent implements OnInit {
  private readonly CAL_STORAGE_KEY = 'voice_calendar_events';
  private readonly CAL_HOUR_START = 7;
  private readonly CAL_HOUR_END = 20;
  private readonly CAL_WEEK_SLOT_H = 40;
  private readonly CAL_DAY_SLOT_H = 48;
  readonly CAL_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  readonly CAL_TYPES: Record<string, { label: string; color: string; tint: string; text: string }> = {
    campaign: { label: 'Campaign', color: '#18A9E5', tint: 'rgba(24, 169, 229, 0.14)', text: '#0E8BC4' },
    journey: { label: 'Journey', color: '#8b5cf6', tint: 'rgba(139, 92, 246, 0.14)', text: '#6d28d9' },
    telecall: { label: 'Telecall', color: '#10b981', tint: 'rgba(16, 185, 129, 0.14)', text: '#059669' },
    meeting: { label: 'Meeting', color: '#F4C542', tint: 'rgba(244, 197, 66, 0.22)', text: '#B8860B' },
    email: { label: 'Email', color: '#4CC0FF', tint: 'rgba(76, 192, 255, 0.16)', text: '#0284c7' },
    other: { label: 'Other', color: '#64748B', tint: 'rgba(100, 116, 139, 0.12)', text: '#475569' },
  };

  readonly swatches = [
    { color: '#18A9E5', name: 'Blue' },
    { color: '#8b5cf6', name: 'Purple' },
    { color: '#10b981', name: 'Green' },
    { color: '#F4C542', name: 'Gold' },
    { color: '#4CC0FF', name: 'Light blue' },
    { color: '#64748B', name: 'Gray' }
  ];

  // Calendar State
  viewDate: Date = new Date();
  selectedDate: Date = new Date();
  view: 'month' | 'week' | 'day' | 'agenda' = 'month';
  filter: string = 'all';
  editingId: string | null = null;
  events: any[] = [];

  // Render Data
  monthGridCells: CalDayCell[] = [];
  weekDaysHeader: CalWeekDayHeader[] = [];
  weekHours: { hour: number; label: string }[] = [];
  weekEventBlocks: CalWeekEventBlock[] = [];
  dayHours: { hour: number; label: string }[] = [];
  dayEventBlocks: CalDayEventBlock[] = [];
  agendaGroups: CalAgendaGroup[] = [];
  upcomingEvents: any[] = [];
  sidebarEvents: any[] = [];

  // Modal State
  isModalOpen: boolean = false;
  modalTitle: string = 'Add Event';
  modalSubtitle: string = 'Schedule any campaign, journey, or activity';
  eventTitle: string = '';
  eventDate: string = '';
  eventStart: string = '09:00';
  eventEnd: string = '10:00';
  eventDesc: string = '';
  eventType: string = 'campaign';
  eventColor: string = '#18A9E5';

  // Stats
  meetingsMonthCount: number = 0;
  campaignsCount: number = 0;
  focusScore: number = 85;
  todayCount: number = 0;
  thisWeekCount: number = 0;
  monthCount: number = 0;

  // Toasts
  toasts: Toast[] = [];
  private toastIdCounter: number = 0;

  ngOnInit(): void {
    this.calLoadEvents();
    this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth(), 1);
    this.selectedDate = new Date();
    this.calRender();
  }

  // --- DATE MATH & UTILITIES ---
  calFormatDate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  calParseDate(str: string): Date {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  calSameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate();
  }

  isToday(date: Date): boolean {
    return this.calSameDay(date, new Date());
  }

  calMondayIndex(jsDay: number): number {
    return (jsDay + 6) % 7;
  }

  calStartOfWeek(date: Date): Date {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() - this.calMondayIndex(d.getDay()));
    return d;
  }

  calGenerateId(): string {
    return 'evt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
  }

  calTimeToMinutes(t: string): number {
    if (!t) return this.CAL_HOUR_START * 60;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + (m || 0);
  }

  // --- STORAGE & LOAD ---
  private calLoadEvents(): void {
    try {
      const raw = localStorage.getItem(this.CAL_STORAGE_KEY);
      if (raw) {
        this.events = JSON.parse(raw);
        return;
      }
    } catch (e) { /* ignore */ }
    this.events = this.calGetDefaultEvents();
    this.calSaveEvents();
  }

  private calSaveEvents(): void {
    try {
      localStorage.setItem(this.CAL_STORAGE_KEY, JSON.stringify(this.events));
    } catch (e) { /* ignore */ }
  }

  private calGetDefaultEvents(): any[] {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    const pad = (n: number) => String(n).padStart(2, '0');
    const today = `${y}-${pad(m + 1)}-${pad(d)}`;

    return [
      { id: this.calGenerateId(), title: 'Q3 Planning Review', date: today, startTime: '09:00', endTime: '10:30', type: 'meeting', description: 'Video sync with leadership', color: '#F4C542', status: 'active' },
      { id: this.calGenerateId(), title: 'Spring Outreach 2025', date: today, startTime: '09:00', endTime: '11:00', type: 'campaign', description: 'Outbound voice campaign — 11,700 contacts', color: '#18A9E5', status: 'active' },
      { id: this.calGenerateId(), title: 'Campaign Launch Brief', date: today, startTime: '11:30', endTime: '12:00', type: 'campaign', description: 'Product demo voice blast', color: '#18A9E5', status: 'scheduled' },
      { id: this.calGenerateId(), title: 'HCP Follow-up Calls', date: today, startTime: '14:00', endTime: '16:00', type: 'telecall', description: 'Cardiology segment — Mumbai', color: '#10b981', status: 'scheduled' },
      { id: this.calGenerateId(), title: 'Journey Review', date: `${y}-${pad(m + 1)}-${pad(Math.min(d + 2, 28))}`, startTime: '15:00', endTime: '16:00', type: 'journey', description: 'Onboarding funnel review', color: '#8b5cf6', status: 'scheduled' },
      { id: this.calGenerateId(), title: 'Q2 Survey Campaign', date: `${y}-${pad(m + 1)}-${pad(Math.min(d + 5, 28))}`, startTime: '10:00', endTime: '12:00', type: 'campaign', description: '4,500 contacts · Outbound', color: '#8b5cf6', status: 'scheduled' },
    ];
  }

  // --- STATE MUTATION & NAVIGATION ---
  calNavPrev(): void {
    if (this.view === 'month') {
      this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() - 1, 1);
    } else if (this.view === 'week') {
      const d = new Date(this.viewDate);
      d.setDate(d.getDate() - 7);
      this.viewDate = d;
    } else if (this.view === 'day') {
      const d = new Date(this.selectedDate);
      d.setDate(d.getDate() - 1);
      this.selectedDate = d;
      this.viewDate = d;
    } else {
      this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() - 1, 1);
    }
    this.calRender();
  }

  calNavNext(): void {
    if (this.view === 'month') {
      this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() + 1, 1);
    } else if (this.view === 'week') {
      const d = new Date(this.viewDate);
      d.setDate(d.getDate() + 7);
      this.viewDate = d;
    } else if (this.view === 'day') {
      const d = new Date(this.selectedDate);
      d.setDate(d.getDate() + 1);
      this.selectedDate = d;
      this.viewDate = d;
    } else {
      this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() + 1, 1);
    }
    this.calRender();
  }

  calGoToday(): void {
    const now = new Date();
    this.selectedDate = now;
    if (this.view === 'month') {
      this.viewDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      this.viewDate = new Date(now);
    }
    this.calRender();
  }

  calSetView(viewName: 'month' | 'week' | 'day' | 'agenda'): void {
    this.view = viewName;
    if (viewName === 'day') {
      this.viewDate = new Date(this.selectedDate);
    }
    this.calRender();
  }

  calSetFilter(filterVal: string): void {
    this.filter = filterVal;
    this.calRender();
  }

  calSelectDate(dateStr: string): void {
    this.selectedDate = this.calParseDate(dateStr);
    if (this.view === 'month') {
      if (this.selectedDate.getMonth() !== this.viewDate.getMonth() || this.selectedDate.getFullYear() !== this.viewDate.getFullYear()) {
        this.viewDate = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth(), 1);
      }
    } else if (this.view === 'week') {
      this.viewDate = new Date(this.selectedDate);
    } else if (this.view === 'day') {
      this.viewDate = new Date(this.selectedDate);
    }
    this.calRender();
  }

  // --- EVENT FILTERING ---
  private calFilteredEvents(list: any[]): any[] {
    return list.filter(e => this.filter === 'all' || e.type === this.filter);
  }

  calGetEventsForDate(dateStr: string): any[] {
    return this.calFilteredEvents(this.events)
      .filter(e => e.date === dateStr)
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  }

  calGetEventsInMonth(year: number, month: number): any[] {
    return this.calFilteredEvents(this.events).filter(e => {
      const d = this.calParseDate(e.date);
      return d.getFullYear() === year && d.getMonth() === month;
    });
  }

  calGetEventsInRange(startStr: string, endStr: string): any[] {
    return this.calFilteredEvents(this.events).filter(e => e.date >= startStr && e.date <= endStr);
  }

  // --- RENDERING PIPELINE ---
  calRender(): void {
    this.calUpdateStats();
    this.calRenderSidebar();

    if (this.view === 'month') {
      this.calRenderMonth();
    } else if (this.view === 'week') {
      this.calRenderWeek();
    } else if (this.view === 'day') {
      this.calRenderDay();
    } else if (this.view === 'agenda') {
      this.calRenderAgenda();
    }
  }

  private calUpdateStats(): void {
    const now = new Date();
    const weekStart = this.calStartOfWeek(now);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    const weekStartStr = this.calFormatDate(weekStart);
    const weekEndStr = this.calFormatDate(weekEnd);

    const weekEvents = this.calGetEventsInRange(weekStartStr, weekEndStr);
    const monthEvents = this.calGetEventsInMonth(now.getFullYear(), now.getMonth());
    const meetingsMonth = monthEvents.filter(e => e.type === 'meeting' || e.type === 'telecall').length;
    const campaigns = this.events.filter(e => e.type === 'campaign').length;
    const todayCount = this.calGetEventsForDate(this.calFormatDate(now)).length;

    const busyDays = new Set(monthEvents.map(e => e.date)).size;
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const focus = Math.min(98, Math.max(62, Math.round(70 + (busyDays / daysInMonth) * 28)));

    this.meetingsMonthCount = meetingsMonth;
    this.campaignsCount = campaigns;
    this.focusScore = focus;
    this.todayCount = todayCount;
    this.thisWeekCount = weekEvents.length;
    this.monthCount = monthEvents.length;
  }

  private calRenderMonth(): void {
    const year = this.viewDate.getFullYear();
    const month = this.viewDate.getMonth();
    const firstMondayOffset = this.calMondayIndex(new Date(year, month, 1).getDay());
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const today = new Date();

    const cells: CalDayCell[] = [];

    // Prev Month Trailing
    for (let i = 0; i < firstMondayOffset; i++) {
      const dayNum = prevMonthDays - firstMondayOffset + i + 1;
      const prevM = month === 0 ? 11 : month - 1;
      const prevY = month === 0 ? year - 1 : year;
      const dateStr = `${prevY}-${String(prevM + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      cells.push({
        dayNum,
        dateStr,
        otherMonth: true,
        isToday: this.calSameDay(this.calParseDate(dateStr), today),
        isSelected: this.calSameDay(this.calParseDate(dateStr), this.selectedDate),
        events: this.calGetEventsForDate(dateStr)
      });
    }

    // Current Month
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({
        dayNum: d,
        dateStr,
        otherMonth: false,
        isToday: this.calSameDay(this.calParseDate(dateStr), today),
        isSelected: this.calSameDay(this.calParseDate(dateStr), this.selectedDate),
        events: this.calGetEventsForDate(dateStr)
      });
    }

    // Next Month Leading
    const totalCells = firstMondayOffset + daysInMonth;
    const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 1; i <= remaining; i++) {
      const nextM = month === 11 ? 0 : month + 1;
      const nextY = month === 11 ? year + 1 : year;
      const dateStr = `${nextY}-${String(nextM + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      cells.push({
        dayNum: i,
        dateStr,
        otherMonth: true,
        isToday: this.calSameDay(this.calParseDate(dateStr), today),
        isSelected: this.calSameDay(this.calParseDate(dateStr), this.selectedDate),
        events: this.calGetEventsForDate(dateStr)
      });
    }

    this.monthGridCells = cells;
  }

  private calRenderWeek(): void {
    const weekStart = this.calStartOfWeek(this.viewDate);
    const today = new Date();
    const headers: CalWeekDayHeader[] = [];

    // Week day headers
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      const dateStr = this.calFormatDate(d);
      headers.push({
        name: this.CAL_WEEKDAYS[i],
        dayNum: d.getDate(),
        dateStr,
        isToday: this.calSameDay(d, today),
        isSelected: this.calSameDay(d, this.selectedDate)
      });
    }
    this.weekDaysHeader = headers;

    // Week hours rows
    const hours: { hour: number; label: string }[] = [];
    for (let h = this.CAL_HOUR_START; h < this.CAL_HOUR_END; h++) {
      const label = h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`;
      hours.push({ hour: h, label });
    }
    this.weekHours = hours;

    // Week blocks layers
    const blocks: CalWeekEventBlock[] = [];
    for (let i = 0; i < 7; i++) {
      const dateStr = headers[i].dateStr;
      const dayEvts = this.calGetEventsForDate(dateStr);
      dayEvts.forEach(ev => {
        blocks.push({
          event: ev,
          colIndex: i,
          style: this.getWeekEventStyle(ev, i)
        });
      });
    }
    this.weekEventBlocks = blocks;
  }

  private calRenderDay(): void {
    // Day header
    const d = this.selectedDate;

    // Day hours rows
    const hours: { hour: number; label: string }[] = [];
    for (let h = this.CAL_HOUR_START; h < this.CAL_HOUR_END; h++) {
      const label = h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`;
      hours.push({ hour: h, label });
    }
    this.dayHours = hours;

    // Day blocks layers
    const dateStr = this.calFormatDate(d);
    const dayEvts = this.calGetEventsForDate(dateStr);
    this.dayEventBlocks = dayEvts.map(ev => ({
      event: ev,
      style: this.getDayEventStyle(ev)
    }));
  }

  private calRenderAgenda(): void {
    const year = this.viewDate.getFullYear();
    const month = this.viewDate.getMonth();
    const events = this.calGetEventsInMonth(year, month).sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.startTime || '').localeCompare(b.startTime || '');
    });

    const groupsMap = new Map<string, any[]>();
    events.forEach(e => {
      if (!groupsMap.has(e.date)) {
        groupsMap.set(e.date, []);
      }
      groupsMap.get(e.date)!.push(e);
    });

    const groups: CalAgendaGroup[] = [];
    groupsMap.forEach((evts, dateStr) => {
      const pd = this.calParseDate(dateStr);
      const dateLabel = pd.toLocaleDateString('default', { weekday: 'long', month: 'short', day: 'numeric' });
      groups.push({
        dateStr,
        dateLabel,
        events: evts
      });
    });

    this.agendaGroups = groups.sort((a, b) => a.dateStr.localeCompare(b.dateStr));
  }

  private calRenderSidebar(): void {
    const dateStr = this.calFormatDate(this.selectedDate);
    this.sidebarEvents = this.calGetEventsForDate(dateStr);

    const todayStr = this.calFormatDate(new Date());
    this.upcomingEvents = this.calFilteredEvents(this.events)
      .filter(e => e.date >= todayStr)
      .sort((a, b) => (a.date + (a.startTime || '')).localeCompare(b.date + (b.startTime || '')))
      .slice(0, 5);
  }

  // --- POSITIONING STYLES ---
  getWeekEventStyle(ev: any, colIndex: number): any {
    const startM = this.calTimeToMinutes(ev.startTime);
    const endM = Math.max(startM + 30, this.calTimeToMinutes(ev.endTime || ev.startTime));
    const top = ((startM - this.CAL_HOUR_START * 60) / 60) * this.CAL_WEEK_SLOT_H;
    const height = Math.max(28, ((endM - startM) / 60) * this.CAL_WEEK_SLOT_H);
    const meta = this.CAL_TYPES[ev.type] || this.CAL_TYPES['other'];

    return {
      'top.px': top,
      'height.px': height,
      'left': `calc(56px + ${colIndex} * ((100% - 56px) / 7) + 4px)`,
      'width': `calc((100% - 56px) / 7 - 8px)`,
      '--block-bg': meta.tint,
      '--block-text': meta.text,
      '--block-accent': meta.color
    };
  }

  getDayEventStyle(ev: any): any {
    const startM = this.calTimeToMinutes(ev.startTime);
    const endM = Math.max(startM + 30, this.calTimeToMinutes(ev.endTime || ev.startTime));
    const top = ((startM - this.CAL_HOUR_START * 60) / 60) * this.CAL_DAY_SLOT_H;
    const height = Math.max(48, ((endM - startM) / 60) * this.CAL_DAY_SLOT_H);
    const meta = this.CAL_TYPES[ev.type] || this.CAL_TYPES['other'];

    return {
      'top.px': top,
      'height.px': height,
      '--block-bg': meta.tint,
      '--block-text': meta.text,
      '--block-accent': meta.color
    };
  }

  getEventCardStyle(ev: any): any {
    const meta = this.CAL_TYPES[ev.type] || this.CAL_TYPES['other'];
    return {
      '--event-color': ev.color || meta.color
    };
  }

  getPeriodTitle(): string {
    if (this.view === 'month') {
      return this.viewDate.toLocaleString('default', { month: 'long', year: 'numeric' });
    }
    if (this.view === 'week') {
      const start = this.calStartOfWeek(this.viewDate);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
      return `${start.toLocaleDateString('default', opts)} – ${end.toLocaleDateString('default', { ...opts, year: 'numeric' })}`;
    }
    if (this.view === 'day') {
      return this.selectedDate.toLocaleString('default', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    }
    return this.viewDate.toLocaleString('default', { month: 'long', year: 'numeric' }) + ' · Agenda';
  }

  // --- CRUD MODAL CONTROLLER ---
  openCalEventModal(dateStr?: string, existing?: any): void {
    const isEdit = !!existing;
    this.editingId = existing?.id || null;

    this.modalTitle = isEdit ? 'Edit Event' : 'New Event';
    this.modalSubtitle = isEdit
      ? 'Update your scheduled item'
      : 'Schedule any campaign, journey, or activity — no limits';

    const d = dateStr || this.calFormatDate(this.selectedDate);
    this.eventTitle = existing?.title || '';
    this.eventDate = existing?.date || d;
    this.eventStart = existing?.startTime || '09:00';
    this.eventEnd = existing?.endTime || '10:00';
    this.eventDesc = existing?.description || '';
    this.eventType = existing?.type || 'campaign';
    this.eventColor = existing?.color || this.CAL_TYPES[this.eventType]?.color || '#18A9E5';

    this.isModalOpen = true;
    document.body.style.overflow = 'hidden';
  }

  hideCalEventModal(): void {
    this.isModalOpen = false;
    this.editingId = null;
    document.body.style.overflow = '';
  }

  selectEventType(type: string): void {
    this.eventType = type;
    const c = this.CAL_TYPES[type]?.color;
    if (c) {
      this.eventColor = c;
    }
  }

  selectEventColor(color: string): void {
    this.eventColor = color;
  }

  calSaveEvent(): void {
    const title = this.eventTitle.trim();
    const date = this.eventDate;
    const startTime = this.eventStart;
    const endTime = this.eventEnd;
    const description = this.eventDesc.trim();
    const type = this.eventType;
    const color = this.eventColor;

    if (!title) {
      this.showToast('warning', 'Title required', 'Please enter an event title.');
      return;
    }
    if (!date) {
      this.showToast('warning', 'Date required', 'Please pick a date.');
      return;
    }

    const eventData = { title, date, startTime, endTime, description, type, color, status: 'scheduled' };

    if (this.editingId) {
      const idx = this.events.findIndex(e => e.id === this.editingId);
      if (idx >= 0) {
        this.events[idx] = { ...this.events[idx], ...eventData };
      }
      this.showToast('success', 'Event updated', `"${title}" saved.`);
    } else {
      this.events.push({ id: this.calGenerateId(), ...eventData });
      this.showToast('success', 'Event created', `"${title}" added to your calendar.`);
    }

    this.calSaveEvents();
    this.selectedDate = this.calParseDate(date);
    if (this.view === 'month') {
      this.viewDate = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth(), 1);
    } else {
      this.viewDate = new Date(this.selectedDate);
    }
    this.hideCalEventModal();
    this.calRender();
  }

  calDeleteEvent(id: string): void {
    const evt = this.events.find(e => e.id === id);
    this.events = this.events.filter(e => e.id !== id);
    this.calSaveEvents();
    this.showToast('info', 'Event removed', evt ? `"${evt.title}" deleted.` : 'Event deleted.');
    this.calRender();
  }

  // --- WEEK SLOT DOUBLE CLICK HELPER ---
  onWeekSlotDblClick(dateStr: string, hourNum: number): void {
    const h = String(hourNum).padStart(2, '0');
    this.openCalEventModal(dateStr);
    setTimeout(() => {
      this.eventStart = `${h}:00`;
      this.eventEnd = `${h}:30`;
    }, 50);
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
