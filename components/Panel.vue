<template>
  <el-alert class="Panel" :type="type" :closable="false" show-icon>
    <template #title>
      <span :class="bold && 'Panel-title--bold'"><slot /></span>
    </template>
  </el-alert>
</template>

<script setup lang="ts">
defineProps<{
  type: 'info' | 'warning'
  bold?: boolean
}>()
</script>

<style>
.Panel.el-alert {
  margin: 1.25rem 0;
}

.Panel .el-alert__title {
  line-height: 1.5;
}

.Panel-title--bold {
  font-weight: 600;
}
</style>
