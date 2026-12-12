<template>
  <el-main>
    <Breadcrumb :items="breadcrumb" />
    <DomainFixtureEditor
      :can-write="canWrite"
      :entity-selectable="false"
      :entity-link="(entityId) => $routes.projectDomainEntity(project, entityId)"
      :initial-value="domainFixture"
      :project-domain-model="projectDomainModel"
      :project-fixtures="projectFixtures"
      save-label="Save fixture"
      @submit="onSubmitted"
    >
      <template v-if="canWrite" #header-actions>
        <DeleteButton label="Delete fixture" @deleted="onDeleted" />
      </template>
    </DomainFixtureEditor>
  </el-main>
</template>

<script setup async lang="ts">
import type { KetalProject } from '~/api/ketal'
import { ElNotification } from 'element-plus'
import {
  createDomainFixtureDraft,
  toUpdateDomainFixtureRequest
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

const project = ref<KetalProject>(await $ketal.showProjectWithOrganization({
  projectSlug: route.params.projectSlug as string,
  organizationSlug: (route.params.organizationSlug as string | undefined) ?? null,
}))
const projectDomainModel = ref<DomainEntityList>((await $ketal.showProjectDomainModel({ projectId: project.value.id })) as DomainEntityList)
const projectFixtures = ref<DomainFixtureList>((await $ketal.listProjectFixtures({ projectId: project.value.id })) as DomainFixtureList)
const fixture = (await $ketal.showFixture({ fixtureId: route.params.fixtureId as string })) as DomainFixture
const domainFixture = ref<DomainFixtureDraft>(
  createDomainFixtureDraft(fixture, project.value.id, projectDomainModel.value, projectFixtures.value)
)

useHead({
  title: `${domainFixture.value.name} - ${project.value.title}${project.value.organization ? ` - ${project.value.organization.name}` : ''} | Dentest`
})

const canWrite = computed(() => !project.value.archived && (
  project.value.permissions.some(permission => permission === 'admin' || permission === 'write') || (
    !!project.value.organization &&
    project.value.organization.permissions.some(permission => permission === 'admin' || permission === 'project_write')
  )
))

const onSubmitted = async (submittedFixture: DomainFixtureDraft) => {
  try {
    const updatedFixture = (await $ketal.reviseFixture(
      toUpdateDomainFixtureRequest(submittedFixture, projectDomainModel.value)
    )) as DomainFixture

    projectFixtures.value = (await $ketal.listProjectFixtures({ projectId: project.value.id })) as DomainFixtureList
    domainFixture.value = createDomainFixtureDraft(updatedFixture, project.value.id, projectDomainModel.value, projectFixtures.value)

    ElNotification({
      title: 'Fixture updated',
      message: 'The fixture has been successfully updated',
      type: 'success',
    })
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: formatApiErrorMessage(error, 'An error occurred while updating the fixture'),
      type: 'error',
    })
  }
}

const onDeleted = async () => {
  try {
    await $ketal.deleteFixture({ fixtureId: route.params.fixtureId as string })

    ElNotification({
      title: 'Fixture deleted',
      message: 'The fixture has been successfully deleted',
      type: 'success',
    })

    await $router.push($routes.projectFixtures(project.value))
  } catch (error) {
    ElNotification({
      title: 'An error occurred',
      message: formatApiErrorMessage(error, 'An error occurred while deleting the fixture'),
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
    text: domainFixture.value.name,
    href: $routes.projectFixture(project.value, route.params.fixtureId as string),
    disabled: true,
  })

  return items
})
</script>
