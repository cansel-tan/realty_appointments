<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    @click="closeModal"
  >
    <div
      class="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-auto max-h-[90vh] overflow-y-auto"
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
          <h2 class="text-lg font-semibold text-gray-900">Edit the Appointment</h2>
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
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-medium text-gray-700">Contact Information</h3>
            <button
              type="button"
              @click="clearContact"
              :disabled="isCompleted"
              class="text-gray-400 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div v-if="selectedContact" class="space-y-2">
            <div class="flex items-center gap-3">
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
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span class="font-medium">{{ selectedContact.fullName }}</span>
            </div>
            <div class="flex items-center gap-3">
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
                  d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <span class="text-sm text-gray-600">{{ selectedContact.email }}</span>
            </div>
            <div class="flex items-center gap-3">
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
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              <span class="text-sm text-gray-600">{{ selectedContact.phone }}</span>
            </div>
          </div>

          <div v-else class="space-y-2">
            <div class="relative">
              <input
                v-model="searchQuery"
                @input="searchContacts"
                type="text"
                placeholder="Search for a contact..."
                :disabled="isCompleted"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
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
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>

            <div
              v-if="searchResults.length > 0"
              class="max-h-32 overflow-y-auto border border-gray-200 rounded-md"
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
          </div>
        </div>

        <div class="bg-gray-50 rounded-lg p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-medium text-gray-700">Address</h3>
            <button
              type="button"
              @click="toggleAddressEdit"
              :disabled="isCompleted"
              class="text-gray-400 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div
            v-if="!isEditingAddress && form.address"
            class="bg-white rounded-lg p-3 border border-gray-200"
          >
            <div class="flex items-center gap-3">
              <svg
                class="w-4 h-4 text-gray-500 flex-shrink-0"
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
              <span class="text-sm text-gray-700">{{ form.address }}</span>
            </div>
          </div>

          <div v-else class="relative">
            <input
              :value="form.address"
              @input="updateAddress(($event.target as HTMLInputElement).value)"
              type="text"
              placeholder="Enter address..."
              :disabled="isCompleted"
              class="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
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
        </div>

        <div class="bg-gray-50 rounded-lg p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-medium text-gray-700">Agents</h3>
            <button
              type="button"
              @click="toggleAgentDropdown"
              :disabled="isCompleted"
              class="text-gray-400 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>

          <div v-if="selectedAgents.length > 0" class="space-y-2">
            <div class="flex flex-wrap gap-2">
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
        </div>

        <div class="bg-gray-50 rounded-lg p-4">
          <h3 class="text-sm font-medium text-gray-700 mb-3">Date & Time</h3>
          <div class="relative">
            <input
              :value="form.appointmentDate"
              @input="updateDate(($event.target as HTMLInputElement).value)"
              type="datetime-local"
              :disabled="isCompleted"
              class="w-full pl-3 pr-10 pt-3 pb-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 bg-white hover:border-gray-400 transition-colors shadow-sm [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:w-5 [&::-webkit-calendar-picker-indicator]:h-5 [&::-webkit-calendar-picker-indicator]:cursor-pointer disabled:bg-gray-100 disabled:cursor-not-allowed"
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
        </div>
        <div class="bg-gray-50 rounded-lg p-4">
          <h3 class="text-sm font-medium text-gray-700 mb-3">Status</h3>
          <div class="relative">
            <select
              :value="form.status"
              @change="updateStatus(($event.target as HTMLSelectElement).value)"
              :disabled="isCompleted && form.status !== 'completed'"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 bg-white hover:border-gray-400 transition-colors shadow-sm appearance-none cursor-pointer disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option
                v-for="option in statusOptions"
                :key="option.value"
                :value="option.value"
                :disabled="option.disabled"
              >
                {{ option.label }}
              </option>
            </select>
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
        </div>

        <div v-if="relatedAppointments.length > 0" class="bg-gray-50 rounded-lg p-4">
          <h3 class="text-sm font-medium text-gray-700 mb-3">Related Appointments</h3>
          <div class="space-y-2">
            <div
              v-for="appointment in relatedAppointments"
              :key="appointment.id"
              class="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200"
            >
              <div class="flex items-center gap-3">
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
                <div>
                  <div class="text-sm font-medium">{{ appointment.address }}</div>
                  <div class="flex items-center gap-2 mt-1">
                    <span
                      :class="[
                        'px-2 py-1 rounded-full text-xs font-medium',
                        {
                          'bg-red-100 text-red-800': appointment.status === 'cancelled',
                          'bg-green-100 text-green-800': appointment.status === 'completed',
                          'bg-pink-100 text-pink-800': appointment.status === 'upcoming',
                        },
                      ]"
                    >
                      {{ appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1) }}
                    </span>
                    <div class="flex items-center text-xs text-gray-600">
                      <svg
                        class="w-3 h-3 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      {{ formatAppointmentTime(appointment.dateISO) }}
                    </div>
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-1">
                <div
                  v-for="agent in appointment.agents.slice(0, 3)"
                  :key="agent.id"
                  class="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium"
                  :style="{ backgroundColor: agent.themeColor }"
                  :title="agent.name"
                >
                  {{ getAgentInitials(agent.name) }}
                </div>
                <div
                  v-if="appointment.agents.length > 3"
                  class="w-6 h-6 rounded-full bg-gray-300 text-gray-700 flex items-center justify-center text-xs font-medium"
                >
                  +{{ appointment.agents.length - 3 }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <button
            type="button"
            @click="closeModal"
            class="px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            Close
          </button>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {{ isSubmitting ? 'Saving...' : 'Save' }}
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
import { useAppointmentFormStore } from '@/stores/appointment-form.store'
import { useContactsStore } from '@/stores/contacts.store'
import { formatAppointmentTime } from '@/types/appointments'
import type { Appointment, Contact, Agent } from '@/types/appointments'

interface FormData {
  address: string
  appointmentDate: string
  status: string
}

const props = defineProps<{
  isOpen: boolean
  appointment: Appointment | null
}>()

const emit = defineEmits<{
  close: []
  updated: []
}>()

const agentsStore = useAgentsStore()
const appointmentsStore = useAppointmentsStore()
const appointmentFormStore = useAppointmentFormStore()
const contactsStore = useContactsStore()

const form = computed(() => ({
  address: appointmentFormStore.formData.appointment_address,
  appointmentDate: appointmentFormStore.formData.appointment_date
    ? (() => {
        const utcDate = new Date(appointmentFormStore.formData.appointment_date)
        const localDate = new Date(utcDate.getTime() - utcDate.getTimezoneOffset() * 60000)
        return localDate.toISOString().slice(0, 16)
      })()
    : '',
  status: (() => {
    if (appointmentFormStore.formData.is_cancelled) return 'cancelled'

    if (appointmentFormStore.formData.appointment_date) {
      const appointmentDate = new Date(appointmentFormStore.formData.appointment_date)
      const now = new Date()
      if (appointmentDate < now) return 'completed'
    }

    return 'upcoming'
  })(),
}))

const selectedContact = ref<Contact | null>(null)
const selectedAgents = computed(() => appointmentFormStore.formData.agent_id || [])
const searchQuery = ref('')
const searchResults = ref<Contact[]>([])
const showAgentDropdown = ref(false)
const showAllSelectedAgents = ref(false)
const isSubmitting = computed(() => appointmentFormStore.loading)
const searchTimeout = ref<NodeJS.Timeout | null>(null)
const isEditingAddress = ref(false)

const isCompleted = computed(() => {
  if (appointmentFormStore.formData.is_cancelled) return false

  if (appointmentFormStore.formData.appointment_date) {
    const appointmentDate = new Date(appointmentFormStore.formData.appointment_date)
    const now = new Date()
    return appointmentDate < now
  }

  return false
})

function updateAddress(value: string) {
  appointmentFormStore.updateField('appointment_address', value)
}

function updateDate(value: string) {
  const localDate = new Date(value)
  const utcISO = localDate.toISOString()
  appointmentFormStore.updateField('appointment_date', utcISO)
}

function updateStatus(value: string) {
  appointmentFormStore.updateField('is_cancelled', value === 'cancelled')
}

function selectContact(contact: Contact) {
  selectedContact.value = contact
  appointmentFormStore.setContact(contact.id)
  searchQuery.value = contact.fullName
  searchResults.value = []
}

function clearContact() {
  selectedContact.value = null
  appointmentFormStore.clearContact()
  searchQuery.value = ''
  searchResults.value = []
}

const availableAgents = computed(() => agentsStore.agentList || [])

const statusOptions = computed(() => {
  if (!appointmentFormStore.formData.appointment_date) return []

  const appointmentDate = new Date(appointmentFormStore.formData.appointment_date)
  const now = new Date()
  const isPast = appointmentDate < now

  if (isPast) {
    return [
      { value: 'completed', label: 'Completed', disabled: false },
      { value: 'cancelled', label: 'Cancelled', disabled: false },
    ]
  } else {
    return [
      { value: 'upcoming', label: 'Upcoming', disabled: false },
      { value: 'cancelled', label: 'Cancelled', disabled: false },
    ]
  }
})

const relatedAppointments = computed(() => {
  if (!selectedContact.value) return []

  return (
    appointmentsStore.items?.filter(
      (appointment) =>
        appointment.id !== props.appointment?.id &&
        appointment.contact.email === selectedContact.value?.email,
    ) || []
  )
})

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

  searchTimeout.value = setTimeout(() => {
    if (searchQuery.value.trim().length < 2) {
      searchResults.value = []
      return
    }

    try {
      const filteredContacts = contactsStore.searchContacts(searchQuery.value)
      searchResults.value = filteredContacts
    } catch (error) {
      console.error('Error searching contacts:', error)
      searchResults.value = []
    }
  }, 300)
}

function clearAddress() {
  updateAddress('')
  isEditingAddress.value = true
}

function toggleAddressEdit() {
  isEditingAddress.value = !isEditingAddress.value
}

function loadAppointmentData(appointment: Appointment) {
  appointmentFormStore.openEdit(appointment)
  selectedContact.value = appointment.contact
  isEditingAddress.value = false
}

function toggleAgentDropdown() {
  showAgentDropdown.value = !showAgentDropdown.value
}

function toggleAgent(agentId: string) {
  if (selectedAgents.value.includes(agentId)) {
    appointmentFormStore.removeAgent(agentId)
  } else {
    appointmentFormStore.addAgent(agentId)
  }
}

function removeAgent(agentId: string) {
  appointmentFormStore.removeAgent(agentId)
}

function validateForm(): boolean {
  return !!(
    selectedContact.value &&
    form.value.address &&
    form.value.appointmentDate &&
    selectedAgents.value.length > 0
  )
}

async function handleSubmit() {
  if (!validateForm()) {
    alert('Please fill in all required fields')
    return
  }

  try {
    const success = await appointmentFormStore.save()
    if (success) {
      emit('updated')
      emit('close')
    }
  } catch (error) {
    console.error('Error updating appointment:', error)
    alert(`Error updating appointment: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

function resetForm() {
  appointmentFormStore.resetForm()
  selectedContact.value = null
  searchQuery.value = ''
  searchResults.value = []
  showAgentDropdown.value = false
  showAllSelectedAgents.value = false
  isEditingAddress.value = false
}

watch(
  () => props.appointment,
  (newAppointment, oldAppointment) => {
    if (newAppointment && newAppointment.id !== oldAppointment?.id) {
      appointmentFormStore.openEdit(newAppointment)
      selectedContact.value = newAppointment.contact
    }
  },
  { immediate: true },
)

onMounted(() => {
  contactsStore.initialize()
})

function closeModal() {
  resetForm()
  emit('close')
}

watch(
  () => props.isOpen,
  (isOpen) => {
    if (isOpen && props.appointment) {
      loadAppointmentData(props.appointment)
    } else if (!isOpen) {
      resetForm()
    }
  },
)

onMounted(() => {
  agentsStore.fetchAgents()
})

onUnmounted(() => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }
})
</script>
