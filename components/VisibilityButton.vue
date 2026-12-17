<template>
  <el-button title="Change visibility" :icon="visibility === ProjectVisibility.Public ? View : Lock">
    {{ visibilityText }}
  </el-button>
</template>

<script setup lang="ts">
import { Lock, View } from '@element-plus/icons-vue'
import { ProjectVisibility } from '~/types'

const props = defineProps<{
  visibility: `${ProjectVisibility}`
}>()

const visibilityText = computed(() => props.visibility.toLocaleUpperCase())
</script>
