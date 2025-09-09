export type Agent = { id: string; name: string; themeColor: string }
export type Contact = {
  id: string
  fullName: string
  email: string
  phone: string
}
export type AppointmentStatus = 'cancelled' | 'upcoming' | 'completed'
export type Appointment = {
  id: string
  address: string
  dateISO: string
  status: AppointmentStatus
  agents: Agent[]
  contact: Contact
  contact_id?: string[] // Add contact_id field
}
export const isUpcoming = (iso: string) => Date.now() < new Date(iso).getTime()
export const isCompleted = (iso: string) => Date.now() > new Date(iso).getTime()

export const getAppointmentStatus = (dateISO: string, cancelled: boolean): AppointmentStatus => {
  if (cancelled) return 'cancelled'
  return isUpcoming(dateISO) ? 'upcoming' : 'completed'
}

export const normalizeStatus = (
  s?: string,
  dateISO?: string,
  cancelled?: boolean,
): AppointmentStatus => {
  if (!dateISO) return 'upcoming'
  return getAppointmentStatus(dateISO, !!cancelled)
}

export function toAppointment(
  r: AppointmentRecord,
  agentIndex: Record<string, AgentFields> = {},
): Appointment {
  const f = r.fields
  const status = normalizeStatus(undefined, f.appointment_date, f.is_cancelled)

  const contactName = Array.isArray(f.contact_name) ? f.contact_name[0] : f.contact_name
  const contactSurname = Array.isArray(f.contact_surname) ? f.contact_surname[0] : f.contact_surname
  const contactEmail = Array.isArray(f.contact_email) ? f.contact_email[0] : f.contact_email
  const contactPhone = Array.isArray(f.contact_phone) ? f.contact_phone[0] : f.contact_phone

  const cleanContactName = contactName?.replace(/\n/g, '').trim() || ''
  const cleanContactSurname = contactSurname?.replace(/\n/g, '').trim() || ''

  return {
    id: r.id,
    address: f.appointment_address ?? '',
    dateISO: f.appointment_date ?? '',
    status,
    agents: (f.agent_id ?? []).map((id) => ({
      id,
      name: `${agentIndex[id]?.agent_name ?? ''} ${agentIndex[id]?.agent_surname ?? ''}`.trim(),
      themeColor: agentIndex[id]?.color ?? '#999',
    })),
    contact: {
      id: r.id,
      fullName: `${cleanContactName} ${cleanContactSurname}`.trim() || 'Contact Name',
      email: contactEmail ?? 'contact@example.com',
      phone: contactPhone?.toString() ?? '000-000-0000',
    },
    contact_id: f.contact_id ?? [], // Add contact_id from Airtable
  }
}

const dtf = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/Istanbul',
})
export const formatAppointmentTime = (iso: string) => {
  if (!iso) return ''
  const date = new Date(iso)
  if (isNaN(date.getTime())) return ''
  return dtf.format(date).replace(',', '')
}

export const getTimeUntilAppointment = (iso: string): string => {
  const now = Date.now()
  const appointmentTime = new Date(iso).getTime()
  const diffMs = appointmentTime - now

  if (diffMs < 0) return ''

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffHours / 24)

  if (diffDays > 0) return `${diffDays} days`
  if (diffHours > 0) return `${diffHours} hours`
  return 'Soon'
}

export interface AgentFields {
  number: number
  agent_name: string
  agent_surname: string
  color: string
  appointments?: string[]
}

export interface AppointmentFields {
  appointment_id?: number
  appointment_address: string
  appointment_date?: string
  is_cancelled?: boolean
  contact_id?: string[]
  contact_name?: string | string[]
  contact_surname?: string | string[]
  contact_email?: string | string[]
  contact_phone?: number | number[] | string | string[]
  agent_id?: string[]
  agent_name?: string[]
  agent_surname?: string[]
}

export type AgentRecord = { id: string; fields: AgentFields; createdTime?: string }
export type AppointmentRecord = { id: string; fields: AppointmentFields; createdTime?: string }

export type StatusFilter = 'upcoming' | 'completed' | 'cancelled' | 'all'
export interface AppointmentFilters {
  q: string
  status: StatusFilter
  agentIds: string[]
  dateFrom?: string
  dateTo?: string
}

export interface PaginationState {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface AppointmentListState {
  appointments: Appointment[]
  agents: Agent[]
  filters: AppointmentFilters
  pagination: PaginationState
  loading: boolean
  error: string | null
}

const esc = (s: string) => s.replace(/"/g, '\\"')

export function buildFilterFormula(f: AppointmentFilters) {
  const parts: string[] = []

  if (f.status && f.status !== 'all') {
    parts.push(`LOWER({Status})="${f.status}"`)
  }

  if (f.dateFrom) parts.push(`IS_AFTER({Date}, DATETIME_PARSE("${esc(f.dateFrom)}"))`)
  if (f.dateTo) parts.push(`IS_BEFORE({Date}, DATETIME_PARSE("${esc(f.dateTo)}"))`)

  if (f.q?.trim()) {
    const q = esc(f.q.trim().toLowerCase())
    parts.push(
      `FIND("${q}", LOWER({Address}&" "&{ContactName}&" "&{ContactEmail}&" "&{ContactPhone}))>0`,
    )
  }

  if (f.agentIds?.length) {
    const ors = f.agentIds.map((id) => `FIND("${id}", ARRAYJOIN({Agents}))>0`)
    parts.push(`OR(${ors.join(',')})`)
  }

  return parts.length ? `AND(${parts.join(',')})` : undefined
}
