<template>
  <span class="FixtureValueDisplay" :title="value ? `${name}: ${value}` : name">
    <el-icon class="FixtureValueDisplay-icon"><Connection /></el-icon>
    <span class="FixtureValueDisplay-name">{{ name }}</span>
    <span v-if="value" class="FixtureValueDisplay-value">{{ value }}</span>
  </span>
</template>

<script setup lang="ts">
import { Connection } from '@element-plus/icons-vue'

defineProps<{
  name: string
  value?: string
}>()
</script>

<style scoped>
.FixtureValueDisplay {
  align-items: baseline;
  background-color: var(--el-color-primary-light-9);
  border-radius: var(--el-border-radius-base);
  box-shadow: 0 0 0 1px var(--el-color-primary-light-7) inset;
  display: inline-flex;
  gap: 0.35rem;
  line-height: 1.5;
  max-width: 100%;
  padding: 0 0.45rem;
  vertical-align: baseline;
}

.FixtureValueDisplay-icon {
  align-self: center;
  color: var(--el-color-primary);
  font-size: 0.8em;
}

.FixtureValueDisplay-name {
  color: var(--el-color-primary);
  font-weight: 600;
  white-space: nowrap;
}


.FixtureValueDisplay-value {
  color: var(--el-text-color-placeholder);
  font-size: 0.7em;
  font-weight: normal;
  max-width: 9rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
