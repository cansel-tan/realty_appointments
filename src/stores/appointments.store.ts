import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import {
  listAirtableAppointments,
  type AppointmentFields,
  type AirtableRecord,
} from '../services/appointments.service'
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

const mapRec = (r: AirtableRecord<AppointmentFields>): Appointment => ({
  id: r.id,
  contact: {
    fullName: `${r.fields.contact_name[0] || ''} ${r.fields.contact_surname[0] || ''}`.trim(),
    email: r.fields.contact_email[0] || '',
    phone: String(r.fields.contact_phone[0] || ''),
  },
  address: r.fields.appointment_address,
  status: r.fields.Status || 'upcoming',
  dateISO: r.fields.appointment_date,
  agents: (r.fields.agent_id || []).map((id, index) => ({
    id: id,
    name: `${r.fields.agent_name[index] || ''} ${r.fields.agent_surname[index] || ''}`.trim(),
    themeColor: colorFor(id),
  })),
})

export const useAppointmentsStore = defineStore('appointments', () => {
  const agentsStore = useAgentsStore()

  const items = ref<Appointment[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const pagination = ref({
    page: 1,
    pageSize: 10,
    totalPages: 1,
    airtableOffset: '' as string | undefined,
  })
  const filters = ref({
    q: '',
    status: 'all',
    from: undefined as string | undefined,
    to: undefined as string | undefined,
    agentIds: [] as string[],
    agentNames: [] as string[], // Store agent names for filtering
  })

  const paginatedAppointments = computed(() => items.value)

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
    // Also store agent names for filtering
    filters.value.agentNames = agentIds
      .map((id) => {
        const agentData = agentsStore.agentById(id)
        return agentData?.name || ''
      })
      .filter((name) => name)
  }
  function setPage(p: number) {
    pagination.value.page = p
    fetchAppointments()
  }

  async function fetchAppointments() {
    loading.value = true
    error.value = null
    try {
      console.log('Fetching appointments with filters:', filters.value)

      // Reset pagination when filters change
      pagination.value.page = 1
      pagination.value.airtableOffset = undefined

      const res = await listAirtableAppointments({
        status: filters.value.status,
        from: filters.value.from,
        to: filters.value.to,
        q: filters.value.q,
        pageSize: pagination.value.pageSize,
        offset: pagination.value.airtableOffset,
      })

      let filteredItems = res.records.map((record) => {
        const appointment = mapRec(record)
        // Resolve agent names from agents store
        appointment.agents = appointment.agents.map((agent) => {
          const agentData = agentsStore.agentById(agent.id)
          return {
            ...agent,
            name: agentData?.name || agent.name,
            themeColor: agentData?.themeColor || agent.themeColor,
          }
        })
        return appointment
      })

      // Apply frontend filtering
      if (filters.value.agentNames.length > 0) {
        filteredItems = filteredItems.filter((appointment) =>
          appointment.agents.some((agent) => {
            return filters.value.agentNames.some((selectedName) => {
              const agentInitials = getAgentInitials(agent.name)
              const selectedInitials = getAgentInitials(selectedName)
              return agentInitials === selectedInitials
            })
          }),
        )
      }

      if (filters.value.status && filters.value.status !== 'all') {
        filteredItems = filteredItems.filter(
          (appointment) => appointment.status === filters.value.status,
        )
      }

      items.value = filteredItems

      pagination.value.totalPages = res.offset ? pagination.value.page + 1 : pagination.value.page
      pagination.value.airtableOffset = res.offset
    } catch (e: any) {
      error.value = e.message ?? 'Unknown error'
    } finally {
      loading.value = false
    }
  }
  function nextPage() {
    if (pagination.value.airtableOffset) setPage(pagination.value.page + 1)
  }
  function prevPage() {
    // For now, previous page can be disabled in UI.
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
