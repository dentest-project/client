<template>
  <el-card shadow="always" class="card">
    <template #header>
      <div class="card-header">
        <el-icon><Folder /></el-icon>
        <span class="title">{{ folder.name }}</span>
      </div>
    </template>
    <NuxtLink :to="$routes.folder(project, folder)" class="el-button el-button--info">Open folder</NuxtLink>
    <MoveButton v-if="canWrite" @click="moveDialog = true" />
  </el-card>
  <MoveFolderDialog v-if="canWrite" v-model="moveDialog" :folder="folder" :parent="parent" :project="project" @moved="$emit('moved')" />
</template>

<script setup lang="ts">
import { Folder } from '@element-plus/icons-vue'
import type { KetalProject, PathListItemOutput } from '~/api/ketal'

defineProps<{
  folder: PathListItemOutput,
  parent: PathListItemOutput,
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
</style>
