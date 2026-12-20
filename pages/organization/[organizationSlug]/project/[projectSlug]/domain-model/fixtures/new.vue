<template>
  <el-main class="Page">
    <ProjectNav :project="project" active="domain" />
    <Breadcrumb :items="breadcrumb" />
    <DomainFixtureEditor
      :can-write="canWrite"
      :entity-selectable="true"
      :entity-link="(entityId) => $routes.projectDomainEntity(project, entityId)"
      :initial-value="domainFixture"
      :project-domain-model="projectDomainModel"
      :project-fixtures="projectFixtures"
      save-label="Create fixture"
      :saving="saving"
      :violations="violations"
      @fixture-created="(fixture) => projectFixtures.push(fixture)"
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
import {
  extractDomainViolations,
  formatApiErrorMessage,
  type DomainViolation
} from '~/helpers/domainModel'
import type {
  DomainEntityList,
  DomainFixture,
  DomainFixtureDraft,
  DomainFixtureList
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
  createEmptyDomainFixtureDraft(project.value.id, projectDomainModel.value, entityId?.toString())
)
const saving = ref(false)
const violations = ref<DomainViolation[]>([])

const { breadcrumb, canWrite, pageTitle } = useProjectDomain(project, () => [
  { text: 'Fixtures', href: $routes.projectFixtures(project.value) },
  { text: 'New fixture', href: $routes.projectFixtureCreate(project.value) }
])

useHead({
  title: pageTitle('New fixture')
})

const onSubmitted = async (submittedFixture: DomainFixtureDraft) => {
  saving.value = true

  try {
    const createdFixture = (await $ketal.createFixture(
      toCreateDomainFixtureRequest(submittedFixture, projectDomainModel.value)
    )) as DomainFixture

    ElNotification({
      title: 'Fixture created',
      message: `"${createdFixture.name}" has been created.`,
      type: 'success',
    })
    await $router.push($routes.projectFixtures(project.value))
  } catch (error) {
    violations.value = extractDomainViolations(error)

    if (violations.value.length === 0) {
      ElNotification({
        title: 'The fixture was not created',
        message: formatApiErrorMessage(error, 'Something went wrong while creating the fixture. Try again.'),
        type: 'error',
      })
    }
  } finally {
    saving.value = false
  }
}
</script>
