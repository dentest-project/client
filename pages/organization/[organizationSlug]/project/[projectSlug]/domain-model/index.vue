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
.DomainModel-cardColumn {
  margin-bottom: 1.25rem;
}
</style>
