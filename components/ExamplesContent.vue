<template>
  <div :class="['ExamplesContent', mode === Mode.View && 'ExamplesContent--view']">
    <h3 class="ExamplesContent-keyword">Examples</h3>
    <GherkinTable v-if="mode === Mode.View" label="Examples" :headers="headers" :rows="tableValue" />
    <TableForm
      v-else
      :creatable-columns="false"
      :deletable-columns="false"
      :headers="headers"
      :headerable="false"
      :model-value="{ headerColumn: false, headerRow: true, content: tableValue }"
      @update:model-value="onUpdate"
    />
    <p v-if="mode === Mode.Edit" class="ExamplesContent-hint">
      The scenario runs once per row. Each column fills the matching &lt;placeholder&gt; of the steps.
    </p>
  </div>
</template>

<script setup lang="ts">
import { Delay, Mode } from '~/types'

const props = defineProps<{
  mode: Mode,
  modelValue: Record<string, string[]>
}>()

const emit = defineEmits(['update:modelValue'])

const examples = ref(props.modelValue)

watch(
  () => props.modelValue,
  (received) => {
    examples.value = received
  },
)

const onUpdate = ({ content }: { content: string[][] }, delay: Delay) => {
  examples.value = Object.fromEntries(
    Object.keys(examples.value).map((key, keyId) => [
      key,
      content.flatMap((row) => row[keyId]),
    ]),
  )
  emit('update:modelValue', examples.value, delay)
}

const headers = computed(() => Object.keys(examples.value))

const tableValue = computed(() => Object.values(examples.value)[0].map((keyExamples, keyExampleId) => Object.keys(examples.value).map((key) => examples.value[key][keyExampleId])))
</script>

<style scoped>
.ExamplesContent {
  margin-top: 1.25rem;
  min-width: 0;
}

.ExamplesContent--view {
  padding-left: calc(var(--gherkin-keyword-width, 3.5rem) + var(--gherkin-gap, 0.75rem));
}

.ExamplesContent-keyword {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.6;
  margin: 0 0 0.375rem;
}

.ExamplesContent-hint {
  color: var(--el-text-color-secondary);
  font-size: 0.8125rem;
  margin: 0.5rem 0 0;
}

@media (max-width: 640px) {
  .ExamplesContent--view {
    padding-left: 0;
  }
}
</style>
