<template>
  <h3>Examples</h3>
  <table v-if="mode === Mode.View" class="ExamplesContent-table">
    <thead>
      <tr>
        <th v-for="header in headers">{{ header }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in tableValue">
        <td v-for="cell in row">{{ cell }}</td>
      </tr>
    </tbody>
  </table>
  <TableForm
    v-else
    :creatable-columns="false"
    :deletable-columns="false"
    :headers="headers"
    :headerable="false"
    :model-value="{ headerColumn: false, headerRow: true, content: tableValue }"
    @update:model-value="onUpdate"
  />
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
.ExamplesContent-table td, .ExamplesContent-table th {
  padding: 0.5rem;
  margin: 0;
  min-width: 3rem;
  font-size: 0.8rem;
}

.ExamplesContent-table td {
  background-color: var(--el-fill-color);
}

.ExamplesContent-table th {
  font-weight: bold;
  background-color: var(--el-fill-color-darker);
}

h3 {
  margin-top: 2rem;
}
</style>
