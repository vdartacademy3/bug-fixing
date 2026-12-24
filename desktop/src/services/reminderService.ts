import { useCompanionStore } from '../stores/companionStore';
import { apiClient } from './apiClient';
import { localDataService } from './localDataService';
import { speechService } from './speechService';
import { userProfileService } from './userProfileService';
import { desktopMovementService } from './desktopMovementService';

export interface ReminderItem {
  id: string;
  backendId?: number;
  userId: string;
  title: string;
  description?: string;
  dueTime: string; // ISO 8601 string
  earlyNotifyAt?: string; // ISO 8601 string (10 minutes before dueTime when >=30m away)
  notifyAt?: string; // ISO 8601 string (2 minutes before dueTime when >2m away)
  priority: 'low' | 'medium' | 'high';
  recurring: 'none' | 'daily' | 'weekly';
  status: 'pending' | 'completed' | 'snoozed' | 'cancelled' | 'dismissed';
  earlyAlertStatus?: 'none' | 'scheduled' | 'triggered' | 'skipped' | 'cancelled';
  notificationStatus?: 'scheduled' | 'triggered' | 'cancelled' | 'failed';
  alertStage?: 'early' | 'final';
  isRead?: boolean;
  completedAt?: string;
  createdAt: string;
  snoozedUntil?: string;
  isOverdue?: boolean;
  conversationalPrompt?: string;
}

export interface BackendReminderDto {
  id: number;
  employee_id: number;
  title: string;
  description?: string | null;
  due_time: string;
  early_notify_at?: string | null;
  notify_at?: string | null;
  status: string;
  early_alert_status?: string;
  notification_status?: string;
  is_read?: boolean;
  priority: string;
  recurring?: string;
  snooze_count: number;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
  is_completed?: boolean;
}

export type ParsedReminderResult =
  | {
      status: 'ok';
      title: string;
      dueTime: Date;
      earlyNotifyAt?: Date;
      notifyAt: Date;
      priority: 'low' | 'medium' | 'high';
      recurring: 'none' | 'daily' | 'weekly';
    }
  | {
      status: 'missing_details';
      missing: 'time' | 'title';
      message: string;
    }
  | {
      status: 'invalid_date';
      message: string;
    };

export interface ReminderSettings {
  dndEnabled: boolean;
  dndStart: string; // e.g., "22:00"
  dndEnd: string;   // e.g., "08:00"
  enableSpeechAlerts: boolean;
  enableNotificationSound: boolean;
  snoozeDefaultMinutes: number;
}

const STORAGE_KEY = 'vcamp_smart_reminders';
const SETTINGS_KEY = 'vcamp_reminder_settings';

const MONTH_MAP: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

const WEEKDAY_MAP: Record<string, number> = {
  sunday: 0, sun: 0,
  monday: 1, mon: 1,
  tuesday: 2, tue: 2, tues: 2,
  wednesday: 3, wed: 3,
  thursday: 4, thu: 4, thurs: 4,
  friday: 5, fri: 5,
  saturday: 6, sat: 6,
};

function parseTimeParts(hourStr: string, minStr?: string, meridiem?: string): { hours: number; mins: number } | null {
  let hours = parseInt(hourStr, 10);
  const mins = minStr ? parseInt(minStr, 10) : 0;
  if (Number.isNaN(hours) || Number.isNaN(mins) || mins < 0 || mins > 59) return null;

  const mer = meridiem?.toLowerCase();
  if (mer) {
    if (hours < 1 || hours > 12) return null;
    if (mer === 'pm' && hours < 12) hours += 12;
    if (mer === 'am' && hours === 12) hours = 0;
  } else if (hours < 0 || hours > 23) {
    return null;
  }
  return { hours, mins };
}

function buildValidDate(year: number, monthIndex: number, day: number, hours: number, mins: number): Date | null {
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) return null;
  const d = new Date(year, monthIndex, day, hours, mins, 0, 0);
  if (
    Number.isNaN(d.getTime()) ||
    d.getFullYear() !== year ||
    d.getMonth() !== monthIndex ||
    d.getDate() !== day
  ) {
    return null;
  }
  return d;
}

export function computeNotifyAtDate(dueDate: Date, nowMs: number = Date.now()): Date {
  const deltaMs = dueDate.getTime() - nowMs;
  if (deltaMs > (2 * 60 + 5) * 1000) {
    return new Date(Math.max(nowMs, dueDate.getTime() - 2 * 60 * 1000));
  }
  return new Date(Math.max(nowMs, dueDate.getTime()));
}

export function formatReminderLocal(isoOrDate: string | Date): string {
  const d = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
  try {
    return d.toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return d.toLocaleString();
  }
}

export const formatReminderIST = formatReminderLocal;

export function computeAlertSchedule(
  dueDate: Date,
  nowMs: number = Date.now()
): { earlyNotifyAt?: Date; earlyAlertStatus: 'none' | 'scheduled'; notifyAt: Date } {
  const deltaMs = dueDate.getTime() - nowMs;
  const notifyAt = computeNotifyAtDate(dueDate, nowMs);
  if (deltaMs >= 30 * 60 * 1000) {
    return {
      earlyNotifyAt: new Date(Math.max(nowMs, dueDate.getTime() - 10 * 60 * 1000)),
      earlyAlertStatus: 'scheduled',
      notifyAt,
    };
  }
  return {
    earlyNotifyAt: undefined,
    earlyAlertStatus: 'none',
    notifyAt,
  };
}

function cleanReminderTitle(raw: string, phrasesToStrip: string[]): string {
  let title = raw;
  for (const phrase of phrasesToStrip) {
    if (phrase) {
      title = title.replace(phrase, ' ');
    }
  }
  title = title
    .replace(/\b(please|can you|could you|i need you to|hey vcamp|vcamp|enaku|enakku)\b/gi, ' ')
    .replace(/\b(set|create|add|schedule|make)\s+(a\s+|an\s+|me\s+a\s+)?(?:remind\s+me|reminder|remainder|remider|remaind)\b/gi, ' ')
    .replace(/\b(remind\s+me|remaind\s+me|remind\s+pannu(?:nga)?|nyabagam\s+paduthu(?:nga)?)\b/gi, ' ')
    .replace(/\b(every\s+day|everyday|daily|every\s+week|weekly)\b/gi, ' ')
    .replace(/\b(urgent|important|asap|critical|low priority)\b/gi, ' ')
    .replace(/\b(panna|pannunga|pannu|iruku|irukku|la|ku)\b/gi, ' ')
    .replace(/^\s*(to|for|about|on|at)\s+/i, '')
    .replace(/\s+(to|for|about|on|at)\s*$/i, '')
    .replace(/\bmy\s+/gi, '')
    .replace(/^(?:the|a|an)\s+/i, '')
    .replace(/[?.!]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!title || /^(something|anything|it|that|this|stuff|things)$/i.test(title)) {
    return '';
  }
  return title.charAt(0).toUpperCase() + title.slice(1);
}

class ReminderService {
  private reminders: ReminderItem[] = [];
  private settings: ReminderSettings = {
    dndEnabled: false,
    dndStart: '22:00',
    dndEnd: '08:00',
    enableSpeechAlerts: true,
    enableNotificationSound: true,
    snoozeDefaultMinutes: 5,
  };
  private checkInterval: ReturnType<typeof setInterval> | null = null;
  private listeners: ((reminders: ReminderItem[]) => void)[] = [];
  private alertListeners: ((alert: ReminderItem | null) => void)[] = [];
  private syncPromise: Promise<void> | null = null;

  // Alert queue for handling multiple reminders firing simultaneously
  private currentActiveAlert: ReminderItem | null = null;
  private alertQueue: ReminderItem[] = [];

  constructor() {
    this.load();
    void this.hydrateFromDesktopStorage();
    this.startBackgroundCheck();
    if (typeof window !== 'undefined') {
      setInterval(() => {
        if (apiClient.getToken() && !apiClient.isLocalSession()) {
          void this.syncFromBackend();
        }
      }, 15000);
    }
  }

  private getCurrentScopeUserId(): string {
    return userProfileService.getActiveProfile().id;
  }

  private load() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          this.reminders = parsed;
        }
      }
      const set = localStorage.getItem(SETTINGS_KEY);
      if (set) {
        this.settings = { ...this.settings, ...JSON.parse(set) };
      }
    } catch {}
    this.checkOverdueOnStartup();
  }

  private async hydrateFromDesktopStorage() {
    try {
      const stored = await localDataService.loadItem<ReminderItem[]>(STORAGE_KEY, []);
      if (Array.isArray(stored) && stored.length > 0) {
        const existingIds = new Set(this.reminders.map((r) => r.id));
        let merged = false;
        for (const item of stored) {
          if (item && item.id && !existingIds.has(item.id)) {
            this.reminders.push(item);
            merged = true;
          }
        }
        if (merged) {
          this.checkOverdueOnStartup();
          this.save();
        }
      }
      const storedSettings = await localDataService.loadItem<Partial<ReminderSettings> | null>(SETTINGS_KEY, null);
      if (storedSettings) {
        this.settings = { ...this.settings, ...storedSettings };
      }
    } catch {}
  }

  private save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.reminders));
    } catch {}
    void localDataService.saveItem(STORAGE_KEY, this.reminders);
    this.notify();
  }

  public saveSettings(settings: Partial<ReminderSettings>) {
    this.settings = { ...this.settings, ...settings };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch {}
    void localDataService.saveItem(SETTINGS_KEY, this.settings);
  }

  public getSettings(): ReminderSettings {
    return { ...this.settings };
  }

  public subscribe(cb: (reminders: ReminderItem[]) => void): () => void {
    this.listeners.push(cb);
    cb(this.getReminders());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  public onAlert(cb: (alert: ReminderItem | null) => void): () => void {
    this.alertListeners.push(cb);
    cb(this.currentActiveAlert);
    return () => {
      this.alertListeners = this.alertListeners.filter((l) => l !== cb);
    };
  }

  private notify() {
    const list = this.getReminders();
    this.listeners.forEach((cb) => cb(list));
  }

  private dispatchAlert(alert: ReminderItem | null) {
    this.currentActiveAlert = alert;
    this.alertListeners.forEach((cb) => cb(alert));
  }

  public getReminders(userId?: string): ReminderItem[] {
    const activeUserId = userId || this.getCurrentScopeUserId();
    return this.reminders
      .filter((r) => r.userId === activeUserId)
      .sort((a, b) => new Date(a.dueTime).getTime() - new Date(b.dueTime).getTime());
  }

  private mapBackendDto(dto: BackendReminderDto, userId: string): ReminderItem {
    const statusClean = (dto.status || 'pending').toLowerCase();
    const status: ReminderItem['status'] =
      statusClean === 'completed' || statusClean === 'snoozed' || statusClean === 'cancelled' || statusClean === 'dismissed'
        ? statusClean
        : 'pending';
    const prioClean = (dto.priority || 'medium').toLowerCase();
    const priority: ReminderItem['priority'] =
      prioClean === 'high' || prioClean === 'low' ? prioClean : 'medium';
    const recClean = (dto.recurring || 'none').toLowerCase();
    const recurring: ReminderItem['recurring'] =
      recClean === 'daily' || recClean === 'weekly' ? recClean : 'none';
    const earlyClean = (dto.early_alert_status || 'none').toLowerCase();
    const earlyAlertStatus: ReminderItem['earlyAlertStatus'] =
      earlyClean === 'scheduled' || earlyClean === 'triggered' || earlyClean === 'skipped' || earlyClean === 'cancelled'
        ? earlyClean
        : 'none';
    const notifClean = (dto.notification_status || 'scheduled').toLowerCase();
    const notificationStatus: ReminderItem['notificationStatus'] =
      notifClean === 'triggered' || notifClean === 'cancelled' || notifClean === 'failed'
        ? notifClean
        : 'scheduled';

    const existing = this.reminders.find((r) => r.backendId === dto.id);
    const dueDate = new Date(dto.due_time);
    const notifyAtIso = dto.notify_at
      ? new Date(dto.notify_at).toISOString()
      : computeNotifyAtDate(dueDate).toISOString();
    const earlyNotifyAtIso = dto.early_notify_at ? new Date(dto.early_notify_at).toISOString() : undefined;
    const alertStage: 'early' | 'final' | undefined =
      notificationStatus === 'triggered'
        ? 'final'
        : earlyAlertStatus === 'triggered'
        ? 'early'
        : existing?.alertStage;

    return {
      id: existing?.id || `rem_db_${dto.id}`,
      backendId: dto.id,
      userId,
      title: dto.title,
      description: dto.description || undefined,
      dueTime: dueDate.toISOString(),
      earlyNotifyAt: earlyNotifyAtIso,
      notifyAt: notifyAtIso,
      priority,
      recurring,
      status,
      earlyAlertStatus,
      notificationStatus,
      alertStage,
      isRead: Boolean(dto.is_read),
      completedAt: dto.completed_at ? new Date(dto.completed_at).toISOString() : undefined,
      createdAt: dto.created_at ? new Date(dto.created_at).toISOString() : new Date().toISOString(),
      isOverdue: existing?.isOverdue || ((status === 'pending' || status === 'snoozed') && dueDate.getTime() < Date.now()),
    };
  }

  public async syncFromBackend(): Promise<void> {
    const token = apiClient.getToken();
    if (!token || apiClient.isLocalSession()) return;

    if (this.syncPromise) return this.syncPromise;

    this.syncPromise = (async () => {
      try {
        const remoteList = await apiClient.get<BackendReminderDto[]>('/reminders');
        if (!Array.isArray(remoteList)) return;

        const scopeUserId = this.getCurrentScopeUserId();
        const mapped = remoteList.map((dto) => this.mapBackendDto(dto, scopeUserId));
        const remoteBackendIds = new Set(mapped.map((m) => m.backendId));

        // Keep local-only reminders (no backendId) + other user scopes, replace synced ones
        const retained = this.reminders.filter(
          (r) => r.userId !== scopeUserId || (!r.backendId && !remoteBackendIds.has(r.backendId))
        );

        this.reminders = [...retained, ...mapped];
        this.save();
      } catch (err) {
        console.warn('Reminder backend sync skipped/failed:', err);
      } finally {
        this.syncPromise = null;
      }
    })();

    return this.syncPromise;
  }

  private hasDuplicateActiveReminder(title: string, dueDate: Date, userId: string): boolean {
    const normTitle = title.trim().toLowerCase();
    const targetMs = dueDate.getTime();
    return this.reminders.some(
      (r) =>
        r.userId === userId &&
        (r.status === 'pending' || r.status === 'snoozed') &&
        r.title.trim().toLowerCase() === normTitle &&
        Math.abs(new Date(r.dueTime).getTime() - targetMs) <= 60 * 1000
    );
  }

  private requestBrowserNotificationPermissionIfNeeded(): void {
    try {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        void Notification.requestPermission().catch(() => {});
      }
    } catch {}
  }

  public async createReminder(data: {
    title: string;
    description?: string;
    dueTime: string | Date;
    priority?: 'low' | 'medium' | 'high';
    recurring?: 'none' | 'daily' | 'weekly';
    userId?: string;
  }): Promise<ReminderItem> {
    const activeUserId = data.userId || this.getCurrentScopeUserId();
    const cleanTitle = (data.title || '').trim();
    if (!cleanTitle) {
      throw new Error('Reminder title is required.');
    }

    const dueDate = data.dueTime instanceof Date ? data.dueTime : new Date(data.dueTime);
    if (Number.isNaN(dueDate.getTime())) {
      throw new Error('Invalid reminder date or time.');
    }
    if (dueDate.getTime() < Date.now() - 30 * 1000) {
      throw new Error('Reminder time must be in the future.');
    }

    if (this.hasDuplicateActiveReminder(cleanTitle, dueDate, activeUserId)) {
      throw new Error(`A reminder for "${cleanTitle}" at that time is already scheduled.`);
    }

    const isoDue = dueDate.toISOString();
    const schedule = computeAlertSchedule(dueDate);
    let isoEarly = schedule.earlyNotifyAt?.toISOString();
    let earlyStatus: ReminderItem['earlyAlertStatus'] = schedule.earlyAlertStatus;
    let isoNotify = schedule.notifyAt.toISOString();
    const priority = data.priority || 'medium';
    const recurring = data.recurring || 'none';
    let backendId: number | undefined;

    const token = apiClient.getToken();
    if (token && !apiClient.isLocalSession()) {
      const created = await apiClient.post<BackendReminderDto>('/reminders', {
        title: cleanTitle,
        description: data.description?.trim() || undefined,
        due_time: isoDue,
        priority,
        recurring,
      });
      backendId = created.id;
      if (created.notify_at) {
        isoNotify = new Date(created.notify_at).toISOString();
      }
      if (created.early_notify_at) {
        isoEarly = new Date(created.early_notify_at).toISOString();
      }
      if (created.early_alert_status === 'scheduled' || created.early_alert_status === 'none') {
        earlyStatus = created.early_alert_status;
      }
    }

    const reminder: ReminderItem = {
      id: backendId ? `rem_db_${backendId}` : `rem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      backendId,
      userId: activeUserId,
      title: cleanTitle,
      description: data.description?.trim(),
      dueTime: isoDue,
      earlyNotifyAt: isoEarly,
      notifyAt: isoNotify,
      priority,
      recurring,
      status: 'pending',
      earlyAlertStatus: earlyStatus,
      notificationStatus: 'scheduled',
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    this.reminders.push(reminder);
    this.save();
    this.requestBrowserNotificationPermissionIfNeeded();
    return reminder;
  }

  public addReminder(data: {
    title: string;
    description?: string;
    dueTime: string | Date;
    priority?: 'low' | 'medium' | 'high';
    recurring?: 'none' | 'daily' | 'weekly';
    userId?: string;
  }): ReminderItem {
    const activeUserId = data.userId || this.getCurrentScopeUserId();
    const isoDue = typeof data.dueTime === 'string' ? data.dueTime : data.dueTime.toISOString();

    const reminder: ReminderItem = {
      id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      userId: activeUserId,
      title: data.title.trim(),
      description: data.description?.trim(),
      dueTime: isoDue,
      priority: data.priority || 'medium',
      recurring: data.recurring || 'none',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    this.reminders.push(reminder);
    this.save();
    return reminder;
  }

  public parseReminderRequest(input: string): ParsedReminderResult | null {
    const rawText = input.trim();
    if (!rawText) return null;

    // Normalize English number words, common typos ("remainder", "n 2 mins", "mints") & Tanglish expressions
    const text = rawText
      .replace(/\b(remainder|remider|remaind)\b/gi, 'reminder')
      .replace(/\b(?:n|in)\s+(-?\d+)\s*(?:mints?|mins?|minutes?|secs?|seconds?|hrs?|hours?|days?)\b/gi, (m, n) => {
        const unit = /sec/i.test(m) ? 'seconds' : /hr|hour/i.test(m) ? 'hours' : /day/i.test(m) ? 'days' : 'minutes';
        return `in ${n} ${unit}`;
      })
      .replace(/\b(one|oru)\b/gi, '1')
      .replace(/\b(two|rendu)\b/gi, '2')
      .replace(/\b(three|moonu)\b/gi, '3')
      .replace(/\b(four|naalu)\b/gi, '4')
      .replace(/\b(five|anju)\b/gi, '5')
      .replace(/\b(ten|pathu)\b/gi, '10')
      .replace(/\b(fifteen|padhinanju)\b/gi, '15')
      .replace(/\b(thirty|muppathu)\b/gi, '30')
      .replace(/\b(\d+)\s*(?:mins?|minutes?|secs?|seconds?|hrs?|hours?)\s*(?:kalichu|kazhichu)\b/gi, (_, n) => {
        const unit = /sec/i.test(_) ? 'seconds' : /hr|hour/i.test(_) ? 'hours' : 'minutes';
        return `in ${n} ${unit}`;
      })
      .replace(/\b(\d+)\s*(?:nimishathula|nimishathil|nimisham|nimishangal)\b/gi, 'in $1 minutes')
      .replace(/\b(\d+)\s*(?:mani\s+nerathula|mani\s+neram)\b/gi, 'in $1 hours')
      .replace(/\b(\d+)\s*(?:secondla|seconds?)\b/gi, 'in $1 seconds')
      .replace(/\b(?:naalaiku|naalaikku|nalaiku|naliku)\b/gi, 'tomorrow')
      .replace(/\b(?:innaiku|innaikku|inniku|inaiku)\b/gi, 'today')
      .replace(/\b(?:kaalaila|kalaila)\b/gi, 'morning')
      .replace(/\b(?:saayangaalam|sayangalam)\b/gi, 'evening')
      .replace(/\b(?:raathiri|rathiri)\b/gi, 'night')
      .replace(/\b(?:morning)\s+(\d{1,2})(?::(\d{2}))?\s*(?:manikku|mani\s*ku|mani)?\b/gi, (_, h, m) => `at ${h}${m ? ':' + m : ''} am`)
      .replace(/\b(?:evening|night)\s+(\d{1,2})(?::(\d{2}))?\s*(?:manikku|mani\s*ku|mani)?\b/gi, (_, h, m) => `at ${h}${m ? ':' + m : ''} pm`)
      .replace(/\b(\d{1,2})(?::(\d{2}))?\s*(?:manikku|mani\s*ku|mani)\b/gi, (_, h, m) => `at ${h}${m ? ':' + m : ''}`)
      .replace(/\b(remind\s+pannu(?:nga)?|nyabagam\s+paduthu(?:nga)?|reminder\s+podu(?:nga)?)\b/gi, 'remind me');

    const isMetaQuestion = /\b(how does|what does|meaning of|phrase|word)\b.*\bremind\s+me\b/i.test(text);
    const hasRemindMeKeyword =
      /\bremind\s+me\b/i.test(text) ||
      /\b(set|create|add|schedule|make)\s+(a\s+|an\s+|me\s+a\s+)?reminder\b/i.test(text);
    const hasReminderIntent = !isMetaQuestion && hasRemindMeKeyword;
    if (!hasReminderIntent) {
      return null;
    }

    let recurring: 'none' | 'daily' | 'weekly' = 'none';
    if (/\b(every\s+day|everyday|daily)\b/i.test(text)) {
      recurring = 'daily';
    } else if (/\b(every\s+week|weekly)\b/i.test(text)) {
      recurring = 'weekly';
    }

    let priority: 'low' | 'medium' | 'high' = 'medium';
    if (/\b(urgent|important|asap|critical)\b/i.test(text)) {
      priority = 'high';
    } else if (/\b(whenever|low priority|someday|eventually)\b/i.test(text)) {
      priority = 'low';
    }

    if (/\byesterday\b/i.test(text)) {
      return {
        status: 'invalid_date',
        message: 'I cannot schedule a reminder in the past ("yesterday"). Please provide a future date or time.',
      };
    }

    const strippedPhrases: string[] = [];
    let targetDate: Date | null = null;

    // Pattern 1: "in / after X seconds / minutes / hours / days"
    const inMatch = text.match(/\b(?:in|after)\s+(-?\d+)\s*(secs?|seconds?|mins?|minutes?|hrs?|hours?|days?)\b/i);
    if (inMatch) {
      const amount = parseInt(inMatch[1], 10);
      if (amount <= 0) {
        return {
          status: 'invalid_date',
          message: 'Please provide a positive future duration (e.g. "in 10 minutes").',
        };
      }
      const unit = inMatch[2].toLowerCase();
      let ms = 0;
      if (unit.startsWith('sec')) ms = amount * 1000;
      else if (unit.startsWith('hour') || unit.startsWith('hr')) ms = amount * 3600 * 1000;
      else if (unit.startsWith('day')) ms = amount * 86400 * 1000;
      else ms = amount * 60 * 1000;

      targetDate = new Date(Date.now() + ms);
      strippedPhrases.push(inMatch[0]);
    }

    // Helper: extract time "at 4:30 pm" or "4:30pm" or "at 14:00"
    const timeMatch = text.match(/\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i)
      || text.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\b/i);

    // Pattern 2: ISO date "YYYY-MM-DD"
    if (!targetDate) {
      const isoMatch = text.match(/\b(?:on\s+)?(\d{4})-(\d{1,2})-(\d{1,2})\b/i);
      if (isoMatch) {
        const y = parseInt(isoMatch[1], 10);
        const m = parseInt(isoMatch[2], 10) - 1;
        const d = parseInt(isoMatch[3], 10);
        let hours = 9;
        let mins = 0;
        if (timeMatch) {
          const parsedTime = parseTimeParts(timeMatch[1], timeMatch[2], timeMatch[3]);
          if (!parsedTime) {
            return { status: 'invalid_date', message: 'The time you entered is invalid. Please use a valid time like "3:30 pm" or "14:30".' };
          }
          hours = parsedTime.hours;
          mins = parsedTime.mins;
          strippedPhrases.push(timeMatch[0]);
        }
        const candidate = buildValidDate(y, m, d, hours, mins);
        if (!candidate) {
          return { status: 'invalid_date', message: 'That calendar date is invalid. Please check the month and day.' };
        }
        if (candidate.getTime() <= Date.now()) {
          return { status: 'invalid_date', message: 'That date and time has already passed. Please choose a future time.' };
        }
        targetDate = candidate;
        strippedPhrases.push(isoMatch[0]);
      }
    }

    // Pattern 3: Named month ("Dec 25", "25 Dec", "on December 25")
    if (!targetDate) {
      const monthNames = Object.keys(MONTH_MAP).join('|');
      const mdyRegex = new RegExp(`\\b(?:on\\s+)?(${monthNames})\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s*(\\d{4}))?\\b`, 'i');
      const dmyRegex = new RegExp(`\\b(?:on\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(${monthNames})(?:,?\\s*(\\d{4}))?\\b`, 'i');
      const mdyMatch = text.match(mdyRegex);
      const dmyMatch = !mdyMatch ? text.match(dmyRegex) : null;

      if (mdyMatch || dmyMatch) {
        const now = new Date();
        const monthKey = (mdyMatch ? mdyMatch[1] : dmyMatch![2]).toLowerCase();
        const day = parseInt(mdyMatch ? mdyMatch[2] : dmyMatch![1], 10);
        const yearStr = mdyMatch ? mdyMatch[3] : dmyMatch![3];
        let year = yearStr ? parseInt(yearStr, 10) : now.getFullYear();
        const monthIdx = MONTH_MAP[monthKey];

        let hours = 9;
        let mins = 0;
        if (timeMatch) {
          const parsedTime = parseTimeParts(timeMatch[1], timeMatch[2], timeMatch[3]);
          if (!parsedTime) {
            return { status: 'invalid_date', message: 'The time you entered is invalid. Please use a valid time like "3:30 pm".' };
          }
          hours = parsedTime.hours;
          mins = parsedTime.mins;
          strippedPhrases.push(timeMatch[0]);
        }

        let candidate = buildValidDate(year, monthIdx, day, hours, mins);
        if (!candidate) {
          return { status: 'invalid_date', message: 'That calendar date is invalid. Please check the month and day.' };
        }
        if (!yearStr && candidate.getTime() <= Date.now()) {
          const nextYearCandidate = buildValidDate(year + 1, monthIdx, day, hours, mins);
          if (nextYearCandidate) candidate = nextYearCandidate;
        }
        if (candidate.getTime() <= Date.now()) {
          return { status: 'invalid_date', message: 'That date and time has already passed. Please choose a future time.' };
        }
        targetDate = candidate;
        strippedPhrases.push((mdyMatch || dmyMatch)![0]);
      }
    }

    // Pattern 4: "tomorrow" (with optional time or time-of-day)
    if (!targetDate && /\btomorrow\b/i.test(text)) {
      const candidate = new Date();
      candidate.setDate(candidate.getDate() + 1);
      let hours = 9;
      let mins = 0;
      const todMatch = text.match(/\b(morning|afternoon|evening|night)\b/i);
      if (timeMatch) {
        const parsedTime = parseTimeParts(timeMatch[1], timeMatch[2], timeMatch[3]);
        if (!parsedTime) {
          return { status: 'invalid_date', message: 'The time you entered is invalid. Please use a valid time like "9:30 am".' };
        }
        hours = parsedTime.hours;
        mins = parsedTime.mins;
        strippedPhrases.push(timeMatch[0]);
      } else if (todMatch) {
        const tod = todMatch[1].toLowerCase();
        hours = tod === 'morning' ? 9 : tod === 'afternoon' ? 14 : tod === 'evening' ? 18 : 20;
        strippedPhrases.push(todMatch[0]);
      }
      candidate.setHours(hours, mins, 0, 0);
      targetDate = candidate;
      strippedPhrases.push('tomorrow');
    }

    // Pattern 5: "next <weekday>"
    if (!targetDate) {
      const weekdayNames = Object.keys(WEEKDAY_MAP).join('|');
      const wdMatch = text.match(new RegExp(`\\b(?:next|on)\\s+(${weekdayNames})\\b`, 'i'));
      if (wdMatch) {
        const targetWd = WEEKDAY_MAP[wdMatch[1].toLowerCase()];
        const candidate = new Date();
        const currentWd = candidate.getDay();
        let delta = (targetWd - currentWd + 7) % 7;
        if (delta === 0) delta = 7;
        candidate.setDate(candidate.getDate() + delta);
        let hours = 9;
        let mins = 0;
        if (timeMatch) {
          const parsedTime = parseTimeParts(timeMatch[1], timeMatch[2], timeMatch[3]);
          if (!parsedTime) {
            return { status: 'invalid_date', message: 'The time you entered is invalid.' };
          }
          hours = parsedTime.hours;
          mins = parsedTime.mins;
          strippedPhrases.push(timeMatch[0]);
        }
        candidate.setHours(hours, mins, 0, 0);
        targetDate = candidate;
        strippedPhrases.push(wdMatch[0]);
      }
    }

    // Pattern 6: "today at <time>" or standalone "at <time>" or time-of-day ("morning", "evening", "night") or recurring ("every day")
    if (!targetDate && timeMatch) {
      const parsedTime = parseTimeParts(timeMatch[1], timeMatch[2], timeMatch[3]);
      if (!parsedTime) {
        return { status: 'invalid_date', message: 'The time you entered is invalid. Please use a valid time like "4:30 pm".' };
      }
      const candidate = new Date();
      candidate.setHours(parsedTime.hours, parsedTime.mins, 0, 0);
      const explicitToday = /\btoday\b/i.test(text);
      if (candidate.getTime() <= Date.now()) {
        if (explicitToday) {
          return { status: 'invalid_date', message: 'That time today has already passed. Please choose a future time.' };
        }
        candidate.setDate(candidate.getDate() + 1);
      }
      targetDate = candidate;
      strippedPhrases.push(timeMatch[0]);
      if (explicitToday) strippedPhrases.push('today');
    }

    // Pattern 7: time-of-day ("morning", "afternoon", "evening", "night") or recurring ("every day") without explicit clock digits
    if (!targetDate) {
      const todMatch = text.match(/\b(morning|afternoon|evening|night)\b/i);
      if (todMatch) {
        const tod = todMatch[1].toLowerCase();
        const candidate = new Date();
        const hour = tod === 'morning' ? 9 : tod === 'afternoon' ? 14 : tod === 'evening' ? 18 : 20;
        candidate.setHours(hour, 0, 0, 0);
        if (candidate.getTime() <= Date.now() || /\btomorrow\b/i.test(text)) {
          candidate.setDate(candidate.getDate() + 1);
        }
        targetDate = candidate;
        strippedPhrases.push(todMatch[0]);
        if (/\btoday\b/i.test(text)) strippedPhrases.push('today');
      } else if (recurring !== 'none') {
        const candidate = new Date();
        candidate.setHours(9, 0, 0, 0);
        if (candidate.getTime() <= Date.now()) {
          candidate.setDate(candidate.getDate() + 1);
        }
        targetDate = candidate;
      }
    }

    if (!targetDate) {
      return {
        status: 'missing_details',
        missing: 'time',
        message: 'When should I remind you?',
      };
    }

    const title = cleanReminderTitle(text, strippedPhrases);
    if (!title) {
      return {
        status: 'missing_details',
        missing: 'title',
        message: 'What should I remind you about?',
      };
    }

    const schedule = computeAlertSchedule(targetDate);
    return {
      status: 'ok',
      title,
      dueTime: targetDate,
      earlyNotifyAt: schedule.earlyNotifyAt,
      notifyAt: schedule.notifyAt,
      priority,
      recurring,
    };
  }

  /**
   * Natural Language Parser: parses expressions like:
   * "remind me in 10 minutes to submit the daily standup notes"
   * "remind me at 4:30 pm to take medicine"
   * "remind me tomorrow at 9am to check team emails"
   */
  public parseNaturalLanguage(input: string): { title: string; dueTime: Date; priority: 'low' | 'medium' | 'high' } | null {
    const res = this.parseReminderRequest(input);
    if (res && res.status === 'ok') {
      return { title: res.title, dueTime: res.dueTime, priority: res.priority };
    }
    return null;
  }

  private syncUpdateToBackend(rem: ReminderItem, payload: Record<string, unknown>) {
    const token = apiClient.getToken();
    if (!rem.backendId || !token || apiClient.isLocalSession()) return;
    void apiClient.put(`/reminders/${rem.backendId}`, payload).catch((err) => {
      console.warn('Failed to sync reminder update to backend:', err);
    });
  }

  public completeReminder(id: string) {
    const rem = this.reminders.find((r) => r.id === id);
    if (!rem) return;

    if (rem.recurring === 'daily') {
      const nextDate = new Date(rem.dueTime);
      nextDate.setDate(nextDate.getDate() + 1);
      rem.dueTime = nextDate.toISOString();
      rem.status = 'pending';
      rem.isOverdue = false;
      this.syncUpdateToBackend(rem, { due_time: rem.dueTime, status: 'pending', is_completed: false });
    } else if (rem.recurring === 'weekly') {
      const nextDate = new Date(rem.dueTime);
      nextDate.setDate(nextDate.getDate() + 7);
      rem.dueTime = nextDate.toISOString();
      rem.status = 'pending';
      rem.isOverdue = false;
      this.syncUpdateToBackend(rem, { due_time: rem.dueTime, status: 'pending', is_completed: false });
    } else {
      rem.status = 'completed';
      rem.completedAt = new Date().toISOString();
      rem.notificationStatus = 'triggered';
      rem.isRead = true;
      rem.isOverdue = false;
      this.syncUpdateToBackend(rem, { status: 'completed', is_completed: true });
    }
    this.save();

    // Reward feedback: companion expresses cheer
    const store = useCompanionStore.getState();
    store.setEmotion('proud', 3500);
    store.triggerAction('play', 3000);

    // If currently alerted, clear it and process next
    if (this.currentActiveAlert?.id === id) {
      this.processNextAlert();
    }
  }

  public snoozeReminder(id: string, minutes: number = 5) {
    const rem = this.reminders.find((r) => r.id === id);
    if (!rem) return;

    const snoozeUntil = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    rem.status = 'snoozed';
    rem.snoozedUntil = snoozeUntil;
    rem.dueTime = snoozeUntil;
    rem.notifyAt = snoozeUntil;
    rem.earlyNotifyAt = undefined;
    rem.earlyAlertStatus = 'none';
    rem.notificationStatus = 'scheduled';
    rem.alertStage = 'final';
    rem.isRead = false;
    rem.isOverdue = false;
    this.syncUpdateToBackend(rem, { snooze_minutes: minutes });
    this.save();

    const store = useCompanionStore.getState();
    store.setEmotion('gentle', 2500);

    // Speak snooze confirmation
    if (!this.isQuietHours() && this.settings.enableSpeechAlerts && store.autoSpeak) {
      speechService.speak(`Understood. I will remind you again in ${minutes} minutes.`, {
        rate: store.speechRate,
        pitch: store.speechPitch,
      });
    }

    if (this.currentActiveAlert?.id === id) {
      this.processNextAlert();
    }
  }

  public rescheduleReminder(id: string, newDueIso: string) {
    const rem = this.reminders.find((r) => r.id === id);
    if (!rem) return;

    rem.dueTime = newDueIso;
    rem.status = 'pending';
    rem.isOverdue = false;
    delete rem.snoozedUntil;
    this.syncUpdateToBackend(rem, { due_time: newDueIso, status: 'pending', is_completed: false });
    this.save();

    const store = useCompanionStore.getState();
    store.setEmotion('calm', 2500);

    if (this.currentActiveAlert?.id === id) {
      this.processNextAlert();
    }
  }

  public markAsRead(id: string) {
    const rem = this.reminders.find((r) => r.id === id);
    if (!rem) return;
    rem.isRead = true;
    if (rem.backendId && apiClient.getToken() && !apiClient.isLocalSession()) {
      void apiClient.put(`/reminders/${rem.backendId}/read`, {}).catch(() => {});
    }
    this.save();
  }

  public cancelReminder(id: string) {
    const rem = this.reminders.find((r) => r.id === id);
    if (!rem) return;
    rem.status = 'cancelled';
    rem.notificationStatus = 'cancelled';
    rem.isRead = true;
    rem.isOverdue = false;
    if (rem.backendId && apiClient.getToken() && !apiClient.isLocalSession()) {
      void apiClient.put(`/reminders/${rem.backendId}/cancel`, {}).catch(() => {});
    }
    this.save();

    if (this.currentActiveAlert?.id === id) {
      this.processNextAlert();
    }
  }

  public getUnreadCount(userId?: string): number {
    return this.getReminders(userId).filter(
      (r) =>
        (r.notificationStatus === 'triggered' || r.earlyAlertStatus === 'triggered') &&
        !r.isRead &&
        r.status !== 'cancelled' &&
        r.status !== 'completed'
    ).length;
  }

  public dismissReminder(id: string) {
    const rem = this.reminders.find((r) => r.id === id);
    if (!rem) return;

    rem.status = 'dismissed';
    rem.isOverdue = false;
    this.syncUpdateToBackend(rem, { status: 'dismissed' });
    this.save();

    if (this.currentActiveAlert?.id === id) {
      this.processNextAlert();
    }
  }

  public deleteReminder(id: string) {
    const rem = this.reminders.find((r) => r.id === id);
    this.reminders = this.reminders.filter((r) => r.id !== id);
    if (rem?.backendId && apiClient.getToken() && !apiClient.isLocalSession()) {
      void apiClient.delete(`/reminders/${rem.backendId}`).catch((err) => {
        console.warn('Failed to delete reminder on backend:', err);
      });
    }
    this.save();

    if (this.currentActiveAlert?.id === id) {
      this.processNextAlert();
    }
  }

  private processNextAlert() {
    if (this.alertQueue.length > 0) {
      const nextAlert = this.alertQueue.shift()!;
      this.triggerReminderAlert(nextAlert);
    } else {
      this.dispatchAlert(null);
    }
  }

  private isQuietHours(): boolean {
    if (!this.settings.dndEnabled) return false;
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();

    const [startH, startM] = this.settings.dndStart.split(':').map((v) => parseInt(v, 10));
    const [endH, endM] = this.settings.dndEnd.split(':').map((v) => parseInt(v, 10));

    const startTotal = startH * 60 + startM;
    const endTotal = endH * 60 + endM;

    if (startTotal <= endTotal) {
      return currentMins >= startTotal && currentMins < endTotal;
    } else {
      // Over midnight (e.g. 22:00 to 08:00)
      return currentMins >= startTotal || currentMins < endTotal;
    }
  }

  /**
   * Generates natural conversational phrasing tailored to time-of-day,
   * user profile name, and language preferences.
   */
  public generateConversationalAnnouncement(reminder: ReminderItem): string {
    const profile = userProfileService.getActiveProfile();
    const userName = profile?.name && profile.name !== 'Default User' ? profile.name : 'there';
    const store = useCompanionStore.getState();
    const lang = store.activeLanguage;

    const hour = new Date().getHours();
    let timeGreeting = 'Hello';
    if (hour < 12) timeGreeting = 'Good morning';
    else if (hour < 17) timeGreeting = 'Good afternoon';
    else timeGreeting = 'Good evening';

    if (lang === 'ta') {
      return `வணக்கம் ${userName}! உங்களுக்கான நினைவூட்டல் நேரம் வந்துவிட்டது: ${reminder.title}. இப்போது முடிக்கவா அல்லது சிறிது நேரம் கழித்து நினைவூட்டவா?`;
    }

    if (lang === 'tanglish') {
      return `Vanakkam ${userName}! Unga reminder time vandhuruchu: ${reminder.title}. Ippa mudikiringala illa 15 mins snooze pannava?`;
    }

    // Natural Indian English phrasing
    if (reminder.priority === 'high') {
      return `Hey ${userName}, high priority reminder! It's time for "${reminder.title}". Are you ready to take care of this now?`;
    }

    return `${timeGreeting} ${userName}! Quick reminder: it is time for "${reminder.title}". Would you like to mark it done or snooze?`;
  }

  /**
   * Spoken Voice Command Parser for Reminders
   * Interprets transcripts like: "done", "mark done", "snooze 15 minutes", "dismiss"
   */
  public handleVoiceCommand(transcript: string, reminderId: string): { 
    handled: boolean; 
    action?: 'done' | 'snooze' | 'dismiss'; 
    feedback?: string 
  } {
    const text = transcript.toLowerCase().trim();
    if (!text) return { handled: false };

    // Done commands
    if (/\b(done|complete|completed|finish|finished|did it|i finished|mudichiten|aachchu)\b/i.test(text)) {
      this.completeReminder(reminderId);
      return { handled: true, action: 'done', feedback: 'Great job! Reminder marked as completed.' };
    }

    // Snooze commands with optional minute parsing
    if (/\b(snooze|later|remind me later|afterwards|apram|snooze pannu)\b/i.test(text)) {
      let minutes = 5;
      const numMatch = text.match(/\b(\d+)\s*(mins?|minutes?)?\b/i);
      if (numMatch) {
        minutes = parseInt(numMatch[1], 10);
      } else if (text.includes('15') || text.includes('fifteen')) {
        minutes = 15;
      } else if (text.includes('30') || text.includes('half an hour')) {
        minutes = 30;
      }
      this.snoozeReminder(reminderId, minutes);
      return { handled: true, action: 'snooze', feedback: `Snoozed for ${minutes} minutes.` };
    }

    // Dismiss commands
    if (/\b(dismiss|cancel|close|ignore|vendaam)\b/i.test(text)) {
      this.dismissReminder(reminderId);
      return { handled: true, action: 'dismiss', feedback: 'Reminder dismissed.' };
    }

    return { handled: false };
  }

  private triggerReminderAlert(reminder: ReminderItem) {
    // If another alert is currently showing on the desktop, queue this one
    if (this.currentActiveAlert && this.currentActiveAlert.id !== reminder.id) {
      if (!this.alertQueue.some((q) => q.id === reminder.id)) {
        this.alertQueue.push(reminder);
      }
      return;
    }

    // 1. Immediately halt any roaming desktop movement so robot stops walking
    desktopMovementService.stopMovement();

    // 2. Wake companion if sleeping
    const store = useCompanionStore.getState();
    if (store.isSleeping) {
      store.setIsSleeping(false);
    }

    // 3. Physically restore, unhide, and focus desktop native window + show OS notification
    void import('./desktopBridge')
      .then(({ invokeDesktopCommand, isDesktopApp, showNativeDesktopNotification }) => {
        if (isDesktopApp()) {
          invokeDesktopCommand('restore_and_focus_companion').catch(() => {});
        }
        try {
          showNativeDesktopNotification('VDart Companion Reminder', reminder.title || 'Scheduled Reminder');
        } catch (err) {
          console.warn('Native/browser notification failed (in-app alert still active):', err);
        }
      })
      .catch((err) => {
        console.warn('Desktop bridge import failed during reminder alert:', err);
      });

    // 4. Trigger robot attentive emotion & greeting wave animation
    store.setEmotion('attentive', 8000);
    store.triggerAction('greet', 3500);

    // 5. Generate warm conversational reminder phrasing
    const conversationalText = this.generateConversationalAnnouncement(reminder);
    reminder.conversationalPrompt = conversationalText;

    // 6. Play futuristic notification chime and announce via natural Indian TTS
    const quiet = this.isQuietHours();
    if (!quiet) {
      if (this.settings.enableNotificationSound) {
        speechService.playNotificationChime();
      }

      if (this.settings.enableSpeechAlerts && store.autoSpeak) {
        // Slight delay so the chime finishes before speech starts
        setTimeout(() => {
          speechService.speak(conversationalText, {
            rate: store.speechRate,
            pitch: store.speechPitch,
            voiceName: store.speechVoice,
          });
        }, 380);
      }
    }

    // 7. Dispatch to UI to open interactive Reminder Conversation Bubble beside robot
    this.dispatchAlert(reminder);
  }

  private checkOverdueOnStartup() {
    const now = Date.now();
    let hasOverdue = false;
    this.reminders.forEach((r) => {
      if ((r.status === 'pending' || r.status === 'snoozed') && new Date(r.dueTime).getTime() < now) {
        r.isOverdue = true;
        hasOverdue = true;
      }
    });
    if (hasOverdue) {
      this.save();
    }
  }

  private startBackgroundCheck() {
    if (this.checkInterval) return;

    this.checkInterval = setInterval(() => {
      const now = Date.now();
      this.reminders.forEach((r) => {
        if (r.status === 'pending' || r.status === 'snoozed') {
          if (r.notificationStatus === 'cancelled') return;

          const notifyMs = new Date(r.notifyAt || r.dueTime).getTime();
          if (r.notificationStatus !== 'triggered' && notifyMs <= now) {
            r.notificationStatus = 'triggered';
            if (r.earlyAlertStatus === 'scheduled') {
              r.earlyAlertStatus = 'skipped';
            }
            r.alertStage = 'final';
            r.isRead = false;
            if (new Date(r.dueTime).getTime() <= now) {
              r.isOverdue = true;
            }
            this.triggerReminderAlert(r);
            this.save();
            return;
          }

          if (r.earlyAlertStatus === 'scheduled' && r.earlyNotifyAt) {
            const earlyMs = new Date(r.earlyNotifyAt).getTime();
            if (earlyMs <= now && r.notificationStatus !== 'triggered') {
              r.earlyAlertStatus = 'triggered';
              r.alertStage = 'early';
              r.isRead = false;
              this.triggerReminderAlert(r);
              this.save();
            }
          }
        }
      });
    }, 2000); // Check every 2 seconds for high responsiveness
  }
}

export const reminderService = new ReminderService();
