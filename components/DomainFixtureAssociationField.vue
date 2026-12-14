<template>
  <div class="DomainFixtureField" :class="{ 'DomainField--invalid': !!error }" :data-invalid="error ? 'true' : undefined">
    <div class="DomainFixtureField-heading">
      <label :for="canWrite ? inputId : undefined" class="DomainFixtureField-name">{{ association.sourceName }}</label>
      <span class="DomainFixtureField-meta">{{ meta }}</span>
    </div>
    <div class="DomainFixtureField-body">
      <div v-if="canWrite" class="DomainFixtureField-control">
        <el-select
          :id="inputId"
          :clearable="!isRequired"
          :disabled="targetFixtures.length === 0"
          filterable
          :model-value="isMultiple ? selectedFixtureIds : (selectedFixtureIds[0] ?? '')"
          :multiple="isMultiple"
          :placeholder="placeholder"
          @update:model-value="onSelectionUpdated"
        >
          <el-option
            v-for="fixture in targetFixtures"
            :key="fixture.id as string"
            :disabled="!!takenBy(fixture.id as string)"
            :label="fixture.name"
            :value="fixture.id as string"
          >
            <span>{{ fixture.name }}</span>
            <span v-if="takenBy(fixture.id as string)" class="DomainFixtureAssociationField-taken">
              already linked to {{ takenBy(fixture.id as string) }}
            </span>
          </el-option>
        </el-select>
        <el-button
          class="DomainFixtureAssociationField-create"
          :icon="Plus"
          :type="targetFixtures.length === 0 ? 'primary' : undefined"
          :plain="targetFixtures.length === 0"
          @click="$emit('create')"
        >
          New {{ targetEntityName }}
        </el-button>
      </div>
      <div v-else-if="associationValues.length > 0" class="DomainFixtureField-static">
        {{ associationValues.map(associationValue => associationValue.targetFixture.name).join(', ') }}
      </div>
      <div v-else class="DomainFixtureField-static DomainFixtureField-static--empty">None</div>
      <p v-if="error" class="DomainField-error" role="alert">{{ error }}</p>
      <p v-else-if="association.description?.trim().length" class="DomainField-hint">{{ association.description }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import {
  DomainAssociationCardinality,
  type DomainAssociation,
  type DomainFixtureAssociationValue,
  type DomainFixtureList
} from '~/types'
import { describeDomainRelationQuantity } from '~/helpers/domainModel'

const props = defineProps<{
  association: DomainAssociation,
  associationValues: DomainFixtureAssociationValue[],
  canWrite: boolean,
  error?: string | null,
  projectFixtures: DomainFixtureList,
  takenTargets: Map<string, string>
}>()

const emit = defineEmits<{
  create: [],
  'update:associationValues': [values: DomainFixtureAssociationValue[]]
}>()

const inputId = useId()

const targetEntityName = computed(() => props.association.targetEntity?.name ?? 'fixture')

const isMultiple = computed(() => props.association.sourceCardinality === DomainAssociationCardinality.Many)

const isRequired = computed(() => props.association.sourceCardinality === DomainAssociationCardinality.One)

const meta = computed(() => [
  `${describeDomainRelationQuantity(props.association.sourceCardinality)} ${targetEntityName.value}`,
  ...(isRequired.value ? [] : ['Optional'])
].join(' · ').replace(/^./, letter => letter.toLocaleUpperCase()))

const targetFixtures = computed(() => props.projectFixtures
  .filter(fixture => !!fixture.id && fixture.entity.id === props.association.targetEntity?.id)
  .sort((left, right) => left.name.localeCompare(right.name)))

const placeholder = computed(() => {
  if (targetFixtures.value.length === 0) {
    return `No ${targetEntityName.value} fixture yet`
  }

  return isRequired.value ? `Choose a ${targetEntityName.value} fixture` : 'None'
})

const selectedFixtureIds = computed(() => props.associationValues.map(associationValue => associationValue.targetFixture.id))

const takenBy = (fixtureId: string): string | null =>
  props.association.targetCardinality === DomainAssociationCardinality.Many
    ? null
    : props.takenTargets.get(`${props.association.id}:${fixtureId}`) ?? null

const onSelectionUpdated = (selection?: string | string[] | null) => {
  const fixtureIds = Array.isArray(selection) ? selection : (selection ? [selection] : [])

  emit('update:associationValues', fixtureIds.map(createAssociationValue))
}

const createAssociationValue = (fixtureId: string): DomainFixtureAssociationValue => {
  const existingValue = props.associationValues.find(associationValue => associationValue.targetFixture.id === fixtureId)
  const targetFixture = props.projectFixtures.find(candidate => candidate.id === fixtureId)

  return {
    id: existingValue?.id ?? null,
    association: {
      id: props.association.id as string,
      sourceName: props.association.sourceName,
      targetName: props.association.targetName,
      targetEntity: props.association.targetEntity
        ? {
            id: props.association.targetEntity.id,
            name: props.association.targetEntity.name
          }
        : null
    },
    targetFixture: {
      id: fixtureId,
      name: targetFixture?.name ?? existingValue?.targetFixture.name ?? 'Unknown fixture',
      entity: targetFixture?.entity
        ? {
            id: targetFixture.entity.id,
            name: targetFixture.entity.name
          }
        : undefined
    }
  }
}
</script>

<style scoped>
.DomainFixtureAssociationField-create {
  flex: none;
  margin: 0;
}

.DomainFixtureAssociationField-taken {
  color: var(--el-text-color-secondary);
  float: right;
  font-size: 0.8125rem;
  margin-left: 1rem;
}
</style>
