import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { create, update } from '@/api/airtable'
import type { 
  Appointment, 
  AppointmentFields, 
  AgentRecord 
} from '@/types/appointments'
import { normalizeStatus } from '@/types/appointments'

export const useAppointmentFormStore = defineStore('appointmentForm', () => {
  // State
  const isOpen = ref(false)
  const isEditing = ref(false)
  const currentAppointment = ref<Appointment | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  // Form data
  const formData = ref<AppointmentFields>({
    Address: '',
    Date: '',
    Status: 'Upcoming',
    Cancelled: false,
    ContactName: '',
    ContactEmail: '',
    ContactPhone: '',
    Agents: []
  })

  // Validation
  const validationErrors = ref<Record<string, string>>({})

  // Computed
  const isFormValid = computed(() => {
    return Object.keys(validationErrors.value).length === 0 && 
           formData.value.Address.trim() !== '' &&
           formData.value.ContactName.trim() !== ''
  })

  const canSave = computed(() => {
    return isFormValid.value && !loading.value
  })

  // Actions
  function openCreate() {
    isOpen.value = true
    isEditing.value = false
    currentAppointment.value = null
    resetForm()
    clearErrors()
  }

  function openEdit(appointment: Appointment) {
    isOpen.value = true
    isEditing.value = true
    currentAppointment.value = appointment
    loadAppointmentData(appointment)
    clearErrors()
  }

  function close() {
    isOpen.value = false
    isEditing.value = false
    currentAppointment.value = null
    resetForm()
    clearErrors()
  }

  function resetForm() {
    formData.value = {
      Address: '',
      Date: '',
      Status: 'Upcoming',
      Cancelled: false,
      ContactName: '',
      ContactEmail: '',
      ContactPhone: '',
      Agents: []
    }
  }

  function loadAppointmentData(appointment: Appointment) {
    formData.value = {
      Address: appointment.address,
      Date: appointment.dateISO,
      Status: appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1),
      Cancelled: appointment.status === 'cancelled',
      ContactName: appointment.contact.fullName,
      ContactEmail: appointment.contact.email,
      ContactPhone: appointment.contact.phone,
      Agents: appointment.agents.map(agent => agent.id)
    }
  }

  function validateForm() {
    const errors: Record<string, string> = {}

    if (!formData.value.Address.trim()) {
      errors.address = 'Address is required'
    }

    if (!formData.value.ContactName.trim()) {
      errors.contactName = 'Contact name is required'
    }

    if (!formData.value.Date) {
      errors.date = 'Date is required'
    } else {
      const appointmentDate = new Date(formData.value.Date)
      const now = new Date()
      if (appointmentDate < now && !formData.value.Cancelled) {
        errors.date = 'Appointment date cannot be in the past'
      }
    }

    if (formData.value.ContactEmail && !isValidEmail(formData.value.ContactEmail)) {
      errors.contactEmail = 'Please enter a valid email address'
    }

    if (formData.value.ContactPhone && !isValidPhone(formData.value.ContactPhone)) {
      errors.contactPhone = 'Please enter a valid phone number'
    }

    validationErrors.value = errors
    return Object.keys(errors).length === 0
  }

  function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  function isValidPhone(phone: string): boolean {
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/
    return phoneRegex.test(phone)
  }

  async function save() {
    if (!validateForm()) {
      return false
    }

    loading.value = true
    error.value = null

    try {
      const appointmentData = { ...formData.value }
      
      // Normalize status based on date and cancelled flag
      const normalizedStatus = normalizeStatus(
        appointmentData.Status,
        appointmentData.Date,
        appointmentData.Cancelled
      )
      
      // Update status to normalized value
      appointmentData.Status = normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)

      if (isEditing.value && currentAppointment.value) {
        // Update existing appointment
        await update<AppointmentFields>(
          import.meta.env.VITE_AIRTABLE_TABLE_APPOINTMENTS as string,
          currentAppointment.value.id,
          appointmentData
        )
      } else {
        // Create new appointment
        await create<AppointmentFields>(
          import.meta.env.VITE_AIRTABLE_TABLE_APPOINTMENTS as string,
          appointmentData
        )
      }

      close()
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to save appointment'
      console.error('Error saving appointment:', err)
      return false
    } finally {
      loading.value = false
    }
  }

  function clearErrors() {
    validationErrors.value = {}
    error.value = null
  }

  function updateField<K extends keyof AppointmentFields>(field: K, value: AppointmentFields[K]) {
    formData.value[field] = value
    // Clear validation error for this field
    if (validationErrors.value[field]) {
      delete validationErrors.value[field]
    }
  }

  function addAgent(agentId: string) {
    if (!formData.value.Agents.includes(agentId)) {
      formData.value.Agents.push(agentId)
    }
  }

  function removeAgent(agentId: string) {
    formData.value.Agents = formData.value.Agents.filter(id => id !== agentId)
  }

  return {
    // State
    isOpen,
    isEditing,
    currentAppointment,
    loading,
    error,
    formData,
    validationErrors,
    
    // Computed
    isFormValid,
    canSave,
    
    // Actions
    openCreate,
    openEdit,
    close,
    resetForm,
    validateForm,
    save,
    clearErrors,
    updateField,
    addAgent,
    removeAgent
  }
})
