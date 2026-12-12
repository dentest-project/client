<template>
  <el-card shadow="always" type="primary" class="card">
    <template #header>
      <div class="card-header">
        <el-icon><Document /></el-icon>
        <span class="title">{{ feature.title }}</span>
      </div>
    </template>
    <NuxtLink :to="$routes.folderFeature(project, folder, feature)" class="el-button el-button--primary">Open feature</NuxtLink>
    <MoveButton v-if="canWrite" @click="moveDialog = true" />
    <FeatureStatusChip class="card-featureStatus" :status="feature.status" />
  </el-card>
  <MoveFeatureDialog v-if="canWrite" v-model="moveDialog" :feature="feature" :folder="folder" :project="project" @moved="$emit('moved')" />
</template>

<script setup lang="ts">
import { Document } from '@element-plus/icons-vue'
import type { FeatureSummaryOutput, KetalProject, PathListItemOutput } from '~/api/ketal'

defineProps<{
  folder: PathListItemOutput,
  feature: FeatureSummaryOutput,
  project: KetalProject,
  canWrite: boolean
}>()

const moveDialog = ref(false)

defineEmits(['moved'])
</script>

<style scoped>
a {
  text-decoration: none;
}

.card {
  margin-bottom: 1rem;
}

.title {
  display: inline-block;
  margin: 0 1rem;
}

.card-header {
  display: flex;
  align-items: center;
}

.card-featureStatus {
  margin-left: 12px;
}
</style>
