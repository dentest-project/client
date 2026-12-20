<template>
  <el-main class="Page">
    <ProjectNav :project="project" active="domain" />
    <Breadcrumb :items="breadcrumb" />
    <h1>Domain model</h1>
    <ActionsBar>
      <AddDomainEntityButton v-if="canWrite" :to="$routes.projectDomainEntityCreate(project)" />
      <DomainFixturesLink :to="$routes.projectFixtures(project)" />
    </ActionsBar>
    <EmptyState
      v-if="domainModel.length === 0"
      :icon="Grid"
      :description="canWrite ? 'This project has no entities yet. Create the first one to start shaping the model.' : 'This project has no entities yet.'"
    />
    <template v-else>
      <DomainModelGraph :entities="domainModel" />
      <el-table class="DomainModel-entities" :data="domainModel" row-key="id">
        <el-table-column label="Entity" min-width="180">
          <template #default="{ row }">
            <NuxtLink class="RowLink" :to="$routes.projectDomainEntity(project, row.id as string)">
              <el-icon><Grid /></el-icon>
              <span>{{ row.name.trim().length > 0 ? row.name : 'Untitled entity' }}</span>
            </NuxtLink>
          </template>
        </el-table-column>
        <el-table-column label="Description" min-width="320">
          <template #default="{ row }">
            <span v-if="row.description.trim().length > 0" class="DomainModel-description">{{ row.description }}</span>
            <el-text v-else type="info">No description yet.</el-text>
          </template>
        </el-table-column>
      </el-table>
    </template>
  </el-main>
</template>

<script setup async lang="ts">
import { Grid } from '@element-plus/icons-vue'
import type { KetalProject } from '~/api/ketal'
import type { DomainEntityList } from '~/types'

definePageMeta({
  auth: false
})

const { $ketal, $routes } = useNuxtApp()
const { params } = useRoute()

const project = ref<KetalProject>(await $ketal.showProjectWithOrganization({
  projectSlug: params.projectSlug as string,
  organizationSlug: (params.organizationSlug as string | undefined) ?? null,
}))
const domainModel = ref<DomainEntityList>((await $ketal.showProjectDomainModel({ projectId: project.value.id })) as DomainEntityList)

const { breadcrumb, canWrite } = useProjectDomain(project)

useHead({
  title: `${project.value.title} domain model${project.value.organization ? ` - ${project.value.organization.name}` : ''} | Dentest`
})
</script>

<style scoped>
.DomainModel-entities {
  margin-top: 1.5rem;
}

.DomainModel-description {
  white-space: pre-line;
}
</style>
