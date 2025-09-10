<template>
  <div class="relative">
    <input
      :id="id"
      type="datetime-local"
      :value="formattedValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :class="inputClasses"
      @input="handleInput"
      @blur="handleBlur"
      @focus="handleFocus"
    />

    <div v-if="error" class="mt-1 text-sm text-red-600">
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  disabled?: boolean
  required?: boolean
  error?: string
  id?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'error' | 'success'
  placeholder?: string
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  required: false,
  size: 'md',
  variant: 'default',
})

const modelValue = defineModel<string>()

const emit = defineEmits<{
  blur: [event: FocusEvent]
  focus: [event: FocusEvent]
}>()

const formattedValue = computed(() => {
  if (!modelValue.value) return ''

  const date = new Date(modelValue.value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${year}-${month}-${day}T${hours}:${minutes}`
})

const inputClasses = computed(() => {
  const baseClasses =
    'w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors'

  const sizeClasses = {
    sm: 'px-2 py-1 text-sm',
    md: 'px-3 py-2 text-base',
    lg: 'px-4 py-3 text-lg',
  }

  const variantClasses = {
    default: 'border-gray-300 focus:ring-pink-500 focus:border-pink-500 hover:border-gray-400',
    error: 'border-red-500 focus:ring-red-500 focus:border-red-500',
    success: 'border-green-500 focus:ring-green-500 focus:border-green-500',
  }

  const disabledClasses = props.disabled ? 'bg-gray-100 cursor-not-allowed opacity-50' : 'bg-white'

  return [
    baseClasses,
    sizeClasses[props.size],
    variantClasses[props.variant],
    disabledClasses,
  ].join(' ')
})

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.value) {
    const localDate = new Date(target.value)
    modelValue.value = localDate.toISOString()
  } else {
    modelValue.value = ''
  }
}

function handleBlur(event: FocusEvent) {
  emit('blur', event)
}

function handleFocus(event: FocusEvent) {
  emit('focus', event)
}
</script>
