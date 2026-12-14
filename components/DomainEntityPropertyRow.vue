<template>
  <li class="DomainEntityPropertyRow" :class="{ 'DomainEntityPropertyRow--open': open }">
    <div v-if="canWrite" class="DomainEntityPropertyRow-main">
      <div class="DomainEntityPropertyRow-move">
        <el-button
          :aria-label="`Move ${title} up`"
          :disabled="first"
          :icon="ArrowUp"
          size="small"
          text
          @click="$emit('move', -1)"
        />
        <el-button
          :aria-label="`Move ${title} down`"
          :disabled="last"
          :icon="ArrowDown"
          size="small"
          text
          @click="$emit('move', 1)"
        />
      </div>
      <DomainField class="DomainEntityPropertyRow-name" :error="nameError">
        <el-input
          ref="nameInput"
          :model-value="property.name"
          aria-label="Property name"
          placeholder="Property name"
          @update:model-value="(name: string) => update({ name })"
        />
      </DomainField>
      <el-select
        :model-value="property.type"
        aria-label="Type"
        class="DomainEntityPropertyRow-type"
        @update:model-value="onTypeChanged"
      >
        <el-option
          v-for="option in domainPropertyTypeOptions"
          :key="option.value"
          :label="option.label"
          :value="option.value"
        />
      </el-select>
      <el-checkbox
        :model-value="!property.nullable"
        class="DomainEntityPropertyRow-required"
        label="Required"
        @update:model-value="(required: boolean) => update({ nullable: !required })"
      />
      <button
        :aria-expanded="open"
        class="DomainEntityPropertyRow-details"
        :class="{ 'DomainEntityPropertyRow-details--empty': !summary, 'DomainEntityPropertyRow-details--invalid': hasRuleError }"
        type="button"
        @click="open = !open"
      >
        <span class="DomainEntityPropertyRow-detailsText">{{ summary ?? (hasRules ? 'Add rules or a description' : 'Add a description') }}</span>
        <el-icon class="DomainEntityPropertyRow-chevron"><ArrowDown /></el-icon>
      </button>
      <el-button
        :aria-label="`Remove ${title}`"
        class="DomainEntityPropertyRow-remove"
        :icon="Delete"
        text
        @click="$emit('remove')"
      />
    </div>
    <div v-else class="DomainEntityPropertyRow-main DomainEntityPropertyRow-main--static">
      <span class="DomainEntityPropertyRow-staticName">{{ title }}</span>
      <span>{{ getDomainPropertyTypeLabel(property.type) }}</span>
      <span class="DomainEntityPropertyRow-staticMeta">{{ property.nullable ? 'Optional' : 'Required' }}</span>
      <span class="DomainEntityPropertyRow-staticMeta">{{ [...rules, property.description.trim()].filter(Boolean).join(' · ') }}</span>
    </div>

    <div v-if="canWrite && open" class="DomainEntityPropertyRow-panel">
      <DomainField
        v-for="rule in ruleFields"
        :key="rule.kind"
        v-slot="{ id }"
        :class="{ 'DomainEntityPropertyRow-wide': rule.input === 'text' }"
        :error="errors[`${errorPrefix}.rules.${rule.kind}`]"
        :label="rule.label"
        optional
      >
        <el-select
          v-if="rule.input === 'format'"
          :id="id"
          clearable
          :model-value="rule.constraint?.format ?? ''"
          placeholder="Any text"
          @update:model-value="(format: DomainPropertyStringFormat | '') => setRule(rule.kind, format ? { format } : null)"
        >
          <el-option
            v-for="formatOption in domainPropertyStringFormatOptions"
            :key="formatOption.value"
            :label="formatOption.label"
            :value="formatOption.value"
          />
        </el-select>
        <el-input-number
          v-else-if="rule.input === 'integer'"
          :id="id"
          align="left"
          :controls="false"
          :model-value="rule.constraint?.integerValue ?? undefined"
          placeholder="No limit"
          @update:model-value="(integerValue?: number | null) => setRule(rule.kind, typeof integerValue === 'number' ? { integerValue } : null)"
        />
        <el-input
          v-else
          :id="id"
          :inputmode="rule.input === 'decimal' ? 'decimal' : undefined"
          :model-value="(rule.input === 'decimal' ? rule.constraint?.decimalValue : rule.constraint?.stringValue) ?? ''"
          :placeholder="rule.input === 'text' ? 'e.g. ^[A-Z]{2}-\\d{4}$' : 'No limit'"
          :type="nativeInputTypes[rule.input] ?? 'text'"
          @update:model-value="(value: string) => setRule(rule.kind, value.length === 0 ? null : rule.input === 'decimal' ? { decimalValue: value } : { stringValue: value })"
        />
      </DomainField>
      <DomainField v-slot="{ id }" class="DomainEntityPropertyRow-wide" label="Description" optional>
        <el-input
          :id="id"
          :autosize="{ minRows: 1, maxRows: 6 }"
          :model-value="property.description"
          placeholder="What this property means for the business"
          type="textarea"
          @update:model-value="(description: string) => update({ description })"
        />
      </DomainField>
    </div>
  </li>
</template>

<script setup lang="ts">
import { ArrowDown, ArrowUp, Delete } from '@element-plus/icons-vue'
import {
  describeDomainPropertyRules,
  domainPropertyStringFormatOptions,
  domainPropertyTypeOptions,
  getAllowedConstraintKinds,
  getDomainConstraintValueInput,
  getDomainPropertyTypeLabel,
  getDomainRuleLabel,
  type DomainConstraintValueInput,
  type DomainFieldErrors
} from '~/helpers/domainModel'
import {
  DomainPropertyConstraintKind,
  type DomainProperty,
  type DomainPropertyConstraint,
  type DomainPropertyStringFormat,
  type DomainPropertyType
} from '~/types'

const props = defineProps<{
  canWrite: boolean,
  errorPrefix: string,
  errors: DomainFieldErrors,
  first: boolean,
  last: boolean,
  property: DomainProperty,
  showMissing: boolean
}>()

const emit = defineEmits<{
  move: [shift: number],
  remove: [],
  'update:property': [property: DomainProperty]
}>()

const ruleOrder = [
  DomainPropertyConstraintKind.Format,
  DomainPropertyConstraintKind.MinLength,
  DomainPropertyConstraintKind.MaxLength,
  DomainPropertyConstraintKind.Min,
  DomainPropertyConstraintKind.Max,
  DomainPropertyConstraintKind.Precision,
  DomainPropertyConstraintKind.Scale,
  DomainPropertyConstraintKind.Pattern
]

const nativeInputTypes: Partial<Record<DomainConstraintValueInput, string>> = {
  date: 'date',
  datetime: 'datetime-local',
  time: 'time'
}

const open = ref(false)
const nameInput = ref<{ focus: () => void } | null>(null)

const title = computed(() => props.property.name.trim().length > 0 ? props.property.name.trim() : 'this property')

const rules = computed(() => describeDomainPropertyRules(props.property))

const hasRules = computed(() => getAllowedConstraintKinds(props.property.type).length > 0)

const summary = computed(() => {
  const parts = [...rules.value, props.property.description.trim()].filter(part => part.length > 0)

  return parts.length > 0 ? parts.join(' · ') : null
})

const ruleFields = computed(() => ruleOrder
  .filter(kind => getAllowedConstraintKinds(props.property.type).includes(kind))
  .map(kind => ({
    kind,
    constraint: props.property.constraints.find(constraint => constraint.kind === kind) ?? null,
    input: getDomainConstraintValueInput(props.property.type, kind) as DomainConstraintValueInput,
    label: getDomainRuleLabel(props.property.type, kind)
  })))

const hasRuleError = computed(() => Object.keys(props.errors).some(key => key.startsWith(`${props.errorPrefix}.rules.`)))

const nameError = computed(() => {
  const error = props.errors[`${props.errorPrefix}.name`]

  return props.showMissing || props.property.name.trim().length > 0 ? error : null
})

watch(() => props.showMissing && hasRuleError.value, (mustOpen) => {
  if (mustOpen) {
    open.value = true
  }
}, { immediate: true })

const update = (patch: Partial<DomainProperty>) => {
  emit('update:property', { ...props.property, ...patch })
}

const setRule = (kind: DomainPropertyConstraintKind, value: Partial<DomainPropertyConstraint> | null) => {
  const current = props.property.constraints.find(constraint => constraint.kind === kind)
  const others = props.property.constraints.filter(constraint => constraint.kind !== kind)
  const constraints = value === null
    ? others
    : [
        ...others,
        {
          id: current?.id ?? null,
          kind,
          stringValue: null,
          integerValue: null,
          decimalValue: null,
          format: null,
          ...value
        }
      ]

  update({
    constraints: constraints.sort((left, right) => ruleOrder.indexOf(left.kind) - ruleOrder.indexOf(right.kind))
  })
}

const onTypeChanged = (type: DomainPropertyType) => {
  update({
    type,
    constraints: props.property.constraints.filter(constraint =>
      getAllowedConstraintKinds(type).includes(constraint.kind) &&
      getDomainConstraintValueInput(type, constraint.kind) === getDomainConstraintValueInput(props.property.type, constraint.kind)
    )
  })
}

defineExpose({
  focus: () => nameInput.value?.focus()
})
</script>

<style scoped>
.DomainEntityPropertyRow {
  border-bottom: 1px solid var(--el-border-color-lighter);
  list-style: none;
}

.DomainEntityPropertyRow-main {
  align-items: start;
  column-gap: 0.75rem;
  display: grid;
  grid-template-columns: auto minmax(9rem, 1.2fr) 8.5rem auto minmax(8rem, 1.4fr) auto;
  padding: 0.5rem 0;
}

.DomainEntityPropertyRow-main--static {
  align-items: baseline;
  grid-template-columns: minmax(9rem, 1.2fr) 8.5rem 6rem minmax(8rem, 1.6fr);
  padding: 0.75rem 0;
}

.DomainEntityPropertyRow-move {
  display: flex;
  padding-top: 0.25rem;
}

.DomainEntityPropertyRow-move .el-button {
  margin: 0;
  padding: 0.25rem;
}

.DomainEntityPropertyRow-required {
  height: 2rem;
  margin-right: 0;
}

.DomainEntityPropertyRow-details {
  align-items: center;
  background: none;
  border: 0;
  border-radius: var(--el-border-radius-base);
  color: var(--el-text-color-regular);
  cursor: pointer;
  display: flex;
  font: inherit;
  font-size: 0.875rem;
  gap: 0.5rem;
  justify-content: space-between;
  min-height: 2rem;
  min-width: 0;
  padding: 0 0.5rem;
  text-align: left;
  transition: background-color 150ms ease-out;
}

.DomainEntityPropertyRow-details:hover {
  background: var(--el-fill-color-light);
}

.DomainEntityPropertyRow-details:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 1px;
}

.DomainEntityPropertyRow-details--empty {
  color: var(--el-text-color-secondary);
}

.DomainEntityPropertyRow-details--invalid {
  color: var(--el-color-danger);
}

.DomainEntityPropertyRow-detailsText {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.DomainEntityPropertyRow-chevron {
  flex: none;
  transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
}

.DomainEntityPropertyRow--open .DomainEntityPropertyRow-chevron {
  transform: rotate(180deg);
}

.DomainEntityPropertyRow-remove {
  color: var(--el-text-color-secondary);
  margin: 0;
  padding: 0.5rem;
}

.DomainEntityPropertyRow-remove:hover {
  color: var(--el-color-danger);
}

.DomainEntityPropertyRow-panel {
  background: var(--el-fill-color-lighter);
  border-radius: var(--el-border-radius-base);
  display: grid;
  gap: 1rem 1.25rem;
  grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
  margin: 0.25rem 0 0.75rem;
  padding: 1rem 1.25rem 1.25rem;
}

.DomainEntityPropertyRow-wide {
  grid-column: 1 / -1;
}

.DomainEntityPropertyRow-staticName {
  font-weight: 600;
}

.DomainEntityPropertyRow-staticMeta {
  color: var(--el-text-color-secondary);
}

@media (max-width: 767px) {
  .DomainEntityPropertyRow-main {
    grid-template-columns: auto minmax(0, 1fr) auto;
    row-gap: 0.5rem;
  }

  .DomainEntityPropertyRow-name {
    grid-column: 2;
  }

  .DomainEntityPropertyRow-remove {
    grid-column: 3;
    grid-row: 1;
  }

  .DomainEntityPropertyRow-type,
  .DomainEntityPropertyRow-required,
  .DomainEntityPropertyRow-details {
    grid-column: 2 / -1;
  }

  .DomainEntityPropertyRow-main--static {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}
</style>
