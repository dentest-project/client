<template>
  <div class="ScenarioStepForm">
    <DragHandle
      tag="div"
      class="ScenarioStepForm-dragHandle"
      title="Drag to reorder step"
      aria-label="Drag to reorder step"
    >
      <el-icon class="ScenarioStepForm-dragHandleIcon"><Sort /></el-icon>
    </DragHandle>
    <div class="ScenarioStepForm-inner">
      <div class="ScenarioStepForm-parts">
        <el-select
          :model-value="scenarioStep.adverb"
          size="small"
          class="ScenarioStepForm-adverbSelect"
          @update:model-value="onAdverbUpdate"
        >
          <el-option v-for="adverb in availableAdverbs" :label="adverb.label" :value="adverb.value" />
        </el-select>
        <span v-for="(part, i) in parts" :class="['ScenarioStepForm-part', 'ScenarioStepForm-part--' + part.type]">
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
        :autosize="{ minRows: 3 }"
        :model-value="multilineParam.content as string"
        @update:model-value="onMultilineParamUpdate"
      />
      <TableForm
        v-else-if="tableParam"
        :model-value="tableFormValue"
        :creatable-columns="!scenarioStep.step?.extraParamTemplate"
        :deletable-columns="true"
        :headers="headers"
        :headerable="!scenarioStep.step?.extraParamTemplate"
        :cell-strategies="cellStrategies"
        @update:model-value="onTableParamUpdate"
      />
      <el-button
        v-if="tableParamWithTemplateAndMissingColumns"
        size="small"
        @click="addMissingColumnsFromStepDataTemplate"
      >
        Add missing columns from step data template
      </el-button>
    </div>
    <div class="ScenarioStepForm-delete">
      <el-button size="small" type="danger" @click="emit('delete')">
        <el-icon><Delete /></el-icon>
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Delete, Sort } from '@element-plus/icons-vue'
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
  margin: 0.5rem;
  display: flex;
  align-items: center;
  width: 100%;
  padding: 1rem 0;
}

.ScenarioStepForm:hover {
  background-color: var(--el-fill-color-lighter);
}

.ScenarioStepForm-dragHandle {
  align-self: stretch;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  min-width: 3rem;
  min-height: 3rem;
  border-radius: var(--el-border-radius-base);
  cursor: grab;
  color: var(--el-text-color-secondary);
  touch-action: none;
  user-select: none;
}

.ScenarioStepForm-dragHandle:hover {
  background-color: var(--el-fill-color);
  color: var(--el-text-color-primary);
}

.ScenarioStepForm-dragHandle:active {
  cursor: grabbing;
}

.ScenarioStepForm-dragHandleIcon {
  pointer-events: none;
}

.ScenarioStepForm-inner {
  flex-grow: 1;
  width: 100%;
  overflow-x: auto;
  padding-left: 0.4rem;
}

.ScenarioStepForm-adverbSelect {
  font-weight: bold;
}

.ScenarioStepForm-part--param {
  color: var(--el-color-primary);
  font-weight: bold;
  min-width: 9rem;
  margin: 0 0.5rem;
}

.ScenarioStepForm-adverbSelect, .ScenarioStepForm-part {
  display: inline-block;
  margin-right: 0.3rem;
}

.ScenarioStepForm-adverbSelect {
  width: 5rem;
}

.ScenarioStepForm-adverbSelect .el-input__inner {
  width: 35px;
}

.ScenarioStepForm-multilineParam textarea {
  background-color: var(--el-fill-color);
}

.ScenarioStepForm-delete {
  padding-left: 1rem;
  flex-grow: 0;
  flex-shrink: 0;
}
</style>
