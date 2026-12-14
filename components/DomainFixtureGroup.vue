<template>
  <section :id="anchorId" class="DomainFixtureGroup">
    <header class="DomainFixtureGroup-header">
      <h2 class="DomainFixtureGroup-title">
        <NuxtLink :to="entityLink">{{ entity.name }}</NuxtLink>
      </h2>
      <span class="DomainFixtureGroup-count">{{ fixtureCountLabel }}</span>
      <AddFixtureButton
        v-if="canWrite"
        class="DomainFixtureGroup-action"
        :label="`New ${entity.name} fixture`"
        plain
        size="small"
        :to="createLink"
      />
    </header>
    <div v-if="fixtures.length > 0" class="DomainFixtureGroup-scroll" tabindex="0" role="region" :aria-label="`${entity.name} fixtures`">
      <table class="DomainFixtureGroup-table">
        <thead>
          <tr>
            <th scope="col">Fixture</th>
            <th v-for="property in entity.properties" :key="property.id as string" scope="col">{{ property.name }}</th>
            <th v-for="association in entity.associations" :key="association.id as string" scope="col">{{ association.sourceName }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="fixture in fixtures" :key="fixture.id as string">
            <th scope="row">
              <NuxtLink :to="fixtureLink(fixture.id as string)" class="DomainFixtureGroup-fixture">{{ fixture.name }}</NuxtLink>
            </th>
            <td
              v-for="property in entity.properties"
              :key="property.id as string"
              :class="{ 'DomainFixtureGroup-none': getPropertyValue(fixture, property.id) === null }"
              :title="getPropertyValue(fixture, property.id) ?? undefined"
            >
              {{ getPropertyValue(fixture, property.id) ?? '—' }}
            </td>
            <td v-for="association in entity.associations" :key="association.id as string">
              <template v-for="(target, index) in getTargets(fixture, association.id)" :key="target.id">
                <span v-if="index > 0">, </span>
                <NuxtLink :to="fixtureLink(target.id)" class="DomainFixtureGroup-target">{{ target.name }}</NuxtLink>
              </template>
              <span v-if="getTargets(fixture, association.id).length === 0" class="DomainFixtureGroup-none">—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="DomainFixtureGroup-empty">
      No {{ entity.name }} fixture yet.
    </p>
  </section>
</template>

<script setup lang="ts">
import { formatDomainFixtureValue } from '~/helpers/domainFixtures'
import type { DomainEntity, DomainFixture, DomainFixtureList, DomainFixtureSummary } from '~/types'

const props = defineProps<{
  anchorId: string,
  canWrite: boolean,
  createLink: string,
  entity: DomainEntity,
  entityLink: string,
  fixtureLink: (fixtureId: string) => string,
  fixtures: DomainFixtureList
}>()

const fixtureCountLabel = computed(() => `${props.fixtures.length} ${props.fixtures.length === 1 ? 'fixture' : 'fixtures'}`)

const getPropertyValue = (fixture: DomainFixture, propertyId?: string | null): string | null =>
  formatDomainFixtureValue(fixture.propertyValues.find(propertyValue => propertyValue.property.id === propertyId))

const getTargets = (fixture: DomainFixture, associationId?: string | null): DomainFixtureSummary[] =>
  fixture.associationValues
    .filter(associationValue => associationValue.association.id === associationId)
    .map(associationValue => associationValue.targetFixture)
</script>

<style scoped>
.DomainFixtureGroup {
  min-width: 0;
  scroll-margin-top: 6rem;
}

.DomainFixtureGroup-header {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin-bottom: 0.75rem;
}

.DomainFixtureGroup-title {
  font-size: 1.25rem;
  margin: 0;
}

.DomainFixtureGroup-title a {
  color: inherit;
  text-decoration: none;
}

.DomainFixtureGroup-title a:hover {
  color: var(--el-color-primary);
}

.DomainFixtureGroup-count {
  color: var(--el-text-color-secondary);
  flex: 1;
  font-size: 0.875rem;
}

.DomainFixtureGroup-action {
  align-self: center;
}

.DomainFixtureGroup-scroll {
  border: 1px solid var(--el-border-color-light);
  border-radius: var(--el-border-radius-base);
  overflow-x: auto;
}

.DomainFixtureGroup-scroll:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 1px;
}

.DomainFixtureGroup-table {
  border-collapse: collapse;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  min-width: 100%;
}

.DomainFixtureGroup-table th,
.DomainFixtureGroup-table td {
  max-width: 18rem;
  overflow: hidden;
  padding: 0.625rem 1rem;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.DomainFixtureGroup-table thead th {
  background: var(--el-fill-color-lighter);
  border-bottom: 1px solid var(--el-border-color-light);
  color: var(--el-text-color-secondary);
  font-size: 0.8125rem;
  font-weight: 600;
}

.DomainFixtureGroup-table tbody tr {
  position: relative;
  transition: background-color 150ms ease-out;
}

.DomainFixtureGroup-table tbody tr + tr > * {
  border-top: 1px solid var(--el-border-color-lighter);
}

.DomainFixtureGroup-table tbody tr:hover {
  background: var(--el-fill-color-light);
}

.DomainFixtureGroup-fixture {
  color: var(--el-color-primary);
  font-weight: 600;
  text-decoration: none;
}

.DomainFixtureGroup-fixture::after {
  content: '';
  inset: 0;
  position: absolute;
}

.DomainFixtureGroup-fixture:focus-visible {
  outline: none;
}

.DomainFixtureGroup-fixture:focus-visible::after {
  outline: 2px solid var(--el-color-primary);
  outline-offset: -2px;
}

.DomainFixtureGroup-target {
  color: var(--el-text-color-regular);
  position: relative;
  text-decoration: underline;
  text-decoration-color: var(--el-border-color-darker);
  text-underline-offset: 0.2em;
  z-index: 1;
}

.DomainFixtureGroup-target:hover {
  color: var(--el-color-primary);
}

.DomainFixtureGroup-none {
  color: var(--el-text-color-placeholder);
}

.DomainFixtureGroup-empty {
  border: 1px dashed var(--el-border-color);
  border-radius: var(--el-border-radius-base);
  color: var(--el-text-color-secondary);
  margin: 0;
  padding: 1rem 1.25rem;
}
</style>
