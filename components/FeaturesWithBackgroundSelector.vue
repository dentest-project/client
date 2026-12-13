<template>
  <client-only>
    <el-select-v2
      class="FeaturesWithBackgroundSelector"
      label="Copy background from another feature"
      placeholder="Copy background from another feature"
      size="large"
      :model-value="selectValue"
      :options="features.map(feature => ({ value: feature.id, label: feature.title, selected: selectValue === feature.id }))"
      filterable
      @update:model-value="onUpdate"
    />
  </client-only>
</template>

<script setup lang="ts">
import type { FeatureSummaryOutput } from '~/api/ketal'

const props = defineProps<{
  modelValue?: FeatureSummaryOutput,
  project: { id: string }
}>()

const { $ketal } = useNuxtApp()

const features = ref<FeatureSummaryOutput[]>([])

const emit = defineEmits(['update:modelValue'])

const onUpdate = (newValue: string) => {
  emit('update:modelValue', features.value.find((feature) => feature.id === newValue))
}

onMounted(async () => {
  features.value = await $ketal.listProjectFeaturesWithBackground({ projectId: props.project.id })
})

const selectValue = computed(() => props.modelValue?.id)
</script>
