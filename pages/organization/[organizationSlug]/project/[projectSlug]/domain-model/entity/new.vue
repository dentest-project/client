<template>
  <el-main class="Page">
    <ProjectNav :project="project" active="domain" />
    <Breadcrumb :items="breadcrumb" />
    <DomainEntityEditor
      :can-write="canWrite"
      :entity-link="(entityId) => $routes.projectDomainEntity(project, entityId)"
      :initial-value="domainEntity"
      :project-domain-model="projectDomainModel"
      save-label="Create entity"
      :saving="saving"
      :violations="violations"
      @submit="onSubmitted"
    />
  </el-main>
</template>

<script setup async lang="ts">
import type { KetalProject } from '~/api/ketal'
import { ElNotification } from 'element-plus'
import {
  createEmptyDomainEntityDraft,
  extractDomainViolations,
  formatApiErrorMessage,
  toCreateDomainEntityRequest,
  type DomainViolation
} from '~/helpers/domainModel'
import type {
  DomainEntity,
  DomainEntityDraft,
  DomainEntityList
} from '~/types'

definePageMeta({
  auth: false
})

const { $ketal, $router, $routes } = useNuxtApp()
const { params } = useRoute()

const project = ref<KetalProject>(await $ketal.showProjectWithOrganization({
  projectSlug: params.projectSlug as string,
  organizationSlug: (params.organizationSlug as string | undefined) ?? null,
}))
const projectDomainModel = ref<DomainEntityList>((await $ketal.showProjectDomainModel({ projectId: project.value.id })) as DomainEntityList)
const domainEntity = ref<DomainEntityDraft>(createEmptyDomainEntityDraft(project.value.id))
const saving = ref(false)
const violations = ref<DomainViolation[]>([])

const { breadcrumb, canWrite, pageTitle } = useProjectDomain(project, () => [
  { text: 'New entity', href: $routes.projectDomainEntityCreate(project.value) }
])

useHead({
  title: pageTitle('New entity')
})

const onSubmitted = async (submittedEntity: DomainEntityDraft) => {
  saving.value = true

  try {
    const createdEntity = (await $ketal.createDomainEntity(toCreateDomainEntityRequest(submittedEntity))) as DomainEntity

    ElNotification({
      title: 'Entity created',
      message: `${createdEntity.name} is now part of the domain model.`,
      type: 'success',
    })
    await $router.push($routes.projectDomainEntity(project.value, createdEntity.id as string))
  } catch (error) {
    violations.value = extractDomainViolations(error)

    if (violations.value.length === 0) {
      ElNotification({
        title: 'The entity was not created',
        message: formatApiErrorMessage(error, 'Something went wrong while creating the entity. Try again.'),
        type: 'error',
      })
    }
  } finally {
    saving.value = false
  }
}
</script>
