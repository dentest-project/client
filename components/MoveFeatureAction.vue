<template>
  <MoveButton text size="small" @click="moveDialog = true" />
  <MoveFeatureDialog v-model="moveDialog" :feature="feature" :folder="folder" :project="project" @moved="$emit('moved')" />
</template>

<script setup lang="ts">
import type { FeatureSummaryOutput, KetalProject, PathListItemOutput } from '~/api/ketal'

defineProps<{
  folder: PathListItemOutput,
  feature: FeatureSummaryOutput,
  project: KetalProject
}>()

const moveDialog = ref(false)

defineEmits(['moved'])
</script>
