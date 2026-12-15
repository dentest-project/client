<template>
  <component :is="headingTag ?? 'h2'" v-if="mode === Mode.View" :class="['editableSubtitle', displayValue === '' && 'editableSubtitle--empty']">
    <button type="button" class="editableSubtitle-button" :title="`Edit: ${label.toLowerCase()}`" @click.stop="mode = Mode.Edit">
      <span class="editableSubtitle-text">{{ displayValue || label }}</span>
      <el-icon class="editableSubtitle-icon"><EditPen /></el-icon>
    </button>
  </component>
  <form v-else class="editableSubtitle-form" @submit.prevent="onSubmit" @click.stop>
    <el-input
      ref="input"
      class="editableSubtitle-input"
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
  headingTag?: 'h2' | 'h3'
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
.editableSubtitle-button {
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

.editableSubtitle-text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.editableSubtitle--empty .editableSubtitle-text {
  color: var(--el-text-color-placeholder);
}

.editableSubtitle-icon {
  align-self: center;
  color: var(--el-text-color-secondary);
  flex-shrink: 0;
  font-size: 0.875rem;
  opacity: 0;
  transition: opacity 150ms ease-out;
}

.editableSubtitle-button:hover {
  background-color: var(--el-fill-color-light);
}

.editableSubtitle-button:hover .editableSubtitle-icon,
.editableSubtitle-button:focus-visible .editableSubtitle-icon {
  opacity: 1;
}

.editableSubtitle-button:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.editableSubtitle-form {
  flex: 1 1 12rem;
  min-width: 0;
}

.el-input.editableSubtitle-input {
  font-size: 1.125rem;
  width: 100%;
}

.el-input.editableSubtitle-input input {
  font-weight: bold;
  height: auto;
  padding: 0.25rem 0.125rem;
  width: 100%;
}
</style>
