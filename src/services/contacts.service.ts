import type { AirtableRecord } from './appointments.service'

const API_KEY = import.meta.env.VITE_AT_API_KEY
const BASE_ID = import.meta.env.VITE_AT_BASE_ID
const CONTACTS_TABLE = import.meta.env.VITE_AT_CONTACTS_TABLE || 'Contacts'

const API = 'https://api.airtable.com/v0'

export interface ContactListRes {
  records: AirtableRecord<ContactFields>[]
  offset?: string
}

export interface ContactFields {
  contact_id: number
  contact_name: string
  contact_surname: string
  contact_email: string
  contact_phone: number
  appointments?: string[]
}

export async function listAirtableContacts() {
  if (!API_KEY) throw new Error('API key not configured')

  const res = await fetch(`${API}/${BASE_ID}/${encodeURIComponent(CONTACTS_TABLE)}`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  })
  if (!res.ok) throw new Error(`Airtable ${res.status}`)
  return (await res.json()) as ContactListRes
}

export async function createAirtableContact(fields: ContactFields) {
  if (!API_KEY) throw new Error('API key not configured')

  const contactData = {
    records: [
      {
        fields: fields,
      },
    ],
  }

  console.log('Creating contact with data:', contactData)

  const res = await fetch(`${API}/${BASE_ID}/${encodeURIComponent(CONTACTS_TABLE)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(contactData),
  })

  if (!res.ok) {
    const error = await res.json()
    throw new Error(`Airtable ${res.status}: ${error.error?.message || 'Unknown error'}`)
  }

  const result = await res.json()
  return result.records[0] as AirtableRecord<ContactFields>
}
