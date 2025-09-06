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
  <h1>You did it!</h1>
  <p>
    Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
    documentation
  </p>
</template>

<style scoped></style>
