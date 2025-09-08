import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { listAirtableAgents, type AgentFields } from '@/services/appointments.service'
import type { Agent, AgentRecord } from '@/types/appointments'

const create = async (table: string, fields: any) => {
  throw new Error('Create function not implemented')
}

const update = async (table: string, id: string, fields: any) => {
  throw new Error('Update function not implemented')
}

export const useAgentsStore = defineStore('agents', () => {
  // State
  const agents = ref<AgentRecord[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Computed
  const agentList = computed(() => {
    return agents.value.map((record) => {
      return {
        id: record.id,
        name: `${record.fields.agent_name} ${record.fields.agent_surname}`.trim(),
        themeColor: record.fields.color || '#999',
      }
    })
  })

  const agentIndex = computed(() => {
    const index: Record<string, AgentFields> = {}
    agents.value.forEach((agent) => {
      index[agent.id] = agent.fields
    })
    return index
  })

  const agentById = computed(() => {
    return (id: string) => {
      const record = agents.value.find((agent) => agent.id === id)
      if (!record) return null

      return {
        id: record.id,
        name: `${record.fields.agent_name} ${record.fields.agent_surname}`.trim(),
        themeColor: record.fields.color || '#999',
      }
    }
  })

  // Actions
  async function fetchAgents() {
    loading.value = true
    error.value = null

    try {
      const response = await listAirtableAgents()
      agents.value = response.records.map((record) => ({
        id: record.id,
        fields: record.fields,
        createdTime: record.createdTime,
      }))
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch agents'
      console.error('Error fetching agents:', err)
    } finally {
      loading.value = false
    }
  }

  async function createAgent(agentData: AgentFields) {
    loading.value = true
    error.value = null

    try {
      const newAgent = await create(import.meta.env.VITE_AIRTABLE_TABLE_AGENTS as string, agentData)

      // Add to local state
      agents.value.push(newAgent)

      return newAgent
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to create agent'
      console.error('Error creating agent:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateAgent(id: string, agentData: Partial<AgentFields>) {
    loading.value = true
    error.value = null

    try {
      const updatedAgent = await update(
        import.meta.env.VITE_AIRTABLE_TABLE_AGENTS as string,
        id,
        agentData,
      )

      // Update local state
      const index = agents.value.findIndex((agent) => agent.id === id)
      if (index !== -1) {
        agents.value[index] = updatedAgent
      }

      return updatedAgent
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to update agent'
      console.error('Error updating agent:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  function getAgentInitials(name: string): string {
    return name
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase())
      .join('')
      .slice(0, 2)
  }

  function getAgentColor(id: string): string {
    const agent = agents.value.find((a) => a.id === id)
    return agent?.fields['A color'] || '#999'
  }

  function searchAgents(query: string): Agent[] {
    if (!query.trim()) return agentList.value

    const searchTerm = query.toLowerCase()
    return agentList.value.filter((agent) => agent.name.toLowerCase().includes(searchTerm))
  }

  function clearError() {
    error.value = null
  }

  // Initialize
  async function initialize() {
    await fetchAgents()
  }

  return {
    // State
    agents,
    loading,
    error,

    // Computed
    agentList,
    agentIndex,
    agentById,

    // Actions
    fetchAgents,
    createAgent,
    updateAgent,
    getAgentInitials,
    getAgentColor,
    searchAgents,
    clearError,
    initialize,
  }
})
