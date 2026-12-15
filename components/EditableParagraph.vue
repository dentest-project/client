<template>
  <component
    :is="editable ? 'button' : 'div'"
    v-if="mode === Mode.View"
    :type="editable ? 'button' : undefined"
    :class="['EditableParagraph', editable && 'EditableParagraph--editable', isEmpty && 'EditableParagraph--empty']"
    :title="editable ? `Edit: ${placeholder.toLowerCase()}` : undefined"
    @click="onParagraphClicked"
  >
    <span v-for="(line, index) in lines" :key="index" class="EditableParagraph-line">{{ line }}</span>
  </component>
  <el-input
    v-else
    ref="input"
    class="EditableParagraph-textarea"
    :autosize="{ minRows: 3 }"
    type="textarea"
    :placeholder="placeholder"
    :aria-label="placeholder"
    :model-value="modelValue"
    @update:model-value="onChanged"
    @blur="onInputBlur"
  />
</template>

<script setup lang="ts">
enum Mode {
  View,
  Edit
}

const props = defineProps<{
  modelValue: string,
  placeholder: string,
  editable: boolean,
  emptyLabel?: string
}>()

const mode = ref(Mode.View)
const input = ref<{ focus: () => void } | null>(null)

const isEmpty = computed(() => props.modelValue.trim().length === 0)

let initialValue: string

onMounted(() => {
  initialValue = props.modelValue
})

const emit = defineEmits(['cancel', 'update:modelValue', 'submit'])

const onChanged = (newValue: string) => {
  emit('update:modelValue', newValue)
}

const onInputBlur = () => {
  mode.value = Mode.View

  if (props.modelValue === initialValue) {
    emit('cancel')

    return
  }

  initialValue = props.modelValue
  emit('submit')
}

const onParagraphClicked = () => {
  if (props.editable) {
    mode.value = Mode.Edit
    nextTick(() => input.value?.focus())
  }
}

const lines = computed(() => {
  if (props.modelValue.trim().length === 0) {
    return props.emptyLabel ? [props.emptyLabel] : ['']
  }

  return props.modelValue.split('\n')
})

watch(() => props.editable, (editable) => {
  if (!editable) {
    mode.value = Mode.View
  }
})

watch(() => props.modelValue, (newValue) => {
  if (mode.value === Mode.View) {
    initialValue = newValue
  }
})
</script>

<style scoped>
.EditableParagraph {
  background: none;
  border: 0;
  border-radius: var(--el-border-radius-base);
  color: inherit;
  display: block;
  font: inherit;
  line-height: 1.55;
  max-width: 72ch;
  padding: 0;
  text-align: left;
}

.EditableParagraph-line {
  display: block;
  min-height: 1.55em;
  overflow-wrap: anywhere;
}

.EditableParagraph--editable {
  cursor: text;
  margin: -0.375rem -0.5rem;
  padding: 0.375rem 0.5rem;
  width: calc(100% + 1rem);
}

.EditableParagraph--empty {
  color: var(--el-text-color-placeholder);
}

.EditableParagraph--editable:hover {
  background-color: var(--el-fill-color-light);
}

.EditableParagraph--editable:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.EditableParagraph-textarea {
  max-width: 72ch;
}

.EditableParagraph-textarea :deep(textarea) {
  font: inherit;
  line-height: 1.55;
}
</style>
