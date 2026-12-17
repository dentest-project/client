<template>
  <MoveButton text size="small" @click="moveDialog = true" />
  <MoveFolderDialog v-model="moveDialog" :folder="folder" :parent="parent" :project="project" @moved="$emit('moved')" />
</template>

<script setup lang="ts">
import type { KetalProject, PathListItemOutput } from '~/api/ketal'

defineProps<{
  folder: PathListItemOutput,
  parent: PathListItemOutput,
  project: KetalProject
}>()

const moveDialog = ref(false)

defineEmits(['moved'])
</script>
