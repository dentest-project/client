<template>
  <div class="DomainFixtureField" :class="{ 'DomainField--invalid': !!error }" :data-invalid="error ? 'true' : undefined">
    <div class="DomainFixtureField-heading">
      <label :for="canWrite && !isBoolean ? inputId : undefined" class="DomainFixtureField-name">{{ property.name }}</label>
      <span class="DomainFixtureField-meta">{{ meta }}</span>
    </div>
    <div class="DomainFixtureField-body">
      <div v-if="canWrite" class="DomainFixtureField-control">
        <el-radio-group
          v-if="isBoolean"
          :aria-label="property.name"
          :model-value="booleanChoice"
          @update:model-value="onBooleanChoiceUpdated"
        >
          <el-radio-button label="Yes" value="yes" />
          <el-radio-button label="No" value="no" />
          <el-radio-button v-if="property.nullable" label="No value" value="none" />
        </el-radio-group>
        <el-date-picker
          v-else-if="property.type === DomainPropertyType.Date"
          :id="inputId"
          :model-value="modelValue.stringValue ?? ''"
          :placeholder="placeholder"
          type="date"
          value-format="YYYY-MM-DD"
          @update:model-value="onStringValueUpdated"
        />
        <el-date-picker
          v-else-if="property.type === DomainPropertyType.Datetime"
          :id="inputId"
          :model-value="modelValue.stringValue ?? ''"
          :placeholder="placeholder"
          type="datetime"
          value-format="YYYY-MM-DDTHH:mm:ss"
          @update:model-value="onStringValueUpdated"
        />
        <el-time-picker
          v-else-if="property.type === DomainPropertyType.Time"
          :id="inputId"
          format="HH:mm:ss"
          :model-value="modelValue.stringValue ?? ''"
          :placeholder="placeholder"
          value-format="HH:mm:ss"
          @update:model-value="onStringValueUpdated"
        />
        <el-input-number
          v-else-if="property.type === DomainPropertyType.Integer"
          :id="inputId"
          align="left"
          :controls="false"
          :model-value="modelValue.integerValue ?? undefined"
          :placeholder="placeholder"
          @update:model-value="onIntegerValueUpdated"
        />
        <el-input
          v-else-if="property.type === DomainPropertyType.Decimal"
          :id="inputId"
          inputmode="decimal"
          :model-value="modelValue.decimalValue ?? ''"
          :placeholder="placeholder"
          @update:model-value="onDecimalValueUpdated"
        />
        <el-input
          v-else
          :id="inputId"
          :autosize="property.type === DomainPropertyType.Text ? { minRows: 2, maxRows: 10 } : undefined"
          :model-value="modelValue.stringValue ?? ''"
          :placeholder="placeholder"
          :type="property.type === DomainPropertyType.Text ? 'textarea' : 'text'"
          @update:model-value="onStringValueUpdated"
        />
        <el-tooltip content="Fill with a sample value" :show-after="400">
          <el-button
            :aria-label="`Fill ${property.name} with a sample value`"
            class="DomainFixtureField-sample"
            :icon="MagicStick"
            @click="onSampleClicked"
          />
        </el-tooltip>
      </div>
      <div v-else class="DomainFixtureField-static" :class="{ 'DomainFixtureField-static--empty': displayValue === null }">
        {{ displayValue ?? 'No value' }}
      </div>
      <p v-if="error" class="DomainField-error" role="alert">{{ error }}</p>
      <p v-else-if="property.description.trim().length > 0" class="DomainField-hint">{{ property.description }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { MagicStick } from '@element-plus/icons-vue'
import {
  DomainPropertyType,
  type DomainFixturePropertyValueDraft,
  type DomainProperty
} from '~/types'
import {
  formatDomainFixtureValue,
  suggestDomainFixturePropertyValue
} from '~/helpers/domainFixtures'
import {
  describeDomainPropertyRules,
  getDomainPropertyTypeLabel
} from '~/helpers/domainModel'

const props = defineProps<{
  canWrite: boolean,
  error?: string | null,
  modelValue: DomainFixturePropertyValueDraft,
  property: DomainProperty
}>()

const emit = defineEmits<{
  'update:modelValue': [value: DomainFixturePropertyValueDraft]
}>()

const inputId = useId()

const isBoolean = computed(() => props.property.type === DomainPropertyType.Boolean)

const meta = computed(() => [
  getDomainPropertyTypeLabel(props.property.type),
  ...describeDomainPropertyRules(props.property),
  ...(props.property.nullable ? ['Optional'] : [])
].join(' · '))

const placeholder = computed(() => props.property.nullable ? 'No value' : '')

const displayValue = computed(() => formatDomainFixtureValue(props.modelValue))

const booleanChoice = computed(() => {
  if (typeof props.modelValue.booleanValue !== 'boolean') {
    return props.property.nullable ? 'none' : undefined
  }

  return props.modelValue.booleanValue ? 'yes' : 'no'
})

const updateValue = (value: Partial<DomainFixturePropertyValueDraft>) => {
  const nextValue = {
    id: props.modelValue.id ?? null,
    property: {
      id: props.modelValue.property.id
    },
    stringValue: null,
    integerValue: null,
    decimalValue: null,
    booleanValue: null,
    ...value
  }

  emit('update:modelValue', {
    ...nextValue,
    enabled: [nextValue.stringValue, nextValue.integerValue, nextValue.decimalValue, nextValue.booleanValue]
      .some(slot => slot !== null && slot !== '')
  })
}

const onBooleanChoiceUpdated = (choice?: string | number | boolean) => {
  updateValue({ booleanValue: choice === 'none' ? null : choice === 'yes' })
}

const onDecimalValueUpdated = (value: string) => {
  updateValue({ decimalValue: value.trim() })
}

const onIntegerValueUpdated = (value?: number | null) => {
  updateValue({ integerValue: value ?? null })
}

const onStringValueUpdated = (value?: string | null) => {
  updateValue({ stringValue: value ?? '' })
}

const onSampleClicked = () => {
  emit('update:modelValue', suggestDomainFixturePropertyValue(props.modelValue, props.property))
}
</script>

<style>
.DomainFixtureField {
  border-bottom: 1px solid var(--el-border-color-lighter);
  column-gap: 2rem;
  display: grid;
  grid-template-columns: minmax(10rem, 16rem) minmax(0, 1fr);
  padding: 1rem 0;
}

.DomainFixtureField-heading {
  min-width: 0;
  padding-top: 0.3125rem;
}

.DomainFixtureField-name {
  display: block;
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.DomainFixtureField-meta {
  color: var(--el-text-color-secondary);
  display: block;
  font-size: 0.8125rem;
  line-height: 1.4;
  margin-top: 0.125rem;
}

.DomainFixtureField-body {
  min-width: 0;
}

.DomainFixtureField-control {
  align-items: start;
  display: flex;
  gap: 0.5rem;
}

.DomainFixtureField-control > .el-input,
.DomainFixtureField-control > .el-textarea,
.DomainFixtureField-control > .el-select,
.DomainFixtureField-control > .el-input-number,
.DomainFixtureField-control > .el-date-editor {
  flex: 1;
  min-width: 0;
}

.DomainFixtureField-control > .el-radio-group {
  flex: 1;
}

.DomainFixtureField-control > .el-input,
.DomainFixtureField-control > .el-input-number,
.DomainFixtureField-control > .el-date-editor {
  width: auto;
}

.DomainFixtureField-control .el-input-number .el-input__wrapper {
  padding-left: 11px;
  padding-right: 11px;
}

.DomainFixtureField-control .el-input-number .el-input__inner {
  text-align: left;
}

.DomainFixtureField-sample {
  flex: none;
  margin: 0;
  padding: 0.5rem;
}

.DomainFixtureField-static {
  line-height: 2rem;
  white-space: pre-line;
}

.DomainFixtureField-static--empty {
  color: var(--el-text-color-secondary);
}

@media (max-width: 767px) {
  .DomainFixtureField {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 0.5rem;
  }

  .DomainFixtureField-heading {
    padding-top: 0;
  }
}
</style>
