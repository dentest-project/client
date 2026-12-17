<template>
  <el-button>
    <el-icon class="el-icon--left"><IssueTrackerIcon class="IssueTrackerConfigurationForm-icon" :issue-tracker="issueTracker" /></el-icon>
    Add {{ issueTracker.toUpperCase() }} configuration
  </el-button>
</template>

<script setup lang="ts">
import type { IssueTracker } from '~/types'

defineProps<{
  issueTracker: IssueTracker
}>()
</script>
