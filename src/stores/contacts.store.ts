import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { listAirtableContacts, type ContactFields } from '@/services/contacts.service'
import type { Contact } from '@/types/appointments'

export const useContactsStore = defineStore('contacts', () => {
  const contacts = ref<Contact[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const contactList = computed(() => {
    return contacts.value.map((contact) => ({
      id: contact.id,
      fullName: contact.fullName,
      email: contact.email,
      phone: contact.phone,
    }))
  })

  const contactById = computed(() => {
    return (id: string) => {
      return contacts.value.find((contact) => contact.id === id)
    }
  })

  async function fetchContacts() {
    loading.value = true
    error.value = null

    try {
      console.log('Fetching contacts...')

      const response = await listAirtableContacts()
      console.log('Contacts response:', response)

      contacts.value = response.records.map((record) => ({
        id: record.id,
        fullName: `${record.fields.contact_name} ${record.fields.contact_surname}`.trim(),
        email: record.fields.contact_email,
        phone: record.fields.contact_phone.toString(),
      }))

      console.log('Contacts loaded:', contacts.value)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch contacts'
      console.error('Error fetching contacts:', err)
    } finally {
      loading.value = false
    }
  }

  function searchContacts(query: string): Contact[] {
    if (!query.trim()) return contactList.value

    const searchTerm = query.toLowerCase()
    return contactList.value.filter(
      (contact) =>
        contact.fullName.toLowerCase().includes(searchTerm) ||
        contact.email.toLowerCase().includes(searchTerm) ||
        contact.phone.includes(searchTerm),
    )
  }

  function clearError() {
    error.value = null
  }

  async function initialize() {
    await fetchContacts()
  }

  return {
    contacts,
    loading,
    error,

    contactList,
    contactById,

    fetchContacts,
    searchContacts,
    clearError,
    initialize,
  }
})
