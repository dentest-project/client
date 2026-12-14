<template>
  <li class="DomainEntityRelationRow">
    <div class="DomainEntityRelationRow-body">
      <div class="DomainEntityRelationRow-sentence">
        <span>Each</span>
        <span class="DomainEntityRelationRow-entity">{{ ownerName }}</span>
        <span>has</span>
        <el-select
          :model-value="association.sourceCardinality"
          :aria-label="`How many ${targetName} each ${ownerName} has`"
          class="DomainEntityRelationRow-quantity"
          @update:model-value="(sourceCardinality: DomainAssociationCardinality) => update({ sourceCardinality })"
        >
          <el-option
            v-for="option in domainRelationQuantityOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <DomainField class="DomainEntityRelationRow-target" :error="visibleError('targetEntity', association.targetEntity?.id)">
          <el-select
            :model-value="association.targetEntity?.id ?? ''"
            aria-label="Related entity"
            filterable
            placeholder="Choose an entity"
            @update:model-value="onTargetChanged"
          >
            <el-option
              v-for="entity in entities"
              :key="entity.id as string"
              :label="entity.name"
              :value="entity.id as string"
            />
          </el-select>
        </DomainField>
        <span>named</span>
        <DomainField class="DomainEntityRelationRow-name" :error="visibleError('sourceName', association.sourceName)">
          <el-input
            ref="nameInput"
            :model-value="association.sourceName"
            :aria-label="`Name of the relation on ${ownerName}`"
            placeholder="e.g. patient"
            @update:model-value="(sourceName: string) => update({ sourceName })"
          />
        </DomainField>
      </div>
      <div class="DomainEntityRelationRow-sentence">
        <span>Each</span>
        <span class="DomainEntityRelationRow-entity" :class="{ 'DomainEntityRelationRow-entity--pending': !association.targetEntity }">{{ targetName }}</span>
        <span>has</span>
        <el-select
          :model-value="association.targetCardinality"
          :aria-label="`How many ${ownerName} each ${targetName} has`"
          class="DomainEntityRelationRow-quantity"
          @update:model-value="(targetCardinality: DomainAssociationCardinality) => update({ targetCardinality })"
        >
          <el-option
            v-for="option in domainRelationQuantityOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <span class="DomainEntityRelationRow-entity DomainEntityRelationRow-target">{{ ownerName }}</span>
        <span>named</span>
        <DomainField class="DomainEntityRelationRow-name" :error="visibleError('targetName', association.targetName)">
          <el-input
            :model-value="association.targetName"
            :aria-label="`Name of the relation on ${targetName}`"
            placeholder="e.g. appointments"
            @update:model-value="(targetName: string) => update({ targetName })"
          />
        </DomainField>
      </div>
      <el-input
        :model-value="association.description ?? ''"
        aria-label="Description"
        class="DomainEntityRelationRow-description"
        placeholder="Describe this relation (optional)"
        @update:model-value="(description: string) => update({ description })"
      />
    </div>
    <div class="DomainEntityRelationRow-actions">
      <el-button
        aria-label="Move this relation up"
        :disabled="first"
        :icon="ArrowUp"
        size="small"
        text
        @click="$emit('move', -1)"
      />
      <el-button
        aria-label="Move this relation down"
        :disabled="last"
        :icon="ArrowDown"
        size="small"
        text
        @click="$emit('move', 1)"
      />
      <el-button
        aria-label="Remove this relation"
        class="DomainEntityRelationRow-remove"
        :icon="Delete"
        text
        @click="$emit('remove')"
      />
    </div>
  </li>
</template>

<script setup lang="ts">
import { ArrowDown, ArrowUp, Delete } from '@element-plus/icons-vue'
import { domainRelationQuantityOptions, type DomainFieldErrors } from '~/helpers/domainModel'
import {
  DomainAssociationCardinality,
  type DomainAssociation,
  type DomainEntity
} from '~/types'

const props = defineProps<{
  association: DomainAssociation,
  entities: DomainEntity[],
  errorPrefix: string,
  errors: DomainFieldErrors,
  first: boolean,
  last: boolean,
  ownerName: string,
  showMissing: boolean
}>()

const emit = defineEmits<{
  move: [shift: number],
  remove: [],
  'update:association': [association: DomainAssociation]
}>()

const nameInput = ref<{ focus: () => void } | null>(null)

const targetName = computed(() => props.association.targetEntity?.name ?? 'the other entity')

const visibleError = (field: string, value?: string | null): string | null =>
  props.showMissing || (value ?? '').trim().length > 0
    ? props.errors[`${props.errorPrefix}.${field}`] ?? null
    : null

const update = (patch: Partial<DomainAssociation>) => {
  emit('update:association', { ...props.association, ...patch })
}

const toMemberName = (entityName: string, cardinality: DomainAssociationCardinality): string => {
  const words = entityName.trim().split(/[^A-Za-z0-9]+/).filter(word => word.length > 0)
  const name = words
    .map((word, index) => index === 0
      ? word.charAt(0).toLocaleLowerCase() + word.slice(1)
      : word.charAt(0).toLocaleUpperCase() + word.slice(1))
    .join('')

  if (name.length === 0 || cardinality !== DomainAssociationCardinality.Many) {
    return name
  }

  if (/[^aeiou]y$/.test(name)) {
    return `${name.slice(0, -1)}ies`
  }

  return /(s|x|ch|sh)$/.test(name) ? `${name}es` : `${name}s`
}

const onTargetChanged = (entityId: string) => {
  const entity = props.entities.find(candidate => candidate.id === entityId)
  const previousEntityName = props.association.targetEntity?.name ?? ''
  const sourceNameWasSuggested = props.association.sourceName.trim().length === 0 ||
    props.association.sourceName === toMemberName(previousEntityName, props.association.sourceCardinality)

  update({
    targetEntity: entity ? { id: entity.id as string, name: entity.name } : null,
    sourceName: entity && sourceNameWasSuggested
      ? toMemberName(entity.name, props.association.sourceCardinality)
      : props.association.sourceName,
    targetName: props.association.targetName.trim().length === 0
      ? toMemberName(props.ownerName === 'this entity' ? '' : props.ownerName, props.association.targetCardinality)
      : props.association.targetName
  })
}

defineExpose({
  focus: () => nameInput.value?.focus()
})
</script>

<style scoped>
.DomainEntityRelationRow {
  align-items: start;
  border-bottom: 1px solid var(--el-border-color-lighter);
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  list-style: none;
  padding: 0.875rem 0;
}

.DomainEntityRelationRow-body {
  display: grid;
  flex: 1;
  gap: 0.5rem;
  min-width: 0;
}

.DomainEntityRelationRow-sentence {
  align-items: start;
  display: grid;
  gap: 0.5rem;
  grid-template-columns: auto minmax(5rem, 9rem) auto 9.5rem minmax(8rem, 12rem) auto minmax(8rem, 14rem);
  justify-content: start;
  line-height: 2rem;
}

.DomainEntityRelationRow-entity {
  background: var(--el-fill-color);
  border-radius: var(--el-border-radius-base);
  font-weight: 600;
  overflow: hidden;
  padding: 0 0.625rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.DomainEntityRelationRow-entity--pending {
  color: var(--el-text-color-secondary);
  font-weight: 400;
}

.DomainEntityRelationRow-description {
  max-width: 44rem;
}

.DomainEntityRelationRow-description :deep(.el-input__wrapper) {
  background: transparent;
  box-shadow: none;
  padding-left: 0;
}

.DomainEntityRelationRow-description :deep(.el-input__wrapper.is-focus),
.DomainEntityRelationRow-description :deep(.el-input__wrapper:hover) {
  box-shadow: 0 1px 0 0 var(--el-border-color);
}

.DomainEntityRelationRow-actions {
  display: flex;
  flex: none;
}

.DomainEntityRelationRow-actions .el-button {
  margin: 0;
  padding: 0.375rem;
}

.DomainEntityRelationRow-remove {
  color: var(--el-text-color-secondary);
}

.DomainEntityRelationRow-remove:hover {
  color: var(--el-color-danger);
}

@media (max-width: 991px) {
  .DomainEntityRelationRow-sentence {
    display: flex;
    flex-wrap: wrap;
  }

  .DomainEntityRelationRow-quantity {
    flex: 0 0 9.5rem;
  }

  .DomainEntityRelationRow-sentence > .DomainEntityRelationRow-target,
  .DomainEntityRelationRow-name {
    flex: 1 1 9rem;
    min-width: 0;
  }

  .DomainEntityRelationRow-sentence > span.DomainEntityRelationRow-target {
    flex: 0 1 auto;
  }

  .DomainEntityRelationRow-sentence + .DomainEntityRelationRow-sentence {
    border-top: 1px dashed var(--el-border-color-lighter);
    padding-top: 0.5rem;
  }
}
</style>
