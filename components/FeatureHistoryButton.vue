<template>
  <el-button>
    <el-icon><Clock /></el-icon>
    <span class="label">History</span>
  </el-button>
</template>

<script setup lang="ts">
import { Clock } from '@element-plus/icons-vue'
</script>

<style scoped>
.label {
  display: inline-block;
  margin-left: 1rem;
}
</style>
