<template>
  <el-table :data="organizations" row-key="id">
    <el-table-column label="Organization">
      <template #default="{ row }">
        <NuxtLink class="RowLink" :to="$routes.organization(row.slug)">
          <el-icon><OfficeBuilding /></el-icon>
          <span>{{ row.name }}</span>
        </NuxtLink>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import { OfficeBuilding } from '@element-plus/icons-vue'
import type { Organization } from '~/types'

defineProps<{
  organizations: Array<Pick<Organization, 'id' | 'name' | 'slug'>>
}>()
</script>
