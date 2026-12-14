<template>
  <client-only>
    <span v-if="features.length > 0" class="FeaturesWithBackgroundSelector-or">or</span>
    <el-select-v2
      v-if="features.length > 0"
      class="FeaturesWithBackgroundSelector"
      aria-label="Copy the background of another feature"
      placeholder="copy the background of a feature"
      size="small"
      :model-value="selectValue"
      :options="features.map(feature => ({ value: feature.id, label: feature.title, selected: selectValue === feature.id }))"
      filterable
      @click.stop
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

<style scoped>
.FeaturesWithBackgroundSelector {
  width: 17rem;
}
</style>
