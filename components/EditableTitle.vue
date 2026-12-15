<template>
  <component :is="headingTag ?? 'h1'" v-if="mode === Mode.View" :class="['editable-title', displayValue === '' && 'editable-title--empty']">
    <button type="button" class="editable-title-button" :title="`Edit: ${label.toLowerCase()}`" @click.stop="mode = Mode.Edit">
      <span class="editable-title-text">{{ displayValue || label }}</span>
      <el-icon class="editable-title-icon"><EditPen /></el-icon>
    </button>
  </component>
  <form v-else class="editable-title-form" @submit.prevent="onSubmit" @click.stop>
    <el-input
      ref="input"
      class="editable-title-input"
      :model-value="modelValue"
      :placeholder="label"
      :aria-label="label"
      @update:model-value="v => { $emit('update:modelValue', v) }"
      @blur="onSubmit"
      @keydown.esc.stop="onCancel"
    />
  </form>
</template>

<script setup lang="ts">
import { EditPen } from '@element-plus/icons-vue'
import { Mode } from '~/types'

const props = defineProps<{
  modelValue: string,
  label: string,
  emptyLabel?: string,
  startEditing?: boolean,
  headingTag?: 'h1' | 'h2' | 'h3'
}>()

const emit = defineEmits(['cancel', 'submit', 'update:modelValue'])

const mode = ref(props.startEditing ? Mode.Edit : Mode.View)
const input = ref<{ focus: () => void, select: () => void } | null>(null)
let initialValue = props.modelValue

const displayValue = computed(() => props.modelValue.trim().length > 0 ? props.modelValue : (props.emptyLabel ?? ''))

watch(() => props.modelValue, (newValue) => {
  if (mode.value === Mode.View) {
    initialValue = newValue
  }
})

watch(() => props.startEditing, (startEditing) => {
  if (startEditing) {
    mode.value = Mode.Edit
  }
})

watch(mode, async (newMode) => {
  if (newMode === Mode.Edit) {
    await nextTick()
    input.value?.focus()
    input.value?.select()
  }
})

onMounted(async () => {
  if (mode.value === Mode.Edit) {
    await nextTick()
    input.value?.focus()
  }
})

const onSubmit = () => {
  if (mode.value === Mode.View) {
    return
  }

  mode.value = Mode.View

  if (props.modelValue === initialValue) {
    emit('cancel')

    return
  }

  initialValue = props.modelValue
  emit('submit')
}

const onCancel = () => {
  emit('update:modelValue', initialValue)
  mode.value = Mode.View
  emit('cancel')
}
</script>

<style>
.editable-title-button {
  align-items: baseline;
  background: none;
  border: 0;
  border-radius: var(--el-border-radius-base);
  color: inherit;
  cursor: text;
  display: inline-flex;
  font: inherit;
  gap: 0.5rem;
  margin: 0 -0.375rem;
  max-width: calc(100% + 0.75rem);
  padding: 0 0.375rem;
  text-align: left;
}

.editable-title-text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.editable-title--empty .editable-title-text {
  color: var(--el-text-color-placeholder);
}

.editable-title-icon {
  align-self: center;
  color: var(--el-text-color-secondary);
  flex-shrink: 0;
  font-size: 0.875rem;
  opacity: 0;
  transition: opacity 150ms ease-out;
}

.editable-title-button:hover {
  background-color: var(--el-fill-color-light);
}

.editable-title-button:hover .editable-title-icon,
.editable-title-button:focus-visible .editable-title-icon {
  opacity: 1;
}

.editable-title-button:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.editable-title-form {
  flex: 1 1 12rem;
  min-width: 0;
}

.el-input.editable-title-input {
  font-size: 32px;
  width: 100%;
}

.el-input.editable-title-input input {
  font-weight: bold;
  height: auto;
  padding: 0.625rem 0.25rem;
  width: 100%;
}
</style>
