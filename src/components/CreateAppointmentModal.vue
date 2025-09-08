<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    @click="closeModal"
  >
    <div class="bg-gray-100 rounded-lg shadow-xl w-full max-w-md mx-4" @click.stop>
      <!-- Header -->
      <div class="flex items-center justify-center p-6 border-b border-gray-200">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
            <svg
              class="w-5 h-5 text-pink-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
          </div>
          <h2 class="text-xl font-semibold text-gray-900">Create an Appointment</h2>
        </div>
      </div>

      <!-- Form -->
      <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
        <!-- Search Contact -->
        <div>
          <div class="relative">
            <input
              v-model="searchQuery"
              @input="searchContacts"
              type="text"
              placeholder="Search"
              class="w-full px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              :class="{ 'border-red-500': errors.contact }"
            />
            <button
              type="button"
              class="absolute right-0 top-0 h-full w-10 bg-black text-white rounded-r-md flex items-center justify-center hover:bg-gray-800"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>

          <!-- Contact Search Results -->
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

          <!-- Selected Contact -->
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

        <!-- Address -->
        <div>
          <div class="relative">
            <input
              v-model="form.address"
              type="text"
              placeholder="Address"
              class="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              :class="{ 'border-red-500': errors.address }"
            />
            <div class="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <svg
                class="w-4 h-4 text-gray-500"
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

        <!-- Agent Selection -->
        <div>
          <div class="relative">
            <button
              type="button"
              @click="toggleAgentDropdown"
              class="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md text-left focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              :class="{ 'border-red-500': errors.agents }"
            >
              <span v-if="selectedAgents.length === 0" class="text-gray-500">Select Agent(s)</span>
              <span v-else class="text-gray-900"
                >{{ selectedAgents.length }} agent(s) selected</span
              >
            </button>
            <div class="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <svg
                class="w-4 h-4 text-gray-500"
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

          <!-- Agent Dropdown -->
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

          <!-- Selected Agents Display -->
          <div v-if="selectedAgents.length > 0" class="mt-2">
            <!-- Show first 6 agents as bubbles -->
            <div class="flex flex-wrap gap-2 mb-2">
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

            <!-- Show remaining count if more than 6 -->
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

            <!-- Show all agents when expanded -->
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

        <!-- Appointment Date -->
        <div>
          <div class="relative">
            <input
              v-model="form.appointmentDate"
              type="datetime-local"
              class="w-full pl-3 pr-10 pt-3 pb-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 bg-white hover:border-gray-400 transition-colors shadow-sm [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:w-5 [&::-webkit-calendar-picker-indicator]:h-5 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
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

        <!-- Action Buttons -->
        <div class="flex justify-end gap-3 pt-4">
          <button
            type="button"
            @click="closeModal"
            class="px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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

// Form state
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

// Validation errors
const errors = ref<Errors>({})

// Computed
const availableAgents = computed(() => agentsStore.agentList || [])

// Methods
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
  // Clear previous timeout
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }

  // Set new timeout for debounced search
  searchTimeout.value = setTimeout(async () => {
    if (searchQuery.value.trim().length < 2) {
      searchResults.value = []
      return
    }

    try {
      // Search contacts from existing appointments
      const appointments = appointmentsStore.items || []
      const uniqueContacts = new Map<string, Contact>()

      appointments.forEach((appointment) => {
        const contact = appointment.contact
        // Use fullName + email as unique key since IDs might be the same
        const uniqueKey = `${contact.fullName}-${contact.email}`

        if (!uniqueContacts.has(uniqueKey)) {
          uniqueContacts.set(uniqueKey, contact)
        }
      })

      const allContacts = Array.from(uniqueContacts.values())
      const query = searchQuery.value.toLowerCase()

      const filteredContacts = allContacts.filter(
        (contact) =>
          contact.fullName.toLowerCase().includes(query) ||
          contact.email.toLowerCase().includes(query) ||
          contact.phone.includes(query),
      )

      searchResults.value = filteredContacts
    } catch (error) {
      console.error('Error searching contacts:', error)
      searchResults.value = []
    }
  }, 300) // 300ms debounce
}

function selectContact(contact: Contact) {
  selectedContact.value = contact
  searchQuery.value = contact.fullName
  searchResults.value = []
  // Clear contact error when contact is selected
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

  // Contact validation
  if (!selectedContact.value) {
    errors.value.contact = 'Please select a contact'
    isValid = false
  } else {
    // Clear contact error if contact is selected
    errors.value.contact = undefined
  }

  // Address validation
  if (!form.value.address.trim()) {
    errors.value.address = 'Address is required'
    isValid = false
  } else if (form.value.address.trim().length < 5) {
    errors.value.address = 'Address must be at least 5 characters'
    isValid = false
  }

  // Agents validation
  if (selectedAgents.value.length === 0) {
    errors.value.agents = 'Please select at least one agent'
    isValid = false
  }

  // Appointment date validation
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

    // Prepare appointment data for Airtable using correct field names
    const appointmentData = {
      appointment_address: form.value.address,
      appointment_date: form.value.appointmentDate,
      is_cancelled: false,
    }

    console.log('Creating appointment with data:', appointmentData)

    // Call Airtable API
    const result = await createAirtableAppointment(appointmentData)
    console.log('Appointment created successfully:', result)

    // Reset form
    resetForm()

    // Emit events
    emit('created')
    emit('close')
  } catch (error) {
    console.error('Error creating appointment:', error)
    // You could show an error message to the user here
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

// Watch for modal close
watch(
  () => props.isOpen,
  (isOpen) => {
    if (!isOpen) {
      resetForm()
    }
  },
)

// Load agents on mount
onMounted(() => {
  agentsStore.fetchAgents()
})

// Cleanup timeout on unmount
onUnmounted(() => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }
})
</script>
