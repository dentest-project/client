<template>
  <el-main class="Page">
    <ProjectNav :project="project" active="domain" />
    <Breadcrumb :items="breadcrumb" />
    <DomainEntityEditor
      :can-write="canWrite"
      :entity-link="(entityId) => $routes.projectDomainEntity(project, entityId)"
      :initial-value="domainEntity"
      :project-domain-model="projectDomainModel"
      save-label="Save entity"
      :saving="saving"
      :violations="violations"
      @submit="onSubmitted"
    >
      <template v-if="canWrite" #header-actions>
        <AddFixtureButton
          :label="`New ${domainEntity.name} fixture`"
          plain
          :to="$routes.projectFixtureCreate(project, params.entityId as string)"
        />
        <DeleteButton label="Delete entity" @deleted="onDeleted" />
      </template>
    </DomainEntityEditor>
  </el-main>
</template>

<script setup async lang="ts">
import type { KetalProject } from '~/api/ketal'
import { ElNotification } from 'element-plus'
import {
  createDomainEntityDraft,
  extractDomainViolations,
  formatApiErrorMessage,
  toUpdateDomainEntityRequest,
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
const matchedEntity = projectDomainModel.value.find(entity => entity.id === params.entityId)

if (!matchedEntity) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Entity not found'
  })
}

const domainEntity = ref<DomainEntityDraft>(createDomainEntityDraft(matchedEntity, project.value.id))
const saving = ref(false)
const violations = ref<DomainViolation[]>([])

const { breadcrumb, canWrite, pageTitle } = useProjectDomain(project, () => [
  { text: domainEntity.value.name, href: $routes.projectDomainEntity(project.value, params.entityId as string) }
])

useHead({
  title: pageTitle(domainEntity.value.name)
})

const onSubmitted = async (submittedEntity: DomainEntityDraft) => {
  saving.value = true

  try {
    const updatedEntity = (await $ketal.remodelDomainEntity(toUpdateDomainEntityRequest(submittedEntity))) as DomainEntity

    domainEntity.value = createDomainEntityDraft(updatedEntity, project.value.id)
    projectDomainModel.value = (await $ketal.showProjectDomainModel({ projectId: project.value.id })) as DomainEntityList
    ElNotification({
      title: 'Entity saved',
      message: `Your changes to ${updatedEntity.name} are saved.`,
      type: 'success',
    })
  } catch (error) {
    violations.value = extractDomainViolations(error)

    if (violations.value.length === 0 || !isInvalidEntity(error)) {
      violations.value = []
      ElNotification({
        title: 'The entity was not saved',
        message: formatApiErrorMessage(error, 'Something went wrong while saving the entity. Try again.'),
        type: 'error',
      })
    }
  } finally {
    saving.value = false
  }
}

const isInvalidEntity = (error: unknown): boolean => (error as { message?: string } | null)?.message === 'InvalidDomainEntity'

const onDeleted = async () => {
  try {
    await $ketal.deleteDomainEntity({ domainEntityId: params.entityId as string })
    ElNotification({
      title: 'Entity deleted',
      message: `${domainEntity.value.name} is no longer part of the domain model.`,
      type: 'success',
    })
    await $router.push($routes.projectDomainModel(project.value))
  } catch (error) {
    ElNotification({
      title: 'The entity was not deleted',
      message: formatApiErrorMessage(error, 'Something went wrong while deleting the entity. Try again.'),
      type: 'error',
    })
  }
}
</script>
