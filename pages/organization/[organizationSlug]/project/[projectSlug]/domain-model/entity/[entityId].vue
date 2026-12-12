<template>
  <el-main>
    <Breadcrumb :items="breadcrumb" />
    <DomainEntityEditor
      :can-write="canWrite"
      :entity-link="(entityId) => $routes.projectDomainEntity(project, entityId)"
      :initial-value="domainEntity"
      :project-domain-model="projectDomainModel"
      save-label="Save entity"
      @submit="onSubmitted"
    >
      <template v-if="canWrite" #header-actions>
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
  formatApiErrorMessage,
  toUpdateDomainEntityRequest
} from '~/helpers/domainModel'
import {
  type BreadcrumbItems,
  type DomainEntity,
  type DomainEntityDraft,
  type DomainEntityList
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

useHead({
  title: `${domainEntity.value.name} - ${project.value.title}${project.value.organization ? ` - ${project.value.organization.name}` : ''} | Dentest`
})

const canWrite = computed(() => !project.value.archived && (
  project.value.permissions.some(permission => permission === 'admin' || permission === 'write') || (
    !!project.value.organization &&
    project.value.organization.permissions.some(permission => permission === 'admin' || permission === 'project_write')
  )
))

const onSubmitted = async (submittedEntity: DomainEntityDraft) => {
  try {
    const updatedEntity = (await $ketal.remodelDomainEntity(toUpdateDomainEntityRequest(submittedEntity))) as DomainEntity

    domainEntity.value = createDomainEntityDraft(updatedEntity, project.value.id)
    projectDomainModel.value = (await $ketal.showProjectDomainModel({ projectId: project.value.id })) as DomainEntityList

    ElNotification({
      title: 'Entity updated',
      message: 'The entity has been successfully updated',
      type: 'success',
    })
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: formatApiErrorMessage(error, 'An error occurred while updating the entity'),
      type: 'error',
    })
  }
}

const onDeleted = async () => {
  try {
    await $ketal.deleteDomainEntity({ domainEntityId: params.entityId as string })

    ElNotification({
      title: 'Entity deleted',
      message: 'The entity has been successfully deleted',
      type: 'success',
    })

    await $router.push($routes.projectDomainModel(project.value))
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: formatApiErrorMessage(error, 'An error occurred while deleting the entity'),
      type: 'error',
    })
  }
}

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
    disabled: false,
  })

  items.push({
    text: domainEntity.value.name,
    href: $routes.projectDomainEntity(project.value, params.entityId),
    disabled: true,
  })

  return items
})
</script>
