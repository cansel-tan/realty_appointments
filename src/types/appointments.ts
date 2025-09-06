export type Agent = { id: string; name: string; themeColor: string };
export type Contact = { id: string; fullName: string; email: string; phone: string };
export type AppointmentStatus = 'cancelled' | 'upcoming' | 'completed';
export type Appointment = {
  id: string;
  address: string;
  dateISO: string;           // ISO datetime
  status: AppointmentStatus; // normalized status in our domain
  agents: Agent[];
  contact: Contact;
};
export const isUpcoming = (iso: string) => Date.now() < new Date(iso).getTime();
export const isCompleted = (iso: string) => Date.now() > new Date(iso).getTime();

// Status helpers
export const getAppointmentStatus = (dateISO: string, cancelled: boolean): AppointmentStatus => {
  if (cancelled) return 'cancelled';
  return isUpcoming(dateISO) ? 'upcoming' : 'completed';
};

export const normalizeStatus = (s?: string, dateISO?: string, cancelled?: boolean): AppointmentStatus => {
  if (s) return s.toLowerCase() as AppointmentStatus
  if (!dateISO) return 'upcoming'
  return getAppointmentStatus(dateISO, !!cancelled)
}

// Record → Domain mapper (UI'de işini kolaylaştırır)
export function toAppointment(
  r: AppointmentRecord,
  agentIndex: Record<string, AgentFields> = {}
): Appointment {
  const f = r.fields
  const status = normalizeStatus(f.Status, f.Date, f.Cancelled)

  return {
    id: r.id,
    address: f.Address,
    dateISO: f.Date ?? '',
    status,
    agents: (f.Agents ?? []).map(id => ({
      id,
      name: agentIndex[id]?.Name ?? '',
      themeColor: agentIndex[id]?.ThemeColor ?? '#999'
    })),
    contact: {
      id: r.id,
      fullName: f.ContactName ?? '',
      email: f.ContactEmail ?? '',
      phone: f.ContactPhone ?? ''
    }
  }
}

// Time formatting helpers
const dtf = new Intl.DateTimeFormat('en-GB', { dateStyle: 'short', timeStyle: 'short' })
export const formatAppointmentTime = (iso: string) => dtf.format(new Date(iso))

export const getTimeUntilAppointment = (iso: string): string => {
  const now = Date.now();
  const appointmentTime = new Date(iso).getTime();
  const diffMs = appointmentTime - now;
  
  if (diffMs < 0) return '';
  
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffDays > 0) return `${diffDays} days`;
  if (diffHours > 0) return `${diffHours} hours`;
  return 'Soon';
};

// Field schemas
export interface AgentFields {
  Name: string
  ThemeColor?: string
}

export interface AppointmentFields {
  Address: string
  Date?: string         // ISO
  Status?: string
  Cancelled?: boolean
  ContactName?: string
  ContactEmail?: string
  ContactPhone?: string
  Agents?: string[]     // linked Agent record ids
}

// Records (Airtable)
export type AgentRecord = { id: string; fields: AgentFields; createdTime?: string }
export type AppointmentRecord = { id: string; fields: AppointmentFields; createdTime?: string }

// Filters
export type StatusFilter = 'upcoming' | 'completed' | 'cancelled' | 'all'
export interface AppointmentFilters {
  q: string
  status: StatusFilter
  agentIds: string[]
  dateFrom?: string
  dateTo?: string
}

// Pagination
export interface PaginationState {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

// UI State for listing
export interface AppointmentListState {
  appointments: Appointment[]
  agents: Agent[]
  filters: AppointmentFilters
  pagination: PaginationState
  loading: boolean
  error: string | null
}

// Helpers to build Airtable formula
const esc = (s: string) => s.replace(/"/g, '\\"')

export function buildFilterFormula(f: AppointmentFilters) {
  const parts: string[] = []

  // Status: Airtable tarafında "Upcoming/Completed/Cancelled",
  // case-insensitive search
  if (f.status && f.status !== 'all') {
    parts.push(`LOWER({Status})="${f.status}"`)
  }

  // Date range (optional)
  if (f.dateFrom) parts.push(`IS_AFTER({Date}, DATETIME_PARSE("${esc(f.dateFrom)}"))`)
  if (f.dateTo)   parts.push(`IS_BEFORE({Date}, DATETIME_PARSE("${esc(f.dateTo)}"))`)

  // Free search
  if (f.q?.trim()) {
    const q = esc(f.q.trim().toLowerCase())
    parts.push(`FIND("${q}", LOWER({Address}&" "&{ContactName}&" "&{ContactEmail}&" "&{ContactPhone}))>0`)
  }

  // Agent filter
  if (f.agentIds?.length) {
    const ors = f.agentIds.map(id => `FIND("${id}", ARRAYJOIN({Agents}))>0`)
    parts.push(`OR(${ors.join(',')})`)
  }

  return parts.length ? `AND(${parts.join(',')})` : undefined
}
