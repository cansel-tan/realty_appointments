import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { list } from '@/api/airtable'
import type { 
  Appointment, 
  AppointmentRecord, 
  AgentRecord,
  AgentFields,
  AppointmentFilters, 
  PaginationState,
  AppointmentListState,
  StatusFilter 
} from '@/types/appointments'
import { toAppointment, buildFilterFormula } from '@/types/appointments'

export const useAppointmentsStore = defineStore('appointments', () => {
  // State
  const appointments = ref<Appointment[]>([])
  const agents = ref<AgentRecord[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  // Filters
  const filters = ref<AppointmentFilters>({
    q: '',
    status: 'all',
    agentIds: [],
    dateFrom: undefined,
    dateTo: undefined
  })
  
  // Pagination
  const pagination = ref<PaginationState>({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0
  })

  // Computed
  const agentIndex = computed(() => {
    const index: Record<string, any> = {}
    agents.value.forEach(agent => {
      index[agent.id] = agent.fields
    })
    return index
  })

  const filteredAppointments = computed(() => {
    return appointments.value.filter(appointment => {
      // Status filter
      if (filters.value.status !== 'all' && appointment.status !== filters.value.status) {
        return false
      }
      
      // Agent filter
      if (filters.value.agentIds.length > 0) {
        const hasMatchingAgent = appointment.agents.some(agent => 
          filters.value.agentIds.includes(agent.id)
        )
        if (!hasMatchingAgent) return false
      }
      
      // Search filter
      if (filters.value.q.trim()) {
        const searchTerm = filters.value.q.toLowerCase()
        const searchableText = [
          appointment.address,
          appointment.contact.fullName,
          appointment.contact.email,
          appointment.contact.phone
        ].join(' ').toLowerCase()
        
        if (!searchableText.includes(searchTerm)) return false
      }
      
      return true
    })
  })

  const paginatedAppointments = computed(() => {
    const start = (pagination.value.page - 1) * pagination.value.pageSize
    const end = start + pagination.value.pageSize
    return filteredAppointments.value.slice(start, end)
  })

  // Actions
  async function fetchAppointments() {
    loading.value = true
    error.value = null
    
    try {
      const formula = buildFilterFormula(filters.value)
      const params: Record<string, any> = {
        pageSize: 100, // Airtable max
        sort: [{ field: 'Date', direction: 'desc' }]
      }
      
      if (formula) {
        params.filterByFormula = formula
      }
      
      const response = await list<AppointmentRecord>(
        import.meta.env.VITE_AIRTABLE_TABLE_APPOINTMENTS as string,
        params
      )
      
      appointments.value = response.records.map(record => 
        toAppointment(record as any, agentIndex.value)
      )
      
      // Update pagination
      pagination.value.total = appointments.value.length
      pagination.value.totalPages = Math.ceil(appointments.value.length / pagination.value.pageSize)
      
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch appointments'
      console.error('Error fetching appointments:', err)
    } finally {
      loading.value = false
    }
  }

  async function fetchAgents() {
    try {
      const response = await list<AgentFields>(
        import.meta.env.VITE_AIRTABLE_TABLE_AGENCIES as string
      )
      agents.value = response.records
    } catch (err) {
      console.error('Error fetching agents:', err)
    }
  }

  function setFilters(newFilters: Partial<AppointmentFilters>) {
    filters.value = { ...filters.value, ...newFilters }
    pagination.value.page = 1 // Reset to first page when filters change
  }

  function setStatus(status: StatusFilter) {
    filters.value.status = status
    pagination.value.page = 1
  }

  function setSearch(query: string) {
    filters.value.q = query
    pagination.value.page = 1
  }

  function setAgentFilter(agentIds: string[]) {
    filters.value.agentIds = agentIds
    pagination.value.page = 1
  }

  function setDateRange(dateFrom?: string, dateTo?: string) {
    filters.value.dateFrom = dateFrom
    filters.value.dateTo = dateTo
    pagination.value.page = 1
  }

  function setPage(page: number) {
    if (page >= 1 && page <= pagination.value.totalPages) {
      pagination.value.page = page
    }
  }

  function nextPage() {
    if (pagination.value.page < pagination.value.totalPages) {
      pagination.value.page++
    }
  }

  function prevPage() {
    if (pagination.value.page > 1) {
      pagination.value.page--
    }
  }

  // Initialize
  async function initialize() {
    await Promise.all([
      fetchAgents(),
      fetchAppointments()
    ])
  }

  return {
    // State
    appointments,
    agents,
    loading,
    error,
    filters,
    pagination,
    
    // Computed
    agentIndex,
    filteredAppointments,
    paginatedAppointments,
    
    // Actions
    fetchAppointments,
    fetchAgents,
    setFilters,
    setStatus,
    setSearch,
    setAgentFilter,
    setDateRange,
    setPage,
    nextPage,
    prevPage,
    initialize
  }
})
