export type AirtableRecord<T> = { id: string; fields: T; createdTime: string }
export type AirtableListRes<T> = { records: AirtableRecord<T>[]; offset?: string }

export interface AppointmentFields {
  appointment_id: number
  appointment_address: string
  appointment_date: string
  contact_email: string[]
  contact_id: string[]
  contact_name: string[]
  contact_phone: number[]
  contact_surname: string[]
  agent_id: string[]
  agent_name: string[]
  agent_surname: string[]
  Status?: 'cancelled' | 'upcoming' | 'completed'
}

export interface AgentFields {
  number: number
  agent_name: string
  agent_surname: string
  appointments: string[]
  color: string
}

const API = 'https://api.airtable.com/v0'
const API_KEY =
  (import.meta.env.VITE_AT_API_KEY as string) ||
  'pat5FkTVpyWh0xOu4.aec350cbf54b5700d0765891b57b08f7e7e14888c7d6a1c4aed24cc6a5f1ed38'
const BASE_ID = (import.meta.env.VITE_AT_BASE_ID as string) || 'appXn923123123123123'
const APPOINTMENTS_TABLE = (import.meta.env.VITE_AT_TABLE as string) || 'Appointments'
const AGENTS_TABLE = (import.meta.env.VITE_AT_AGENTS_TABLE as string) || 'Agents'

/** Build Airtable filterByFormula */
function buildFormula(opts: { status?: string; from?: string; to?: string; q?: string }) {
  const parts: string[] = []
  if (opts.status && opts.status !== 'all') {
    console.log('Status filtering disabled - field name unknown:', opts.status)
  }
  if (opts.from) {
    parts.push(`IS_AFTER({appointment_date}, DATETIME_PARSE("${opts.from}", 'YYYY-MM-DDTHH:mm'))`)
  }
  if (opts.to) {
    parts.push(`IS_BEFORE({appointment_date}, DATETIME_PARSE("${opts.to}", 'YYYY-MM-DDTHH:mm'))`)
  }
  if (opts.q) {
    const s = opts.q.replace(/"/g, '\\"')
    parts.push(
      `OR(` +
        `FIND(LOWER("${s}"), LOWER({contact_name})),` +
        `FIND(LOWER("${s}"), LOWER({contact_surname})),` +
        `FIND(LOWER("${s}"), LOWER({contact_email})),` +
        `FIND(LOWER("${s}"), LOWER({appointment_address})),` +
        `FIND("${s}", {contact_phone})` +
        `)`,
    )
  }
  return parts.length ? `AND(${parts.join(',')})` : ''
}

export async function listAirtableAppointments(opts: {
  status?: string
  from?: string
  to?: string
  q?: string
  pageSize?: number
  offset?: string
  view?: string
}) {
  const params = new URLSearchParams()
  if (opts.pageSize) params.set('pageSize', String(opts.pageSize))
  if (opts.view) params.set('view', opts.view)
  const formula = buildFormula(opts)
  if (formula) params.set('filterByFormula', formula)
  if (opts.offset) params.set('offset', opts.offset)
  if (!API_KEY) return { records: [], offset: undefined }

  const res = await fetch(
    `${API}/${BASE_ID}/${encodeURIComponent(APPOINTMENTS_TABLE)}?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${API_KEY}` },
    },
  )

  if (!res.ok) throw new Error(`Airtable ${res.status}`)
  const result = (await res.json()) as AirtableListRes<AppointmentFields>

  return result
}

export async function listAirtableAgents() {
  const res = await fetch(`${API}/${BASE_ID}/${encodeURIComponent(AGENTS_TABLE)}`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  })
  if (!res.ok) throw new Error(`Airtable ${res.status}`)
  return (await res.json()) as AirtableListRes<AgentFields>
}

export async function createAirtableAppointment(fields: AppointmentFields) {
  if (!API_KEY) throw new Error('API key not configured')

  console.log('🔑 API Key (first 10 chars):', API_KEY?.substring(0, 10) + '...')
  console.log('🔑 Base ID:', BASE_ID)
  console.log('🔑 Table name:', APPOINTMENTS_TABLE)
  console.log('🔑 Full URL:', `${API}/${BASE_ID}/${encodeURIComponent(APPOINTMENTS_TABLE)}`)

  // First, let's test if we can access the table at all
  console.log('🧪 Testing table access...')

  try {
    const testRes = await fetch(
      `${API}/${BASE_ID}/${encodeURIComponent(APPOINTMENTS_TABLE)}?maxRecords=1`,
      {
        headers: { Authorization: `Bearer ${API_KEY}` },
      },
    )
    console.log('🧪 Table access test status:', testRes.status)
    if (!testRes.ok) {
      const error = await testRes.json()
      console.error('🧪 Table access error:', error)
    }
  } catch (e) {
    console.error('🧪 Table access exception:', e)
  }

  // Test with minimal data first
  const testData = {
    records: [
      {
        fields: {
          appointment_address: 'Test Address',
          is_cancelled: false,
        },
      },
    ],
  }

  console.log('🧪 Testing with minimal data:', testData)

  const res = await fetch(`${API}/${BASE_ID}/${encodeURIComponent(APPOINTMENTS_TABLE)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(testData),
  })

  if (!res.ok) {
    const error = await res.json()
    throw new Error(`Airtable ${res.status}: ${error.error?.message || 'Unknown error'}`)
  }

  const result = await res.json()
  // Airtable returns { records: [...] }, we need the first record
  return result.records[0] as AirtableRecord<AppointmentFields>
}
