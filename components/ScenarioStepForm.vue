<template>
  <div class="ScenarioStepForm">
    <DragHandle
      tag="div"
      class="ScenarioStepForm-dragHandle"
      title="Drag to reorder"
      aria-label="Drag to reorder this step"
    >
      <el-icon class="ScenarioStepForm-dragHandleIcon"><Rank /></el-icon>
    </DragHandle>
    <div class="ScenarioStepForm-inner">
      <div class="ScenarioStepForm-parts">
        <el-select
          :model-value="scenarioStep.adverb"
          class="ScenarioStepForm-adverbSelect"
          aria-label="Step keyword"
          @update:model-value="onAdverbUpdate"
        >
          <el-option v-for="adverb in availableAdverbs" :key="adverb.value" :label="adverb.label" :value="adverb.value" />
        </el-select>
        <span v-for="part in parts" :key="part.id" :class="['ScenarioStepForm-part', 'ScenarioStepForm-part--' + part.type]">
          <span v-if="part.type === StepPartType.Sentence">{{ part.content }}</span>
          <InlineStepParamForm
            v-else
            :model-value="part.param as InlineStepParam"
            @update:model-value="(v) => onInlineParamUpdated(part.paramIndex, v)"
          />
        </span>
      </div>
      <el-input
        v-if="multilineParam"
        class="ScenarioStepForm-multilineParam"
        type="textarea"
        aria-label="Paragraph of the step"
        placeholder="Text or JSON given to the step"
        :autosize="{ minRows: 3 }"
        :model-value="multilineParam.content as string"
        @update:model-value="onMultilineParamUpdate"
      />
      <div v-else-if="tableParam" class="ScenarioStepForm-table">
        <TableForm
          :model-value="tableFormValue"
          :creatable-columns="!scenarioStep.step?.extraParamTemplate"
          :deletable-columns="true"
          :headers="headers"
          :headerable="!scenarioStep.step?.extraParamTemplate"
          :cell-strategies="cellStrategies"
          @update:model-value="onTableParamUpdate"
        />
      </div>
      <el-button
        v-if="tableParamWithTemplateAndMissingColumns"
        class="ScenarioStepForm-missingColumns"
        size="small"
        @click="addMissingColumnsFromStepDataTemplate"
      >
        Add the columns missing from the step template
      </el-button>
    </div>
    <IconAction class="ScenarioStepForm-delete" label="Remove this step" :icon="Close" danger @click="emit('delete')" />
  </div>
</template>

<script setup lang="ts">
import { Close, Rank } from '@element-plus/icons-vue'
import { fake } from '~/helpers/fake'
import { useFeatureEditor } from '~/helpers/featureEditor'
import { useFeatureFixtures } from '~/helpers/featureFixtures'
import {
  ContentStrategy,
  Delay,
  type FixtureCell,
  type InlineStepParam,
  isInlineStepParam,
  type MultilineStepParam,
  type ScenarioStep,
  StepAdverb,
  StepParamType,
  StepPartType,
  type TableParamOptions,
  type TableStepParam,
  type TableStepParamTemplate
} from '~/types'

const props = defineProps<{
  scenarioStep: ScenarioStep
}>()

const emit = defineEmits(['delete'])

const { $ketal } = useNuxtApp()
const editor = useFeatureEditor()
const featureFixtures = useFeatureFixtures()
const scenarioStepId = () => props.scenarioStep.id

const onAdverbUpdate = (adverb: StepAdverb) => {
  editor.apply((featureId) => $ketal.changeStepAdverb({ featureId, scenarioStepId: scenarioStepId(), adverb }))
}

const onInlineParamUpdated = (paramIndex: number, newValue: InlineStepParam) => {
  const param = props.scenarioStep.params[paramIndex] as InlineStepParam

  const fixtureId = newValue.fixtureId ?? null

  param.content = newValue.content
  param.fixtureId = fixtureId
  editor.applyLater(`inline-${scenarioStepId()}-${param.stepPart.id}`, async (featureId) => {
    if (fixtureId) {
      await featureFixtures?.use(featureId, [fixtureId])
    }

    return $ketal.fillInlineParameter({
      featureId,
      scenarioStepId: scenarioStepId(),
      stepPartId: param.stepPart.id,
      ...(fixtureId ? { fixtureId } : { content: newValue.content }),
    })
  }, fixtureId ? 0 : undefined)
}

const onMultilineParamUpdate = (newValue: string) => {
  const param = props.scenarioStep.params.find((param) => !isInlineStepParam(param)) as MultilineStepParam

  param.content = newValue
  editor.applyLater(`multiline-${scenarioStepId()}`, (featureId) => $ketal.writeMultilineParameter({
    featureId,
    scenarioStepId: scenarioStepId(),
    content: newValue,
  }))
}

const fillTable = (table: TableStepParam, delay: Delay) => {
  const fixtureCells = table.fixtureCells ?? []
  const change = async (featureId: string) => {
    await featureFixtures?.use(featureId, fixtureCells.map((cell) => cell.fixtureId))

    return $ketal.fillTableParameter({
      featureId,
      scenarioStepId: scenarioStepId(),
      content: table.content,
      headerRow: table.headerRow,
      headerColumn: table.headerColumn,
      fixtureCells,
    })
  }

  if (delay === Delay.Delayed) {
    editor.applyLater(`table-${scenarioStepId()}`, change)
  } else {
    editor.applyLater(`table-${scenarioStepId()}`, change, 0)
  }
}

const onTableParamUpdate = (newValue: TableParamOptions & { content: string[][], fixtureCells?: FixtureCell[] }, delay: Delay, newHeaders?: string[]) => {
  const params = [...props.scenarioStep.params]
  const updatedParamIndex = props.scenarioStep.params.findIndex((param) => !isInlineStepParam(param))

  if (props.scenarioStep.step?.extraParamTemplate) {
    const firstRow: string[] = newValue.content.length > 0
      ? (newHeaders ? newHeaders : headers.value)
      : props.scenarioStep.step?.extraParamTemplate.map((item) => item.header)

    params[updatedParamIndex] = {
      ...params[updatedParamIndex] as TableStepParam,
      content: [
        firstRow,
        ...newValue.content
      ],
      fixtureCells: (newValue.fixtureCells ?? []).map((cell) => ({ ...cell, row: cell.row + 1 }))
    }
  } else {
    params[updatedParamIndex] = {
      ...params[updatedParamIndex],
      ...newValue
    }
  }

  props.scenarioStep.params.splice(updatedParamIndex, 1, params[updatedParamIndex])
  fillTable(params[updatedParamIndex] as TableStepParam, delay)
}

const addMissingColumnsFromStepDataTemplate = () => {
  const params = [...props.scenarioStep.params]
  const updatedParamIndex = props.scenarioStep.params.findIndex((param) => !isInlineStepParam(param))
  const template = props.scenarioStep.step?.extraParamTemplate as TableStepParamTemplate
  const presentColumns = (props.scenarioStep.params[updatedParamIndex] as TableStepParam).content[0]

  const missingColumnIds = template
    .map((column, columnId) => ({ column, columnId }))
    .filter(({ column }) => !presentColumns.includes(column.header))
    .map(({ columnId }) => columnId)

  params[updatedParamIndex] = {
    ...params[updatedParamIndex] as TableStepParam,
    fixtureCells: ((params[updatedParamIndex] as TableStepParam).fixtureCells ?? []).map((cell) => ({
      ...cell,
      column: missingColumnIds.reduce((column, columnId) => columnId <= column ? column + 1 : column, cell.column)
    })),
    content: params[updatedParamIndex].content.map((row, i) => {
      const newRow = [...row]

      for (const columnId in template) {
        const column = template[columnId]
        if (presentColumns.includes(column.header)) {
          continue
        }

        let newValue

        if (i === 0) {
          newValue = column.header
        } else if (column.strategy === ContentStrategy.Choices) {
          newValue = column.choices[0] ?? ''
        } else if (column.strategy === ContentStrategy.RowIndex) {
          newValue = i.toString()
        } else if (column.strategy === ContentStrategy.FakeData && column.fakeDataType) {
          newValue = fake(column.fakeDataType)
        } else {
          newValue = ''
        }

        newRow.splice(columnId, 0, newValue)
      }

      return newRow
    })
  }

  props.scenarioStep.params.splice(updatedParamIndex, 1, params[updatedParamIndex])
  fillTable(params[updatedParamIndex] as TableStepParam, Delay.Instantly)
}

const availableAdverbs = computed(() => [
  props.scenarioStep.step?.type as StepAdverb,
  StepAdverb.And,
  StepAdverb.But
].map((adverb) => ({
  label: adverb.charAt(0).toUpperCase() + adverb.slice(1),
  value: adverb
})))

const parts = computed(() => props.scenarioStep.step?.parts.map((part) => ({
  ...part,
  paramIndex: (part.type === StepPartType.Param && props.scenarioStep.params.findIndex((param) => isInlineStepParam(param) && (param as InlineStepParam).stepPart.id === part.id)),
  param: (part.type === StepPartType.Param && props.scenarioStep.params.find((param) => isInlineStepParam(param) && (param as InlineStepParam).stepPart.id === part.id))
})))

const multilineParam = computed(() => props.scenarioStep.step?.extraParamType === StepParamType.Multiline && props.scenarioStep.params.find((param) => !isInlineStepParam(param)))

const tableParam = computed(() => props.scenarioStep.step?.extraParamType === StepParamType.Table && props.scenarioStep.params.find((param) => !isInlineStepParam(param)) as TableStepParam)

const tableParamWithTemplateAndMissingColumns = computed(() => {
  if (!tableParam.value || !props.scenarioStep.step?.extraParamTemplate) {
    return false
  }

  const headerRow = tableParam.value.content[0]

  if (!headerRow) {
    return false
  }

  const template = props.scenarioStep.step?.extraParamTemplate as TableStepParamTemplate
  const missingColumns = template.map((tpl, i) => ({
    ...tpl,
    order: i
  })).filter((col) => !headerRow.includes(col.header))

  return missingColumns.length > 0 ? missingColumns : false
})

const cellStrategies = computed(() => props.scenarioStep.step?.extraParamTemplate?.map((col) => ({
  header: col.header,
  choices: col.choices,
  fakeDataType: col.fakeDataType,
  fixtureElement: col.fixtureElement,
  strategy: col.strategy
})))

const tableFormValue = computed(() => {
  if (!tableParam.value || !props.scenarioStep.step?.extraParamTemplate) {
    return tableParam.value
  }

  return {
    ...tableParam.value,
    content: tableParam.value.content.slice(1),
    fixtureCells: (tableParam.value.fixtureCells ?? [])
      .filter((cell) => cell.row > 0)
      .map((cell) => ({ ...cell, row: cell.row - 1 }))
  }
})

const headers = computed(() => props.scenarioStep.step?.extraParamTemplate ? (props.scenarioStep.params.find((param) => !isInlineStepParam(param)) as TableStepParam).content[0] : undefined)
</script>

<style>
.ScenarioStepForm {
  align-items: flex-start;
  border-radius: var(--el-border-radius-base);
  display: flex;
  gap: 0.25rem;
  padding: 0.25rem 0.25rem 0.25rem 0;
  width: 100%;
}

.ScenarioStepForm:hover,
.ScenarioStepForm:focus-within {
  background-color: var(--el-fill-color-lighter);
}

.ScenarioStepForm-dragHandle {
  align-items: center;
  border-radius: var(--el-border-radius-base);
  color: var(--el-text-color-secondary);
  cursor: grab;
  display: flex;
  flex-shrink: 0;
  height: 2rem;
  justify-content: center;
  touch-action: none;
  user-select: none;
  width: 1.75rem;
}

.ScenarioStepForm:hover .ScenarioStepForm-dragHandle,
.ScenarioStepForm-dragHandle:hover {
  color: var(--el-text-color-primary);
}

.ScenarioStepForm-dragHandle:active {
  cursor: grabbing;
}

.ScenarioStepForm-dragHandleIcon {
  pointer-events: none;
}

.ScenarioStepForm-inner {
  flex: 1;
  min-width: 0;
}

.ScenarioStepForm-parts {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.5rem;
  line-height: 1.5;
  min-height: 2rem;
}

.ScenarioStepForm-adverbSelect {
  flex-shrink: 0;
  width: 6rem;
}

.ScenarioStepForm-adverbSelect .el-select__wrapper,
.ScenarioStepForm-part--param .el-select__wrapper,
.ScenarioStepForm-part--param .el-input {
  font-size: 1rem;
}

.ScenarioStepForm-adverbSelect .el-select__selected-item {
  font-weight: 700;
}

.ScenarioStepForm-part--param {
  min-width: 9rem;
}

.ScenarioStepForm-part--param .el-input,
.ScenarioStepForm-part--param .el-select {
  width: 100%;
}

.ScenarioStepForm-part--param .el-input__inner,
.ScenarioStepForm-part--param .el-select__selected-item {
  color: var(--el-color-primary);
  font-weight: 600;
}

.ScenarioStepForm-multilineParam {
  margin-top: 0.375rem;
}

.ScenarioStepForm-multilineParam textarea {
  background-color: var(--el-fill-color-light);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.8125rem;
}

.ScenarioStepForm-table {
  margin-top: 0.375rem;
  overflow-x: auto;
}

.ScenarioStepForm-missingColumns {
  margin-top: 0.5rem;
}

.ScenarioStepForm-delete {
  flex-shrink: 0;
}
</style>
