import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { create, update } from '@/api/airtable'
import type { Appointment, AppointmentFields, AgentRecord } from '@/types/appointments'
import { normalizeStatus } from '@/types/appointments'

export const useAppointmentFormStore = defineStore('appointmentForm', () => {
  const isOpen = ref(false)
  const isEditing = ref(false)
  const currentAppointment = ref<Appointment | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const formData = ref<AppointmentFields>({
    appointment_id: 0,
    appointment_address: '',
    appointment_date: '',
    is_cancelled: false,
    contact_id: [],
    agent_id: [],
  })

  const validationErrors = ref<Record<string, string>>({})

  const isFormValid = computed(() => {
    return (
      Object.keys(validationErrors.value).length === 0 &&
      formData.value.appointment_address.trim() !== ''
    )
  })

  const canSave = computed(() => {
    return isFormValid.value && !loading.value
  })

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
      appointment_id: 0,
      appointment_address: '',
      appointment_date: '',
      is_cancelled: false,
      contact_id: [],
      agent_id: [],
    }
  }

  function loadAppointmentData(appointment: Appointment) {
    formData.value = {
      appointment_id: 0,
      appointment_address: appointment.address,
      appointment_date: appointment.dateISO,
      is_cancelled: appointment.status === 'cancelled',
      contact_id: appointment.contact_id ?? [],
      agent_id: appointment.agents.map((agent) => agent.id),
    }
  }

  function validateForm() {
    const errors: Record<string, string> = {}

    if (!formData.value.appointment_address.trim()) {
      errors.address = 'Address is required'
    }

    if (!formData.value.appointment_date) {
      errors.date = 'Date is required'
    } else {
      const appointmentDate = new Date(formData.value.appointment_date)
      const now = new Date()
      if (appointmentDate < now && !formData.value.is_cancelled) {
        errors.date = 'Appointment date cannot be in the past'
      }
    }

    validationErrors.value = errors
    return Object.keys(errors).length === 0
  }

  async function save() {
    if (!validateForm()) {
      return false
    }

    loading.value = true
    error.value = null

    try {
      const { appointment_id, ...appointmentData } = formData.value

      const normalizedStatus = normalizeStatus(
        undefined,
        appointmentData.appointment_date,
        appointmentData.is_cancelled,
      )

      if (isEditing.value && currentAppointment.value) {
        await update<AppointmentFields>(
          import.meta.env.VITE_AT_TABLE as string,
          currentAppointment.value.id,
          appointmentData,
        )
      } else {
        await create<AppointmentFields>(import.meta.env.VITE_AT_TABLE as string, appointmentData)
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
    if (validationErrors.value[field]) {
      delete validationErrors.value[field]
    }
  }

  function addAgent(agentId: string) {
    if (!formData.value.agent_id?.includes(agentId)) {
      formData.value.agent_id = [...(formData.value.agent_id || []), agentId]
    }
  }

  function removeAgent(agentId: string) {
    formData.value.agent_id = (formData.value.agent_id || []).filter((id) => id !== agentId)
  }

  function setContact(contactId: string) {
    formData.value.contact_id = [contactId]
  }

  function clearContact() {
    formData.value.contact_id = []
  }

  return {
    isOpen,
    isEditing,
    currentAppointment,
    loading,
    error,
    formData,
    validationErrors,

    isFormValid,
    canSave,

    openCreate,
    openEdit,
    close,
    resetForm,
    validateForm,
    save,
    clearErrors,
    updateField,
    addAgent,
    removeAgent,
    setContact,
    clearContact,
  }
})
