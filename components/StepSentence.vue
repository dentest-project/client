<template>
  <span class="StepSentence">
    <span v-if="keyword" class="StepSentence-keyword">{{ keyword }}</span>
    <template v-for="(part, i) in parts" :key="i">
      <span :class="part.type === StepPartType.Param ? 'StepSentence-param' : 'StepSentence-text'">{{ part.content }}</span>{{ ' ' }}
    </template>
    <span v-if="extra" class="StepSentence-extra">
      <el-icon><component :is="extra.icon" /></el-icon>
      <span>{{ extra.label }}</span>
    </span>
  </span>
</template>

<script setup lang="ts">
import { Document, Grid } from '@element-plus/icons-vue'
import { StepParamType, StepPartType } from '~/types'

const props = defineProps<{
  keyword?: string
  parts: { type: StepPartType, content: string }[]
  extraParamType?: StepParamType
}>()

const extra = computed(() => {
  if (props.extraParamType === StepParamType.Table) {
    return { icon: Grid, label: 'with a table' }
  }

  if (props.extraParamType === StepParamType.Multiline) {
    return { icon: Document, label: 'with a paragraph' }
  }

  return null
})
</script>

<style>
.StepSentence {
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.StepSentence-keyword {
  font-weight: 700;
  margin-right: 0.35em;
}

.StepSentence-param {
  background-color: var(--el-color-primary-light-9);
  border-radius: var(--el-border-radius-small);
  color: var(--el-color-primary);
  font-weight: 600;
  padding: 0.05em 0.25em;
}

.StepSentence-extra {
  align-items: center;
  border: 1px solid var(--el-border-color);
  border-radius: var(--el-border-radius-small);
  color: var(--el-text-color-regular);
  display: inline-flex;
  font-size: 0.75rem;
  gap: 0.25rem;
  line-height: 1.4;
  padding: 0 0.375rem;
  vertical-align: 0.1em;
  white-space: nowrap;
}
</style>
