import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { listAirtableAppointments, type AirtableRecord } from '../services/appointments.service'
import { type AppointmentFields } from '../types/appointments'
import { useAgentsStore } from './agents.store'

export interface Appointment {
  id: string
  contact: { fullName: string; email: string; phone: string }
  address: string
  status: 'cancelled' | 'upcoming' | 'completed'
  dateISO: string
  agents: { id: string; name: string; themeColor: string }[]
}

const COLORS = [
  '#F59E0B',
  '#10B981',
  '#3B82F6',
  '#8B5CF6',
  '#F97316',
  '#E11D48',
  '#0EA5E9',
  '#A855F7',
]
const colorFor = (s: string) =>
  COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length]

const getAgentInitials = (name: string): string => {
  return name
    .split(' ')
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2)
}

const mapRec = (r: AirtableRecord<AppointmentFields>): Appointment => {
  const now = Date.now()
  const appointmentTime = r.fields.appointment_date
    ? new Date(r.fields.appointment_date).getTime()
    : now
  let status: 'cancelled' | 'upcoming' | 'completed' = 'upcoming'

  if (r.fields.is_cancelled) {
    status = 'cancelled'
  } else if (appointmentTime < now) {
    status = 'completed'
  } else {
    status = 'upcoming'
  }

  const contactName = Array.isArray(r.fields.contact_name)
    ? r.fields.contact_name[0]
    : r.fields.contact_name
  const contactSurname = Array.isArray(r.fields.contact_surname)
    ? r.fields.contact_surname[0]
    : r.fields.contact_surname
  const contactEmail = Array.isArray(r.fields.contact_email)
    ? r.fields.contact_email[0]
    : r.fields.contact_email
  const contactPhone = Array.isArray(r.fields.contact_phone)
    ? r.fields.contact_phone[0]
    : r.fields.contact_phone

  return {
    id: r.id,
    contact: {
      fullName: `${contactName || ''} ${contactSurname || ''}`.trim(),
      email: contactEmail || '',
      phone: String(contactPhone || ''),
    },
    address: r.fields.appointment_address || '',
    status,
    dateISO: r.fields.appointment_date || '',
    agents: (r.fields.agent_id || []).map((id: string, index: number) => {
      const agentName = Array.isArray(r.fields.agent_name)
        ? r.fields.agent_name[index]
        : r.fields.agent_name
      const agentSurname = Array.isArray(r.fields.agent_surname)
        ? r.fields.agent_surname[index]
        : r.fields.agent_surname
      return {
        id: id,
        name: `${agentName || ''} ${agentSurname || ''}`.trim(),
        themeColor: '#999',
      }
    }),
  }
}

export const useAppointmentsStore = defineStore('appointments', () => {
  const agentsStore = useAgentsStore()

  const items = ref<Appointment[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const pagination = ref({
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
    airtableOffset: '' as string | undefined,
  })
  const filters = ref({
    q: '',
    status: 'all',
    from: undefined as string | undefined,
    to: undefined as string | undefined,
    agentIds: [] as string[],
  })

  const paginatedAppointments = computed(() => {
    const start = (pagination.value.page - 1) * pagination.value.pageSize
    const end = start + pagination.value.pageSize
    return items.value.slice(start, end)
  })

  function setSearch(q: string) {
    filters.value.q = q
  }
  function setStatus(st: string) {
    filters.value.status = st
  }
  function setDateRange(from?: string, to?: string) {
    filters.value.from = from
    filters.value.to = to
  }
  function setAgentFilter(agentIds: string[]) {
    filters.value.agentIds = agentIds
  }
  function setPage(p: number) {
    pagination.value.page = p
  }

  async function fetchAppointments() {
    loading.value = true
    error.value = null
    try {
      // Reset pagination
      pagination.value.page = 1
      pagination.value.airtableOffset = undefined

      const res = await listAirtableAppointments({
        status: filters.value.status,
        from: filters.value.from,
        to: filters.value.to,
        offset: pagination.value.airtableOffset,
      })

      let filteredItems = res.records.map((record) => {
        const appointment = mapRec(record)
        appointment.agents = appointment.agents.map((agent) => {
          const agentData = agentsStore.agentById(agent.id)
          return {
            ...agent,
            id: agentData?.id || agent.id,
            name: agentData?.name || agent.name,
            themeColor: agentData?.themeColor || '#999',
          }
        })
        return appointment
      })

      if (filters.value.agentIds.length > 0) {
        filteredItems = filteredItems.filter((appointment) =>
          appointment.agents.some((agent) => {
            return filters.value.agentIds.includes(agent.id)
          }),
        )
      }

      if (filters.value.status && filters.value.status !== 'all') {
        filteredItems = filteredItems.filter((appointment) => {
          const now = Date.now()
          const appointmentTime = new Date(appointment.dateISO).getTime()

          switch (filters.value.status) {
            case 'cancelled':
              return appointment.status === 'cancelled'
            case 'upcoming':
              return appointment.status !== 'cancelled' && appointmentTime > now
            case 'completed':
              return appointment.status !== 'cancelled' && appointmentTime <= now
            default:
              return true
          }
        })
      }

      // search filtering (case insensitive)
      if (filters.value.q.trim()) {
        const searchTerm = filters.value.q.toLowerCase().trim()
        filteredItems = filteredItems.filter((appointment) => {
          const fullName = appointment.contact.fullName.toLowerCase()
          const email = appointment.contact.email.toLowerCase()
          const phone = appointment.contact.phone.toString()
          const address = appointment.address.toLowerCase()

          return (
            fullName.includes(searchTerm) ||
            email.includes(searchTerm) ||
            phone.includes(searchTerm) ||
            address.includes(searchTerm)
          )
        })
      }

      // from newest to oldest date
      filteredItems.sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime())

      items.value = filteredItems

      pagination.value.totalItems = filteredItems.length
      pagination.value.totalPages = Math.ceil(filteredItems.length / pagination.value.pageSize)
      pagination.value.airtableOffset = res.offset
    } catch (e: any) {
      error.value = e.message ?? 'Unknown error'
    } finally {
      loading.value = false
    }
  }
  function nextPage() {
    if (pagination.value.page < pagination.value.totalPages) {
      setPage(pagination.value.page + 1)
    }
  }
  function prevPage() {
    if (pagination.value.page > 1) {
      setPage(pagination.value.page - 1)
    }
  }
  function initialize() {
    return fetchAppointments()
  }

  return {
    // State
    items,
    loading,
    error,
    pagination,
    filters,

    // Computed
    paginatedAppointments,

    // Actions
    setSearch,
    setStatus,
    setDateRange,
    setAgentFilter,
    setPage,
    fetchAppointments,
    nextPage,
    prevPage,
    initialize,
  }
})
