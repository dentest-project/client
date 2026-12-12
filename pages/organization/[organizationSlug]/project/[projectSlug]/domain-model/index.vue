<template>
  <el-main>
    <Breadcrumb :items="breadcrumb" />
    <h1>Domain model</h1>
    <ActionsBar>
      <AddDomainEntityButton v-if="canWrite" :to="$routes.projectDomainEntityCreate(project)" />
      <DomainFixturesLink :to="$routes.projectFixtures(project)" />
    </ActionsBar>
    <Panel v-if="domainModel.length === 0" type="info">
      {{ canWrite ? 'This project has no entities yet. Create the first one to start shaping the model.' : 'This project has no entities yet.' }}
    </Panel>
    <template v-else>
      <DomainModelGraph :entities="domainModel" />
      <el-row :gutter="20">
        <el-col
          v-for="entity in domainModel"
          :key="entity.id"
          :xs="24"
          :sm="12"
          :lg="8"
          class="DomainModel-cardColumn"
        >
          <DomainEntityCard :entity="entity" :to="$routes.projectDomainEntity(project, entity.id as string)" />
        </el-col>
      </el-row>
    </template>
  </el-main>
</template>

<script setup async lang="ts">
import type { KetalProject } from '~/api/ketal'
import {
  type BreadcrumbItems,
  type DomainEntityList
} from '~/types'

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

useHead({
  title: `${project.value.title} domain model${project.value.organization ? ` - ${project.value.organization.name}` : ''} | Dentest`
})

const canWrite = computed(() => !project.value.archived && (
  project.value.permissions.some(permission => permission === 'admin' || permission === 'write') || (
    !!project.value.organization &&
    project.value.organization.permissions.some(permission => permission === 'admin' || permission === 'project_write')
  )
))

const breadcrumb = computed((): BreadcrumbItems => {
  const items = [] as BreadcrumbItems

  if (project.value.organization) {
    items.push({
      text: project.value.organization.name,
      href: $routes.organization(project.value.organization.slug),
      disabled: false,
    })
  }

  items.push({
    text: project.value.title,
    href: $routes.project(project.value),
    disabled: false,
  })

  items.push({
    text: 'Domain model',
    href: $routes.projectDomainModel(project.value),
    disabled: true,
  })

  return items
})
</script>

<style scoped>
.DomainModel-cardColumn {
  margin-bottom: 1.25rem;
}
</style>
