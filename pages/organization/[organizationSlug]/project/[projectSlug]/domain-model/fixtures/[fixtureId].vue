<template>
  <el-main class="Page">
    <ProjectNav :project="project" active="domain" />
    <Breadcrumb :items="breadcrumb" />
    <DomainFixtureEditor
      :can-write="canWrite"
      :entity-selectable="false"
      :entity-link="(entityId) => $routes.projectDomainEntity(project, entityId)"
      :initial-value="domainFixture"
      :project-domain-model="projectDomainModel"
      :project-fixtures="projectFixtures"
      save-label="Save fixture"
      :saving="saving"
      :violations="violations"
      @fixture-created="(fixture) => projectFixtures.push(fixture)"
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

const project = ref<KetalProject>(await $ketal.showProjectWithOrganization({
  projectSlug: route.params.projectSlug as string,
  organizationSlug: (route.params.organizationSlug as string | undefined) ?? null,
}))
const projectDomainModel = ref<DomainEntityList>((await $ketal.showProjectDomainModel({ projectId: project.value.id })) as DomainEntityList)
const projectFixtures = ref<DomainFixtureList>((await $ketal.listProjectFixtures({ projectId: project.value.id })) as DomainFixtureList)
const fixture = (await $ketal.showFixture({ fixtureId: route.params.fixtureId as string })) as DomainFixture
const domainFixture = ref<DomainFixtureDraft>(
  createDomainFixtureDraft(fixture, project.value.id, projectDomainModel.value)
)
const saving = ref(false)
const violations = ref<DomainViolation[]>([])

const { breadcrumb, canWrite, pageTitle } = useProjectDomain(project, () => [
  { text: 'Fixtures', href: $routes.projectFixtures(project.value) },
  { text: domainFixture.value.name, href: $routes.projectFixture(project.value, route.params.fixtureId as string) }
])

useHead({
  title: pageTitle(domainFixture.value.name)
})

const onSubmitted = async (submittedFixture: DomainFixtureDraft) => {
  saving.value = true

  try {
    const updatedFixture = (await $ketal.reviseFixture(
      toUpdateDomainFixtureRequest(submittedFixture, projectDomainModel.value)
    )) as DomainFixture

    projectFixtures.value = (await $ketal.listProjectFixtures({ projectId: project.value.id })) as DomainFixtureList
    domainFixture.value = createDomainFixtureDraft(updatedFixture, project.value.id, projectDomainModel.value)
    ElNotification({
      title: 'Fixture saved',
      message: `Your changes to "${updatedFixture.name}" are saved.`,
      type: 'success',
    })
  } catch (error) {
    violations.value = extractDomainViolations(error)

    if (violations.value.length === 0) {
      ElNotification({
        title: 'The fixture was not saved',
        message: formatApiErrorMessage(error, 'Something went wrong while saving the fixture. Try again.'),
        type: 'error',
      })
    }
  } finally {
    saving.value = false
  }
}

const onDeleted = async () => {
  try {
    await $ketal.deleteFixture({ fixtureId: route.params.fixtureId as string })
    ElNotification({
      title: 'Fixture deleted',
      message: `"${domainFixture.value.name}" is gone.`,
      type: 'success',
    })
    await $router.push($routes.projectFixtures(project.value))
  } catch (error) {
    ElNotification({
      title: 'The fixture was not deleted',
      message: formatApiErrorMessage(error, 'Something went wrong while deleting the fixture. Try again.'),
      type: 'error',
    })
  }
}
</script>
