<template>
  <el-table class="ProjectsTable" :data="projects" row-key="id">
    <el-table-column label="Project" min-width="160">
      <template #default="{ row }">
        <NuxtLink class="RowLink" :to="$routes.project(row)">
          <el-icon><DataBoard /></el-icon>
          <span>{{ row.title }}</span>
        </NuxtLink>
      </template>
    </el-table-column>
    <el-table-column v-if="showOrganization" label="Organization" min-width="120">
      <template #default="{ row }">
        <NuxtLink v-if="row.organization" :to="$routes.organization(row.organization.slug)">
          {{ row.organization.name }}
        </NuxtLink>
        <el-text v-else type="info">Personal</el-text>
      </template>
    </el-table-column>
    <el-table-column label="Visibility" min-width="120">
      <template #default="{ row }">
        <el-space :size="6">
          <el-tag type="info" effect="plain" disable-transitions>{{ row.visibility.toLocaleUpperCase() }}</el-tag>
          <el-tag v-if="row.archived" type="info" disable-transitions>ARCHIVED</el-tag>
        </el-space>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import { DataBoard } from '@element-plus/icons-vue'
import type { ProjectListItemOutput } from '~/api/ketal'

defineProps<{
  projects: ProjectListItemOutput[]
  showOrganization?: boolean
}>()
</script>

<style>
.RowLink {
  align-items: center;
  color: var(--el-text-color-primary);
  display: inline-flex;
  font-weight: 500;
  gap: 0.625rem;
  text-decoration: none;
  vertical-align: middle;
}

.RowLink .el-icon {
  color: var(--el-text-color-secondary);
  flex: none;
  font-size: 1.0625rem;
}

.RowLink:hover {
  color: var(--el-color-primary);
  text-decoration: underline;
}

.RowLink:hover .el-icon {
  color: var(--el-color-primary);
}
</style>
