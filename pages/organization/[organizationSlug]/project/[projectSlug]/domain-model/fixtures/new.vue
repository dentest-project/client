<template>
  <el-main>
    <Breadcrumb :items="breadcrumb" />
    <DomainFixtureEditor
      :can-write="canWrite"
      :entity-selectable="true"
      :entity-link="(entityId) => $routes.projectDomainEntity(project, entityId)"
      :initial-value="domainFixture"
      :project-domain-model="projectDomainModel"
      :project-fixtures="projectFixtures"
      save-label="Create fixture"
      @submit="onSubmitted"
    />
  </el-main>
</template>

<script setup async lang="ts">
import type { KetalProject } from '~/api/ketal'
import { ElNotification } from 'element-plus'
import {
  createEmptyDomainFixtureDraft,
  toCreateDomainFixtureRequest
} from '~/helpers/domainFixtures'
import { formatApiErrorMessage } from '~/helpers/domainModel'
import {
  type BreadcrumbItems,
  type DomainFixture,
  type DomainEntityList,
  type DomainFixtureDraft,
  type DomainFixtureList
} from '~/types'

definePageMeta({
  auth: false
})

const route = useRoute()
const { $ketal, $router, $routes } = useNuxtApp()
const entityId = Array.isArray(route.query.entityId) ? route.query.entityId[0] : route.query.entityId

const project = ref<KetalProject>(await $ketal.showProjectWithOrganization({
  projectSlug: route.params.projectSlug as string,
  organizationSlug: (route.params.organizationSlug as string | undefined) ?? null,
}))
const projectDomainModel = ref<DomainEntityList>((await $ketal.showProjectDomainModel({ projectId: project.value.id })) as DomainEntityList)
const projectFixtures = ref<DomainFixtureList>((await $ketal.listProjectFixtures({ projectId: project.value.id })) as DomainFixtureList)
const domainFixture = ref<DomainFixtureDraft>(
  createEmptyDomainFixtureDraft(project.value.id, projectDomainModel.value, projectFixtures.value, entityId?.toString())
)

useHead({
  title: `New fixture - ${project.value.title}${project.value.organization ? ` - ${project.value.organization.name}` : ''} | Dentest`
})

const canWrite = computed(() => !project.value.archived && (
  project.value.permissions.some(permission => permission === 'admin' || permission === 'write') || (
    !!project.value.organization &&
    project.value.organization.permissions.some(permission => permission === 'admin' || permission === 'project_write')
  )
))

const onSubmitted = async (submittedFixture: DomainFixtureDraft) => {
  try {
    const createdFixture = (await $ketal.createFixture(
      toCreateDomainFixtureRequest(submittedFixture, projectDomainModel.value)
    )) as DomainFixture

    ElNotification({
      title: 'Fixture created',
      message: 'The fixture has been successfully created',
      type: 'success',
    })

    await $router.push($routes.projectFixture(project.value, createdFixture.id as string))
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: formatApiErrorMessage(error, 'An error occurred while creating the fixture'),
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
    text: 'Fixtures',
    href: $routes.projectFixtures(project.value),
    disabled: false,
  })

  items.push({
    text: 'New fixture',
    href: $routes.projectFixtureCreate(project.value),
    disabled: true,
  })

  return items
})
</script>
