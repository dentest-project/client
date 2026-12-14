<template>
  <div ref="root" class="DomainFixtureEditor">
    <Panel v-if="!canWrite" type="info" bold>
      This project is read only for you. Fixtures are visible, but editing is disabled.
    </Panel>

    <header class="DomainFixtureEditor-header">
      <template v-if="canWrite">
        <div class="DomainFixtureEditor-identity">
          <DomainField
            v-slot="{ id }"
            class="DomainFixtureEditor-name"
            :error="visibleError('name', draft.name)"
            hint="A short name that says what makes this example different from the others."
            label="Fixture name"
          >
            <el-input
              :id="id"
              v-model="draft.name"
              :placeholder="selectedEntity ? `e.g. ${selectedEntity.name} with …` : 'e.g. Patient with an overdue invoice'"
              size="large"
            />
          </DomainField>
          <div v-if="hasHeaderActions" class="DomainFixtureEditor-headerActions">
            <slot name="header-actions" />
          </div>
        </div>
        <DomainField
          v-if="entitySelectable"
          v-slot="{ id }"
          class="DomainFixtureEditor-entity"
          :error="submitted ? errors.entity : null"
          label="Entity"
        >
          <el-select
            :id="id"
            filterable
            :model-value="draft.entity.id"
            placeholder="Choose what this fixture is an example of"
            @update:model-value="onEntityUpdated"
          >
            <el-option
              v-for="entity in selectableEntities"
              :key="entity.id as string"
              :label="entity.name"
              :value="entity.id as string"
            />
          </el-select>
        </DomainField>
      </template>
      <h1 v-else class="DomainFixtureEditor-title">{{ draft.name }}</h1>
      <p v-if="selectedEntity && !entitySelectable && !embedded" class="DomainFixtureEditor-kind">
        A fixture of
        <NuxtLink v-if="entityLink" :to="entityLink(selectedEntity.id as string)">{{ selectedEntity.name }}</NuxtLink>
        <span v-else>{{ selectedEntity.name }}</span>
      </p>
    </header>

    <template v-if="selectedEntity">
      <section v-if="selectedEntity.properties.length > 0" class="DomainFixtureEditor-section">
        <div class="DomainFixtureEditor-sectionHeader">
          <h2 class="DomainFixtureEditor-sectionTitle">Properties</h2>
          <el-button
            v-if="canWrite && emptyPropertyCount > 0"
            :icon="MagicStick"
            link
            type="primary"
            @click="onFillEmptyClicked"
          >
            Fill {{ emptyPropertyCount === 1 ? 'the empty property' : `the ${emptyPropertyCount} empty properties` }} with sample values
          </el-button>
        </div>
        <DomainFixturePropertyField
          v-for="property in selectedEntity.properties"
          :key="property.id as string"
          :can-write="canWrite"
          :error="visiblePropertyError(property)"
          :model-value="propertyValueById[property.id as string]"
          :property="property"
          @update:model-value="(value) => onPropertyValueUpdated(property.id as string, value)"
        />
      </section>

      <section v-if="selectedEntity.associations.length > 0" class="DomainFixtureEditor-section">
        <div class="DomainFixtureEditor-sectionHeader">
          <h2 class="DomainFixtureEditor-sectionTitle">Relations</h2>
        </div>
        <DomainFixtureAssociationField
          v-for="association in selectedEntity.associations"
          :key="association.id as string"
          :association="association"
          :association-values="associationValuesById[association.id as string] ?? []"
          :can-write="canWrite"
          :error="visibleAssociationError(association)"
          :project-fixtures="knownFixtures"
          :taken-targets="takenTargets"
          @create="relatedAssociation = association"
          @update:association-values="(values) => onAssociationValuesUpdated(association.id as string, values)"
        />
      </section>

      <p
        v-if="selectedEntity.properties.length === 0 && selectedEntity.associations.length === 0"
        class="DomainFixtureEditor-empty"
      >
        {{ selectedEntity.name }} has no properties or relations yet, so this fixture only has a name.
      </p>
    </template>
    <p v-else-if="canWrite" class="DomainFixtureEditor-empty">
      Choose an entity to see the values this fixture needs.
    </p>

    <DomainFormActions
      v-if="canWrite"
      :messages="serverMessages"
      :problem-count="submitted ? Object.keys(errors).length : 0"
      :save-label="saveLabel"
      :saving="saving"
      @save="onSubmitClicked"
      @show-problem="showFirstProblem"
    />

    <DomainFixtureQuickCreate
      v-if="relatedAssociation?.targetEntity"
      :entity-id="relatedAssociation.targetEntity.id"
      :project-domain-model="projectDomainModel"
      :project-fixtures="knownFixtures"
      :project-id="draft.project.id"
      @close="relatedAssociation = null"
      @created="onRelatedFixtureCreated"
      @fixture-created="onFixtureKnown"
    />
  </div>
</template>

<script setup lang="ts">
import { MagicStick } from '@element-plus/icons-vue'
import {
  buildTakenAssociationTargets,
  getDomainEntityById,
  getDomainFixtureAssociationKey,
  getDomainFixturePropertyKey,
  isDraftPropertyValueMissing,
  normalizeDomainFixtureDraft,
  suggestDomainFixturePropertyValue,
  validateDomainFixture
} from '~/helpers/domainFixtures'
import type { DomainViolation } from '~/helpers/domainModel'
import {
  DomainAssociationCardinality,
  type DomainAssociation,
  type DomainEntity,
  type DomainFixture,
  type DomainFixtureAssociationValue,
  type DomainFixtureDraft,
  type DomainFixtureList,
  type DomainFixturePropertyValueDraft,
  type DomainProperty
} from '~/types'

const props = defineProps<{
  canWrite: boolean,
  embedded?: boolean,
  entityLink?: (entityId: string) => string,
  entitySelectable: boolean,
  initialValue: DomainFixtureDraft,
  projectDomainModel: DomainEntity[],
  projectFixtures: DomainFixtureList,
  saveLabel: string,
  saving?: boolean,
  violations?: DomainViolation[]
}>()

const emit = defineEmits<{
  'fixture-created': [fixture: DomainFixture],
  submit: [value: DomainFixtureDraft]
}>()

const slots = useSlots()
const root = ref<HTMLElement | null>(null)
const submitted = ref(false)
const createdFixtures = ref<DomainFixtureList>([])
const relatedAssociation = ref<DomainAssociation | null>(null)
const serverMessages = ref<string[]>([])

const normalizeDraft = (value: DomainFixtureDraft): DomainFixtureDraft =>
  normalizeDomainFixtureDraft(value, props.projectDomainModel)

const draft = ref<DomainFixtureDraft>(normalizeDraft(props.initialValue))

watch(() => props.initialValue, (newInitialValue) => {
  draft.value = normalizeDraft(newInitialValue)
  submitted.value = false
}, { deep: true })

watch(() => props.violations, (violations) => {
  serverMessages.value = (violations ?? []).map(violation => violation.message)
})

watch(draft, () => {
  serverMessages.value = []
}, { deep: true })

const hasHeaderActions = computed(() => !!slots['header-actions'])

const selectableEntities = computed(() => props.projectDomainModel.filter(entity => !!entity.id))

const selectedEntity = computed(() => getDomainEntityById(props.projectDomainModel, draft.value.entity.id))

const knownFixtures = computed(() => [
  ...props.projectFixtures,
  ...createdFixtures.value.filter(created => !props.projectFixtures.some(fixture => fixture.id === created.id))
])

const takenTargets = computed(() => buildTakenAssociationTargets(knownFixtures.value, draft.value.id))

const errors = computed(() => validateDomainFixture(draft.value, props.projectDomainModel, knownFixtures.value))

const propertyValueById = computed(() => Object.fromEntries(
  draft.value.propertyValues.map(propertyValue => [propertyValue.property.id, propertyValue])
))

const associationValuesById = computed<Record<string, DomainFixtureAssociationValue[]>>(() =>
  draft.value.associationValues.reduce((groups, associationValue) => {
    const associationId = associationValue.association.id

    groups[associationId] = [...(groups[associationId] ?? []), associationValue]

    return groups
  }, {} as Record<string, DomainFixtureAssociationValue[]>)
)

const emptyProperties = computed(() => (selectedEntity.value?.properties ?? []).filter((property) => {
  const propertyValue = propertyValueById.value[property.id as string]

  return !propertyValue || isDraftPropertyValueMissing(propertyValue, property.type)
}))

const emptyPropertyCount = computed(() => emptyProperties.value.length)

const visibleError = (key: string, value?: string | null): string | null =>
  submitted.value || (value ?? '').trim().length > 0 ? errors.value[key] ?? null : null

const visiblePropertyError = (property: DomainProperty): string | null => {
  const propertyValue = propertyValueById.value[property.id as string]
  const isMissing = !propertyValue || isDraftPropertyValueMissing(propertyValue, property.type)

  return submitted.value || !isMissing ? errors.value[getDomainFixturePropertyKey(property.id)] ?? null : null
}

const visibleAssociationError = (association: DomainAssociation): string | null => {
  const hasSelection = (associationValuesById.value[association.id as string] ?? []).length > 0

  return submitted.value || hasSelection ? errors.value[getDomainFixtureAssociationKey(association.id)] ?? null : null
}

const onEntityUpdated = (entityId?: string) => {
  draft.value = normalizeDraft({
    ...draft.value,
    entity: {
      id: entityId ?? ''
    }
  })
  submitted.value = false
}

const onPropertyValueUpdated = (propertyId: string, propertyValue: DomainFixturePropertyValueDraft) => {
  draft.value = {
    ...draft.value,
    propertyValues: draft.value.propertyValues.map(currentPropertyValue =>
      currentPropertyValue.property.id === propertyId ? propertyValue : currentPropertyValue
    )
  }
}

const onFillEmptyClicked = () => {
  const emptyPropertiesById = new Map(emptyProperties.value.map(property => [property.id as string, property]))

  draft.value = {
    ...draft.value,
    propertyValues: draft.value.propertyValues.map((propertyValue) => {
      const property = emptyPropertiesById.get(propertyValue.property.id)

      return property ? suggestDomainFixturePropertyValue(propertyValue, property) : propertyValue
    })
  }
}

const onAssociationValuesUpdated = (associationId: string, associationValues: DomainFixtureAssociationValue[]) => {
  draft.value = {
    ...draft.value,
    associationValues: [
      ...draft.value.associationValues.filter(associationValue => associationValue.association.id !== associationId),
      ...associationValues
    ]
  }
}

const onFixtureKnown = (fixture: DomainFixture) => {
  createdFixtures.value = [...createdFixtures.value, fixture]
  emit('fixture-created', fixture)
}

const onRelatedFixtureCreated = (fixture: DomainFixture) => {
  const association = relatedAssociation.value

  relatedAssociation.value = null
  onFixtureKnown(fixture)

  if (!association?.id || !fixture.id) {
    return
  }

  const linkedFixture: DomainFixtureAssociationValue = {
    id: null,
    association: {
      id: association.id,
      sourceName: association.sourceName,
      targetName: association.targetName,
      targetEntity: association.targetEntity ?? null
    },
    targetFixture: {
      id: fixture.id,
      name: fixture.name,
      entity: fixture.entity
    }
  }

  onAssociationValuesUpdated(association.id, association.sourceCardinality === DomainAssociationCardinality.Many
    ? [...(associationValuesById.value[association.id] ?? []), linkedFixture]
    : [linkedFixture])
}

const showFirstProblem = () => {
  const field = root.value?.querySelector<HTMLElement>('[data-invalid="true"]')

  field?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  field?.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true })
}

const onSubmitClicked = async () => {
  submitted.value = true

  if (Object.keys(errors.value).length > 0) {
    await nextTick()
    showFirstProblem()
    return
  }

  emit('submit', normalizeDraft(draft.value))
}
</script>

<style scoped>
.DomainFixtureEditor {
  max-width: 60rem;
}

.DomainFixtureEditor-header {
  display: grid;
  gap: 1rem;
  margin-top: 1.5rem;
  max-width: 44rem;
}

.DomainFixtureEditor-identity {
  align-items: start;
  display: flex;
  gap: 1rem;
}

.DomainFixtureEditor-name {
  flex: 1;
}

.DomainFixtureEditor-name :deep(.el-input__inner) {
  font-size: 1.25rem;
  font-weight: 600;
}

.DomainFixtureEditor-headerActions {
  padding-top: 1.5625rem;
}

.DomainFixtureEditor-entity {
  max-width: 22rem;
}

.DomainFixtureEditor-title {
  margin: 0;
}

.DomainFixtureEditor-kind {
  color: var(--el-text-color-secondary);
  margin: 0;
}

.DomainFixtureEditor-kind a {
  color: var(--el-color-primary);
  font-weight: 600;
  text-decoration: none;
}

.DomainFixtureEditor-kind a:hover {
  text-decoration: underline;
}

.DomainFixtureEditor-section {
  margin-top: 2.5rem;
}

.DomainFixtureEditor-sectionHeader {
  align-items: baseline;
  border-bottom: 1px solid var(--el-border-color);
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  justify-content: space-between;
  padding-bottom: 0.625rem;
}

.DomainFixtureEditor-sectionTitle {
  font-size: 1.25rem;
  margin: 0;
}

.DomainFixtureEditor-empty {
  color: var(--el-text-color-secondary);
  margin: 2rem 0 0;
}

@media (max-width: 767px) {
  .DomainFixtureEditor-identity {
    flex-direction: column;
  }

  .DomainFixtureEditor-headerActions {
    padding-top: 0;
  }
}
</style>
