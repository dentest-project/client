<template>
  <div ref="root" class="DomainEntityEditor">
    <Panel v-if="!canWrite" type="info" bold>
      This project is read only for you. The domain model is visible, but editing is disabled.
    </Panel>

    <header class="DomainEntityEditor-header">
      <template v-if="canWrite">
        <div class="DomainEntityEditor-identity">
          <DomainField
            v-slot="{ id }"
            class="DomainEntityEditor-name"
            :error="visibleNameError"
            label="Entity name"
          >
            <el-input
              :id="id"
              v-model="draft.name"
              placeholder="e.g. Patient"
              size="large"
            />
          </DomainField>
          <div v-if="hasHeaderActions" class="DomainEntityEditor-headerActions">
            <slot name="header-actions" />
          </div>
        </div>
        <DomainField v-slot="{ id }" class="DomainEntityEditor-description" label="Description" optional>
          <el-input
            :id="id"
            v-model="draft.description"
            :autosize="{ minRows: 2, maxRows: 8 }"
            placeholder="What this entity is, in the words of the business"
            type="textarea"
          />
        </DomainField>
      </template>
      <template v-else>
        <h1 class="DomainEntityEditor-title">{{ entityName }}</h1>
        <p v-if="draft.description.trim().length > 0" class="DomainEntityEditor-staticDescription">{{ draft.description }}</p>
      </template>
    </header>

    <section class="DomainEntityEditor-section">
      <h2 class="DomainEntityEditor-sectionTitle">Properties</h2>
      <p class="DomainEntityEditor-sectionDescription">The values each {{ entityName }} holds.</p>
      <div v-if="draft.properties.length > 0 && canWrite" class="DomainEntityEditor-columns" aria-hidden="true">
        <span>Name</span>
        <span>Type</span>
        <span>Rules and description</span>
      </div>
      <ul v-if="draft.properties.length > 0" class="DomainEntityEditor-list">
        <DomainEntityPropertyRow
          v-for="(property, index) in draft.properties"
          :key="keyOf(property, index)"
          ref="propertyRows"
          :can-write="canWrite"
          :error-prefix="`properties.${index}`"
          :errors="errors"
          :first="index === 0"
          :last="index === draft.properties.length - 1"
          :property="property"
          :show-missing="submitted"
          @move="(shift) => moveItem(draft.properties, index, shift)"
          @remove="draft.properties.splice(index, 1)"
          @update:property="(updatedProperty) => replaceItem(draft.properties, index, updatedProperty)"
        />
      </ul>
      <p v-else-if="!canWrite" class="DomainEntityEditor-empty">This entity has no properties.</p>
      <el-button v-if="canWrite" class="DomainEntityEditor-add" :icon="Plus" @click="onPropertyAdded">
        Add property
      </el-button>
    </section>

    <section class="DomainEntityEditor-section">
      <h2 class="DomainEntityEditor-sectionTitle">Relations</h2>
      <p class="DomainEntityEditor-sectionDescription">
        How {{ entityName }} is linked to other entities. Each relation reads in both directions.
      </p>
      <ul v-if="canWrite && draft.associations.length > 0" class="DomainEntityEditor-list">
        <DomainEntityRelationRow
          v-for="(association, index) in draft.associations"
          :key="keyOf(association, index)"
          ref="relationRows"
          :association="association"
          :entities="selectableEntities"
          :error-prefix="`associations.${index}`"
          :errors="errors"
          :first="index === 0"
          :last="index === draft.associations.length - 1"
          :owner-name="entityName"
          :show-missing="submitted"
          @move="(shift) => moveItem(draft.associations, index, shift)"
          @remove="draft.associations.splice(index, 1)"
          @update:association="(updatedAssociation) => replaceItem(draft.associations, index, updatedAssociation)"
        />
      </ul>
      <ul v-else-if="draft.associations.length > 0" class="DomainEntityEditor-list">
        <li
          v-for="(association, index) in draft.associations"
          :key="association.id ?? index"
          class="DomainEntityEditor-staticRelation"
        >
          <DomainRelationSentence
            :cardinality="association.sourceCardinality"
            :name="association.sourceName"
            :other="association.targetEntity?.name ?? 'Unknown entity'"
            :other-link="association.targetEntity?.id ? entityLink(association.targetEntity.id) : null"
            :owner="entityName"
          />
          <DomainRelationSentence
            :cardinality="association.targetCardinality"
            :name="association.targetName"
            :other="entityName"
            :owner="association.targetEntity?.name ?? 'Unknown entity'"
          />
          <p v-if="association.description" class="DomainEntityEditor-relationNote">{{ association.description }}</p>
        </li>
      </ul>
      <p v-else-if="!canWrite && draft.targetAssociations.length === 0" class="DomainEntityEditor-empty">
        This entity has no relations.
      </p>
      <el-button
        v-if="canWrite"
        class="DomainEntityEditor-add"
        :disabled="selectableEntities.length === 0"
        :icon="Plus"
        @click="onAssociationAdded"
      >
        Add relation
      </el-button>
      <p v-if="canWrite && selectableEntities.length === 0" class="DomainEntityEditor-addHint">
        Relations link two saved entities. Save this one first, then come back to link it to itself or to another entity.
      </p>

      <template v-if="draft.targetAssociations.length > 0">
        <h3 class="DomainEntityEditor-subTitle">Defined on other entities</h3>
        <ul class="DomainEntityEditor-list">
          <li
            v-for="(association, index) in draft.targetAssociations"
            :key="association.id ?? index"
            class="DomainEntityEditor-staticRelation"
          >
            <DomainRelationSentence
              :cardinality="association.targetCardinality"
              :name="association.targetName"
              :other="association.sourceEntity?.name ?? 'Unknown entity'"
              :other-link="association.sourceEntity?.id ? entityLink(association.sourceEntity.id) : null"
              :owner="entityName"
            />
            <DomainRelationSentence
              :cardinality="association.sourceCardinality"
              :name="association.sourceName"
              :other="entityName"
              :owner="association.sourceEntity?.name ?? 'Unknown entity'"
            />
            <p v-if="association.description" class="DomainEntityEditor-relationNote">{{ association.description }}</p>
            <NuxtLink
              v-if="canWrite && association.sourceEntity?.id"
              :to="entityLink(association.sourceEntity.id)"
              class="DomainEntityEditor-relationLink"
            >
              Edit on {{ association.sourceEntity.name }}
            </NuxtLink>
          </li>
        </ul>
      </template>
    </section>

    <DomainFormActions
      v-if="canWrite"
      :messages="serverMessages"
      :problem-count="submitted ? Object.keys(errors).length : 0"
      :save-label="saveLabel"
      :saving="saving"
      @save="onSubmitted"
      @show-problem="showFirstProblem"
    />
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import {
  createEmptyDomainAssociation,
  createEmptyDomainProperty,
  normalizeDomainEntityDraft,
  toDomainEntityFieldKey,
  validateDomainEntity,
  type DomainFieldErrors,
  type DomainViolation
} from '~/helpers/domainModel'
import type { DomainEntity, DomainEntityDraft } from '~/types'

const props = defineProps<{
  canWrite: boolean,
  entityLink: (entityId: string) => string,
  initialValue: DomainEntityDraft,
  projectDomainModel: DomainEntity[],
  saveLabel: string,
  saving?: boolean,
  violations?: DomainViolation[]
}>()

const emit = defineEmits<{
  submit: [value: DomainEntityDraft]
}>()

const slots = useSlots()
const root = ref<HTMLElement | null>(null)
const propertyRows = ref<Array<{ focus: () => void }>>([])
const relationRows = ref<Array<{ focus: () => void }>>([])
const submitted = ref(false)
const serverViolations = ref<DomainViolation[]>([])
const rowKeys = new WeakMap<object, number>()
let nextRowKey = 0

const cloneValue = <T>(value: T): T => JSON.parse(JSON.stringify(value))

const trackRows = (value: DomainEntityDraft): DomainEntityDraft => {
  [...value.properties, ...value.associations].forEach((row) => {
    rowKeys.set(row, nextRowKey++)
  })

  return value
}

const draft = ref(trackRows(normalizeDomainEntityDraft(cloneValue(props.initialValue))))

watch(() => props.initialValue, (newValue) => {
  draft.value = trackRows(normalizeDomainEntityDraft(cloneValue(newValue)))
  submitted.value = false
}, { deep: true })

watch(() => props.violations, (violations) => {
  serverViolations.value = violations ?? []

  if (serverViolations.value.length > 0) {
    nextTick(showFirstProblem)
  }
})

watch(draft, () => {
  serverViolations.value = []
}, { deep: true })

const hasHeaderActions = computed(() => !!slots['header-actions'])

const entityName = computed(() => draft.value.name.trim().length > 0 ? draft.value.name.trim() : 'this entity')

const selectableEntities = computed(() => props.projectDomainModel.filter(entity => !!entity.id))

const errors = computed((): DomainFieldErrors => {
  const serverErrors = Object.fromEntries(serverViolations.value
    .map(violation => [toDomainEntityFieldKey(violation.propertyPath), violation.message] as const)
    .filter((entry): entry is [string, string] => entry[0] !== null))

  return {
    ...serverErrors,
    ...validateDomainEntity(normalizeDomainEntityDraft(cloneValue(draft.value)), props.projectDomainModel)
  }
})

const serverMessages = computed(() => serverViolations.value
  .filter(violation => toDomainEntityFieldKey(violation.propertyPath) === null)
  .map(violation => violation.message))

const visibleNameError = computed(() => submitted.value || draft.value.name.trim().length > 0 ? errors.value.name : null)

const keyOf = (row: object, index: number): number => rowKeys.get(toRaw(row)) ?? index

const replaceItem = <T extends object>(items: T[], index: number, item: T) => {
  rowKeys.set(toRaw(item), rowKeys.get(toRaw(items[index])) ?? nextRowKey++)
  items[index] = item
}

const moveItem = <T>(items: T[], index: number, shift: number) => {
  const targetIndex = index + shift

  if (targetIndex < 0 || targetIndex >= items.length) {
    return
  }

  items.splice(targetIndex, 0, ...items.splice(index, 1))
}

const onPropertyAdded = async () => {
  const property = createEmptyDomainProperty()

  rowKeys.set(property, nextRowKey++)
  draft.value.properties.push(property)
  await nextTick()
  propertyRows.value[propertyRows.value.length - 1]?.focus()
}

const onAssociationAdded = () => {
  const association = createEmptyDomainAssociation()

  rowKeys.set(association, nextRowKey++)
  draft.value.associations.push(association)
}

const showFirstProblem = () => {
  const field = root.value?.querySelector<HTMLElement>('[data-invalid="true"]')

  field?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  field?.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true })
}

const onSubmitted = async () => {
  submitted.value = true

  if (Object.keys(errors.value).length > 0) {
    await nextTick()
    showFirstProblem()
    return
  }

  emit('submit', normalizeDomainEntityDraft(cloneValue(draft.value)))
}
</script>

<style scoped>
.DomainEntityEditor {
  max-width: 72rem;
}

.DomainEntityEditor-header {
  display: grid;
  gap: 1rem;
  margin-top: 1.5rem;
  max-width: 44rem;
}

.DomainEntityEditor-identity {
  align-items: start;
  display: flex;
  gap: 1rem;
}

.DomainEntityEditor-name {
  flex: 1;
}

.DomainEntityEditor-name :deep(.el-input__inner) {
  font-size: 1.25rem;
  font-weight: 600;
}

.DomainEntityEditor-headerActions {
  padding-top: 1.5625rem;
}

.DomainEntityEditor-title {
  margin: 0;
}

.DomainEntityEditor-staticDescription {
  color: var(--el-text-color-regular);
  line-height: 1.6;
  margin: 0;
  white-space: pre-line;
}

.DomainEntityEditor-section {
  margin-top: 3rem;
}

.DomainEntityEditor-sectionTitle {
  font-size: 1.25rem;
  margin: 0;
}

.DomainEntityEditor-sectionDescription {
  color: var(--el-text-color-secondary);
  margin: 0.25rem 0 1rem;
}

.DomainEntityEditor-subTitle {
  color: var(--el-text-color-secondary);
  font-size: 0.875rem;
  font-weight: 600;
  margin: 2rem 0 0;
}

.DomainEntityEditor-columns {
  border-bottom: 1px solid var(--el-border-color);
  color: var(--el-text-color-secondary);
  column-gap: 0.75rem;
  display: grid;
  font-size: 0.8125rem;
  grid-template-columns: 3.25rem minmax(9rem, 1.2fr) 8.5rem 5.75rem minmax(8rem, 1.4fr) 2rem;
  padding-bottom: 0.5rem;
}

.DomainEntityEditor-columns > :nth-child(1) {
  grid-column: 2;
}

.DomainEntityEditor-columns > :nth-child(3) {
  grid-column: 5;
  padding-left: 0.5rem;
}

.DomainEntityEditor-list {
  margin: 0;
  padding: 0;
}

.DomainEntityEditor-add {
  margin-top: 1rem;
}

.DomainEntityEditor-addHint,
.DomainEntityEditor-empty {
  color: var(--el-text-color-secondary);
  margin: 0.75rem 0 0;
  max-width: 44rem;
}

.DomainEntityEditor-staticRelation {
  border-bottom: 1px solid var(--el-border-color-lighter);
  display: grid;
  gap: 0.25rem;
  list-style: none;
  padding: 0.875rem 0;
}

.DomainEntityEditor-relationNote {
  color: var(--el-text-color-secondary);
  margin: 0.25rem 0 0;
}

.DomainEntityEditor-relationLink {
  color: var(--el-color-primary);
  font-size: 0.875rem;
  justify-self: start;
  margin-top: 0.25rem;
  text-decoration: none;
}

.DomainEntityEditor-relationLink:hover {
  text-decoration: underline;
}

@media (max-width: 767px) {
  .DomainEntityEditor-columns {
    display: none;
  }

  .DomainEntityEditor-identity {
    flex-direction: column;
  }

  .DomainEntityEditor-headerActions {
    padding-top: 0;
  }
}
</style>
