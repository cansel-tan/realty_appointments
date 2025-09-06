<script setup lang="ts">
import { onMounted } from 'vue'
import { list } from '@/api/airtable'

onMounted(async () => {
  if (!import.meta.env.DEV) {
    const baseId = import.meta.env.VITE_AIRTABLE_BASE_ID
    const table = import.meta.env.VITE_AIRTABLE_TABLE_AGENTS || 'Agents'
     console.log('[env check]', { baseId, table })

    try {
      const { records } = await list<any>(table)
      console.log('[airtable smoke]', records?.length, 'agents')
    } catch (e) {
      console.error('[airtable smoke] failed', e)
    }
  }
})
</script>

<template>
  <RouterView />
</template>

<style scoped></style>
