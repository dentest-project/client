<template>
  <el-main class="Page DomainFixturesPage">
    <ProjectNav :project="project" active="domain" />
    <Breadcrumb :items="breadcrumb" />
    <h1 class="DomainFixturesPage-title">Fixtures</h1>
    <p class="DomainFixturesPage-intro">
      Named examples of each entity in the domain model.
    </p>
    <Panel v-if="domainModel.length === 0" type="info">
      {{ canWrite ? 'Fixtures are examples of entities. Create an entity in the domain model first.' : 'This project has no entities in its domain model yet.' }}
    </Panel>
    <template v-else>
      <DomainFixtureTableOfContents
        v-if="showTableOfContents"
        :items="tableOfContentsItems"
      />
      <div class="DomainFixturesPage-groups">
        <DomainFixtureGroup
          v-for="entity in domainModel"
          :key="entity.id as string"
          :anchor-id="getEntityAnchorId(entity.id as string)"
          :can-write="canWrite"
          :create-link="$routes.projectFixtureCreate(project, entity.id as string)"
          :entity="entity"
          :entity-link="$routes.projectDomainEntity(project, entity.id as string)"
          :fixture-link="(fixtureId) => $routes.projectFixture(project, fixtureId)"
          :fixtures="fixturesByEntityId[entity.id as string] ?? []"
        />
      </div>
    </template>
  </el-main>
</template>

<script setup async lang="ts">
import type { KetalProject } from '~/api/ketal'
import type {
  DomainEntityList,
  DomainFixtureList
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
const projectFixtures = ref<DomainFixtureList>((await $ketal.listProjectFixtures({ projectId: project.value.id })) as DomainFixtureList)

const { breadcrumb, canWrite, pageTitle } = useProjectDomain(project, () => [
  { text: 'Fixtures', href: $routes.projectFixtures(project.value) }
])

useHead({
  title: pageTitle('Fixtures')
})

const fixturesByEntityId = computed<Record<string, DomainFixtureList>>(() =>
  projectFixtures.value.reduce((groups, fixture) => {
    groups[fixture.entity.id] = [...(groups[fixture.entity.id] ?? []), fixture]

    return groups
  }, {} as Record<string, DomainFixtureList>)
)

const getEntityAnchorId = (entityId: string): string => `fixture-entity-${entityId}`

const tableOfContentsItems = computed(() => domainModel.value.map(entity => ({
  anchorId: getEntityAnchorId(entity.id as string),
  label: entity.name
})))

const showTableOfContents = computed(() => domainModel.value.length > 3)
</script>

<style scoped>
.DomainFixturesPage-title {
  margin-bottom: 0;
}

.DomainFixturesPage-intro {
  color: var(--el-text-color-secondary);
  margin: 0.5rem 0 2rem;
}

.DomainFixturesPage-groups {
  display: grid;
  gap: 2.5rem;
}
</style>
