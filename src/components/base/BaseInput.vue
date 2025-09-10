<template>
  <div class="relative">
    <input
      :id="id"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :class="inputClasses"
      @input="handleInput"
      @blur="handleBlur"
      @focus="handleFocus"
    />
    <div
      v-if="icon"
      class="absolute inset-y-0 right-0 flex items-end pr-3 pointer-events-none pb-2"
    >
      <slot name="icon">
        <svg class="w-5 h-5 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </slot>
    </div>
    <div v-if="error" class="mt-1 text-sm text-red-600">
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  type?: 'text' | 'email' | 'password' | 'tel' | 'url' | 'search'
  placeholder?: string
  disabled?: boolean
  required?: boolean
  error?: string
  id?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'error' | 'success'
  icon?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
  required: false,
  size: 'md',
  variant: 'default',
  icon: false,
})

const modelValue = defineModel<string | number>()

const emit = defineEmits<{
  blur: [event: FocusEvent]
  focus: [event: FocusEvent]
}>()

const inputClasses = computed(() => {
  const baseClasses = 'w-full border rounded-lg focus:outline-none focus:ring-2 transition-colors'

  const sizeClasses = {
    sm: 'px-2 py-1 text-sm',
    md: 'px-3 py-2 text-base',
    lg: 'px-4 py-3 text-lg',
  }

  const paddingClasses = props.icon ? 'pr-10' : ''

  const variantClasses = {
    default: 'border-gray-300 focus:ring-pink-500 focus:border-pink-500 hover:border-gray-400',
    error: 'border-red-500 focus:ring-red-500 focus:border-red-500',
    success: 'border-green-500 focus:ring-green-500 focus:border-green-500',
  }

  const disabledClasses = props.disabled ? 'bg-gray-100 cursor-not-allowed opacity-50' : 'bg-white'

  return [
    baseClasses,
    sizeClasses[props.size],
    paddingClasses,
    variantClasses[props.variant],
    disabledClasses,
  ].join(' ')
})

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  modelValue.value = target.value
}

function handleBlur(event: FocusEvent) {
  emit('blur', event)
}

function handleFocus(event: FocusEvent) {
  emit('focus', event)
}
</script>
