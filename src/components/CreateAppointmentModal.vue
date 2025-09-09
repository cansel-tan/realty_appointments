<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    @click="closeModal"
  >
    <div
      class="bg-white rounded-lg shadow-xl w-full max-w-md mx-auto max-h-[90vh] overflow-y-auto"
      @click.stop
    >
      <div class="flex items-center justify-center p-4 border-b border-gray-200 relative">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 flex items-center justify-center shadow-sm">
            <svg
              class="w-6 h-6 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                class="text-gray-500"
              />
            </svg>
          </div>
          <h2 class="text-lg font-semibold text-gray-900">Create An Appointment</h2>
        </div>
        <button
          @click="closeModal"
          class="absolute right-4 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-300 transition-colors shadow-sm"
        >
          <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="p-4 space-y-4">
        <div>
          <div class="flex">
            <input
              v-model="searchQuery"
              @input="searchContacts"
              type="text"
              placeholder="Search"
              class="flex-1 px-3 py-3 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-base"
              :class="{ 'border-red-500': errors.contact }"
            />
            <button
              type="button"
              class="px-4 py-3 bg-black text-white rounded-r-lg flex items-center justify-center hover:bg-gray-800 transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>

          <div
            v-if="searchResults.length > 0"
            class="mt-2 max-h-40 overflow-y-auto border border-gray-200 rounded-md"
          >
            <div
              v-for="contact in searchResults"
              :key="contact.id"
              @click="selectContact(contact)"
              class="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
            >
              <div class="font-medium text-sm">{{ contact.fullName }}</div>
              <div class="text-xs text-gray-600">{{ contact.email }}</div>
            </div>
          </div>

          <div v-if="selectedContact" class="mt-2 p-2 bg-pink-50 rounded-md">
            <div class="flex items-center justify-between">
              <div>
                <div class="font-medium text-sm">{{ selectedContact.fullName }}</div>
                <div class="text-xs text-gray-600">{{ selectedContact.email }}</div>
              </div>
              <button type="button" @click="clearContact" class="text-gray-400 hover:text-gray-600">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          <p v-if="errors.contact" class="mt-1 text-sm text-red-600">{{ errors.contact }}</p>
        </div>

        <div>
          <div class="relative">
            <input
              v-model="form.address"
              type="text"
              placeholder="Address"
              class="w-full px-3 py-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-base"
              :class="{ 'border-red-500': errors.address }"
            />
            <div class="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <svg
                class="w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0a1 1 0 01-1-1"
                />
              </svg>
            </div>
          </div>
          <p v-if="errors.address" class="mt-1 text-sm text-red-600">{{ errors.address }}</p>
        </div>

        <div>
          <div class="relative">
            <button
              type="button"
              @click="toggleAgentDropdown"
              class="w-full px-3 py-3 pr-10 border border-gray-300 rounded-lg text-left focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-base"
              :class="{ 'border-red-500': errors.agents }"
            >
              <span v-if="selectedAgents.length === 0" class="text-gray-500">Select Agent(s)</span>
              <span v-else class="text-gray-900"
                >{{ selectedAgents.length }} agent(s) selected</span
              >
            </button>
            <div class="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <svg
                class="w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>

          <div
            v-if="showAgentDropdown"
            class="mt-2 max-h-40 overflow-y-auto border border-gray-200 rounded-md"
          >
            <div
              v-for="agent in availableAgents"
              :key="agent.id"
              @click="toggleAgent(agent.id)"
              class="px-3 py-2 hover:bg-gray-50 cursor-pointer flex items-center justify-between"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                  :style="{ backgroundColor: agent.themeColor }"
                >
                  {{ getAgentInitials(agent.name) }}
                </div>
                <span class="text-sm">{{ agent.name }}</span>
              </div>
              <div v-if="selectedAgents.includes(agent.id)" class="text-pink-600">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clip-rule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div v-if="selectedAgents.length > 0" class="mt-3">
            <div class="flex flex-wrap gap-2 mb-3">
              <div
                v-for="agentId in selectedAgents.slice(0, 6)"
                :key="agentId"
                class="flex items-center gap-2 px-3 py-2 bg-pink-100 rounded-full text-sm"
              >
                <div
                  class="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                  :style="{ backgroundColor: getAgentById(agentId)?.themeColor || '#999' }"
                >
                  {{ getAgentInitials(getAgentById(agentId)?.name || '') }}
                </div>
                <span class="font-medium text-gray-800">{{
                  getAgentById(agentId)?.name || ''
                }}</span>
                <button
                  type="button"
                  @click="removeAgent(agentId)"
                  class="text-gray-400 hover:text-gray-600 ml-1"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div
              v-if="selectedAgents.length > 6"
              class="text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg"
            >
              +{{ selectedAgents.length - 6 }} more agent(s) selected
              <button
                type="button"
                @click="showAllSelectedAgents = !showAllSelectedAgents"
                class="ml-2 text-pink-600 hover:text-pink-700 font-medium"
              >
                {{ showAllSelectedAgents ? 'Hide' : 'Show all' }}
              </button>
            </div>

            <div
              v-if="showAllSelectedAgents && selectedAgents.length > 6"
              class="mt-2 flex flex-wrap gap-2"
            >
              <div
                v-for="agentId in selectedAgents.slice(6)"
                :key="agentId"
                class="flex items-center gap-2 px-3 py-2 bg-pink-100 rounded-full text-sm"
              >
                <div
                  class="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                  :style="{ backgroundColor: getAgentById(agentId)?.themeColor || '#999' }"
                >
                  {{ getAgentInitials(getAgentById(agentId)?.name || '') }}
                </div>
                <span class="font-medium">{{ getAgentById(agentId)?.name || '' }}</span>
                <button
                  type="button"
                  @click="removeAgent(agentId)"
                  class="text-gray-400 hover:text-gray-600 ml-1"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <p v-if="errors.agents" class="mt-1 text-sm text-red-600">{{ errors.agents }}</p>
        </div>

        <div>
          <div class="relative">
            <input
              v-model="form.appointmentDate"
              type="datetime-local"
              class="w-full px-3 py-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 bg-white hover:border-gray-400 transition-colors shadow-sm text-base [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:w-5 [&::-webkit-calendar-picker-indicator]:h-5 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
              :class="{ 'border-red-500': errors.appointmentDate }"
            />
            <div class="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <svg
                class="w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          </div>
          <p v-if="errors.appointmentDate" class="mt-1 text-sm text-red-600">
            {{ errors.appointmentDate }}
          </p>
        </div>

        <div class="flex flex-col sm:flex-row gap-3 pt-4 justify-end">
          <button
            type="button"
            @click="closeModal"
            class="w-full sm:w-auto px-4 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors text-base font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="w-full sm:w-auto px-4 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-base font-medium"
          >
            {{ isSubmitting ? 'Creating...' : 'Create' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useAgentsStore } from '@/stores/agents.store'
import { useAppointmentsStore } from '@/stores/appointments.store'
import { useContactsStore } from '@/stores/contacts.store'
import { createAirtableAppointment } from '@/services/appointments.service'

interface Contact {
  id: string
  fullName: string
  email: string
  phone: string
}

interface Agent {
  id: string
  name: string
  themeColor: string
}

interface FormData {
  address: string
  appointmentDate: string
}

interface Errors {
  contact?: string
  address?: string
  agents?: string
  appointmentDate?: string
}

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  close: []
  created: []
}>()

const agentsStore = useAgentsStore()
const appointmentsStore = useAppointmentsStore()
const contactsStore = useContactsStore()

const form = ref<FormData>({
  address: '',
  appointmentDate: '',
})

const selectedContact = ref<Contact | null>(null)
const selectedAgents = ref<string[]>([])
const searchQuery = ref('')
const searchResults = ref<Contact[]>([])
const showAgentDropdown = ref(false)
const showAllSelectedAgents = ref(false)
const isSubmitting = ref(false)
const searchTimeout = ref<NodeJS.Timeout | null>(null)

const errors = ref<Errors>({})

const availableAgents = computed(() => agentsStore.agentList || [])

function getAgentInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2)
}

function getAgentById(id: string): Agent | undefined {
  return agentsStore.agentById(id)
}

function searchContacts() {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }

  searchTimeout.value = setTimeout(async () => {
    if (searchQuery.value.trim().length < 2) {
      searchResults.value = []
      return
    }

    try {
      console.log('Searching for:', searchQuery.value)
      console.log('Contacts store contacts:', contactsStore.contacts)
      console.log('Contacts store loading:', contactsStore.loading)

      const filteredContacts = contactsStore.searchContacts(searchQuery.value)
      console.log('Filtered contacts:', filteredContacts)
      searchResults.value = filteredContacts
    } catch (error) {
      console.error('Error searching contacts:', error)
      searchResults.value = []
    }
  }, 300)
}

function selectContact(contact: Contact) {
  selectedContact.value = contact
  searchQuery.value = contact.fullName
  searchResults.value = []
  if (errors.value.contact) {
    errors.value.contact = undefined
  }
}

function clearContact() {
  selectedContact.value = null
  searchQuery.value = ''
  searchResults.value = []
}

function toggleAgentDropdown() {
  showAgentDropdown.value = !showAgentDropdown.value
}

function toggleAgent(agentId: string) {
  const index = selectedAgents.value.indexOf(agentId)
  if (index > -1) {
    selectedAgents.value.splice(index, 1)
  } else {
    selectedAgents.value.push(agentId)
  }
}

function removeAgent(agentId: string) {
  const index = selectedAgents.value.indexOf(agentId)
  if (index > -1) {
    selectedAgents.value.splice(index, 1)
  }
}

function validateForm(): boolean {
  errors.value = {}
  let isValid = true

  if (!selectedContact.value) {
    errors.value.contact = 'Please select a contact'
    isValid = false
  } else {
    errors.value.contact = undefined
  }

  if (!form.value.address.trim()) {
    errors.value.address = 'Address is required'
    isValid = false
  } else if (form.value.address.trim().length < 5) {
    errors.value.address = 'Address must be at least 5 characters'
    isValid = false
  }

  if (selectedAgents.value.length === 0) {
    errors.value.agents = 'Please select at least one agent'
    isValid = false
  }

  if (!form.value.appointmentDate) {
    errors.value.appointmentDate = 'Appointment date is required'
    isValid = false
  } else {
    const selectedDate = new Date(form.value.appointmentDate)
    const now = new Date()
    if (selectedDate <= now) {
      errors.value.appointmentDate = 'Appointment date must be in the future'
      isValid = false
    }
  }

  return isValid
}

async function handleSubmit() {
  if (!validateForm()) {
    return
  }

  isSubmitting.value = true

  try {
    if (!selectedContact.value) {
      throw new Error('No contact selected')
    }

    const localDate = new Date(form.value.appointmentDate)
    const appointmentISO = localDate.toISOString()

    const appointmentData = {
      appointment_address: form.value.address,
      appointment_date: appointmentISO,
      is_cancelled: false,
      contact_id: [selectedContact.value.id],
      agent_id: selectedAgents.value,
    }

    console.log('Creating appointment with data:', appointmentData)

    const result = await createAirtableAppointment(appointmentData)
    console.log('Appointment created successfully:', result)

    resetForm()

    emit('created')
    emit('close')
  } catch (error) {
    console.error('Error creating appointment:', error)

    alert(`Error creating appointment: ${error instanceof Error ? error.message : 'Unknown error'}`)
  } finally {
    isSubmitting.value = false
  }
}

function resetForm() {
  form.value = {
    address: '',
    appointmentDate: '',
  }
  selectedContact.value = null
  selectedAgents.value = []
  searchQuery.value = ''
  searchResults.value = []
  showAgentDropdown.value = false
  showAllSelectedAgents.value = false
  errors.value = {}
}

function closeModal() {
  resetForm()
  emit('close')
}

watch(
  () => props.isOpen,
  (isOpen) => {
    if (!isOpen) {
      resetForm()
    }
  },
)

onMounted(() => {
  agentsStore.fetchAgents()
  contactsStore.fetchContacts()
})

onUnmounted(() => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }
})
</script>
