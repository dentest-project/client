<template>
  <table class="TableForm">
    <thead v-if="headers">
      <tr>
        <th v-for="(header, i) in headers" :key="i">{{ header }}</th>
        <th />
      </tr>
    </thead>
    <tbody>
      <tr v-if="nbRows > 0">
        <td v-for="(_, i) in modelValue.content[0]" :key="i" class="TableForm-settingsRow">
          <div class="TableForm-actions">
            <IconAction v-if="creatableColumns && i === 0" label="Insert a column before" :icon="Plus" @click="onInsertColumnBefore(i)" />
            <IconAction
              v-if="headerable && i === 0"
              :label="modelValue.headerColumn ? 'Stop using this column as a header' : 'Use this column as a header'"
              :icon="CollectionTag"
              @click="onToggleHeaderColumn"
            />
            <IconAction v-if="nbColumns > 1 && deletableColumns" label="Delete the column" :icon="Delete" danger @click="onDeleteColumn(i)" />
            <IconAction v-if="creatableColumns" label="Insert a column after" :icon="Plus" @click="onInsertColumnAfter(i)" />
          </div>
        </td>
        <td />
      </tr>
      <tr v-for="(row, i) in modelValue.content" :key="i" :class="[ headerable && modelValue.headerRow && i === 0 && 'TableForm-header' ]">
        <td v-for="(cell, j) in row" :key="j" class="cell" :class="[ headerable && modelValue.headerColumn && j === 0 && 'TableForm-header' ]">
          <el-select v-if="getColumnStrategy(j)?.strategy === ContentStrategy.Choices" size="small" :model-value="cell" @update:model-value="(newValue) => onCellUpdated(i, j, newValue, Delay.Instantly)">
            <el-option v-for="choice in getSortedChoices(j)" :key="choice" :value="choice" :label="choice" />
          </el-select>
          <FixtureElementInput
            v-else-if="getColumnStrategy(j)?.strategy === ContentStrategy.FixtureElement"
            :content="cell"
            :fixture-id="fixtureIdAt(i, j)"
            :element="getColumnStrategy(j)?.fixtureElement"
            @typed="(newValue) => onCellUpdated(i, j, newValue, Delay.Delayed)"
            @picked="(choice) => onFixturePicked(i, j, choice)"
          />
          <el-input v-else :model-value="cell" size="small" @update:model-value="(newValue) => onCellUpdated(i, j, newValue, Delay.Delayed)" />
        </td>
        <td class="TableForm-settingsColumn">
          <div class="TableForm-actions">
            <IconAction v-if="i === 0" label="Insert a row above" :icon="Top" @click="onInsertRowBefore(i)" />
            <IconAction label="Insert a row below" :icon="Plus" @click="onInsertRowAfter(i)" />
            <IconAction v-if="nbRows > 1" label="Delete the row" :icon="Delete" danger @click="onDeleteRow(i)" />
            <IconAction
              v-if="headerable && i === 0"
              :label="modelValue.headerRow ? 'Stop using this row as a header' : 'Use this row as a header'"
              :icon="CollectionTag"
              @click="onToggleHeaderRow"
            />
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { CollectionTag, Delete, Plus, Top } from '@element-plus/icons-vue'
import { clone } from 'remeda'
import { fake } from '~/helpers/fake'
import type { FixtureChoice } from '~/helpers/featureFixtures'
import { ContentStrategy, Delay, FakeDataType, type FixtureCell, type FixtureElement } from '~/types'

type CellStrategy = {
  header: string
  strategy: ContentStrategy
  choices?: string[]
  fakeDataType?: FakeDataType
  fixtureElement?: FixtureElement | null
}

const props = defineProps<{
  deletableColumns: boolean
  creatableColumns: boolean
  headerable: boolean
  headers?: string[]
  cellStrategies?: CellStrategy[]
  modelValue: {
    headerColumn: boolean
    headerRow: boolean
    content: string[][]
    fixtureCells?: FixtureCell[]
  }
}>()

const emit = defineEmits(['update:modelValue'])

const sortChoices = (choices?: string[]) => {
  if (!choices) {
    return []
  }

  return [...choices].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
}

const getSortedChoices = (columnId: number) => {
  return sortChoices(getColumnStrategy(columnId)?.choices)
}

const fixtureCells = computed(() => props.modelValue.fixtureCells ?? [])

const fixtureIdAt = (y: number, x: number) =>
  fixtureCells.value.find((cell) => cell.row === y && cell.column === x)?.fixtureId ?? null

const fixtureCellsExcept = (y: number, x: number) =>
  fixtureCells.value.filter((cell) => cell.row !== y || cell.column !== x)

const fixtureCellsMoved = (move: (cell: FixtureCell) => FixtureCell | null) =>
  fixtureCells.value.map(move).filter((cell): cell is FixtureCell => cell !== null)

const rowsMovedFrom = (rowId: number, by: number) => fixtureCellsMoved((cell) => {
  if (by < 0 && cell.row === rowId) {
    return null
  }

  return cell.row >= rowId ? { ...cell, row: cell.row + by } : cell
})

const columnsMovedFrom = (columnId: number, by: number) => fixtureCellsMoved((cell) => {
  if (by < 0 && cell.column === columnId) {
    return null
  }

  return cell.column >= columnId ? { ...cell, column: cell.column + by } : cell
})

const onCellUpdated = (y: number, x: number, newContent: string, delay: Delay) => {
  const content = [...props.modelValue.content]

  content[y][x] = newContent

  emit('update:modelValue', { ...props.modelValue, content, fixtureCells: fixtureCellsExcept(y, x) }, delay)
}

const onFixturePicked = (y: number, x: number, choice: FixtureChoice) => {
  const content = [...props.modelValue.content]

  content[y][x] = choice.value

  emit(
    'update:modelValue',
    {
      ...props.modelValue,
      content,
      fixtureCells: [...fixtureCellsExcept(y, x), { row: y, column: x, fixtureId: choice.id }]
    },
    Delay.Instantly
  )
}

const onDeleteColumn = (columnId: number) => {
  const content = clone([...props.modelValue.content])
  let headers

  content.forEach((r) => r.splice(columnId, 1))

  if (props.headers) {
    headers = clone([...props.headers])

    headers.splice(columnId, 1)
  }

  emit('update:modelValue', { ...props.modelValue, content, fixtureCells: columnsMovedFrom(columnId, -1) }, Delay.Delayed, headers)
}


const onDeleteRow = (rowId: number) => {
  const content = [...props.modelValue.content]

  content.splice(rowId, 1)

  emit('update:modelValue', { ...props.modelValue, content, fixtureCells: rowsMovedFrom(rowId, -1) }, Delay.Delayed)
}


const onInsertColumnAfter = (columnId: number) => {
  const content = [...props.modelValue.content]

  content.forEach((r) => r.splice(columnId + 1, 0, ''))

  emit('update:modelValue', { ...props.modelValue, content, fixtureCells: columnsMovedFrom(columnId + 1, 1) }, Delay.Delayed)
}

const onInsertColumnBefore = (columnId: number) => {
  const content = [...props.modelValue.content]

  content.forEach((r) => r.splice(columnId, 0, ''))

  emit('update:modelValue', { ...props.modelValue, content, fixtureCells: columnsMovedFrom(columnId, 1) }, Delay.Delayed)
}

const getColumnStrategy = (columnId: number) => {
  if (!props.cellStrategies) {
    return
  }

  const headerName = props.headers[columnId] ?? ''

  return props.cellStrategies.find((strategy) => strategy.header === headerName)
}

const getNewRowContents = (newIndex: number) => {
  const newRow = new Array(nbColumns.value).fill('')

  if (!props.cellStrategies) {
    return newRow
  }

  for (const i in newRow) {
    const strategy = getColumnStrategy(i)

    if (!strategy) {
      continue
    }

    if (strategy.strategy === ContentStrategy.Choices && strategy.choices.length > 0) {
      const sortedChoices = sortChoices(strategy.choices)
      newRow[i] = sortedChoices[0] ?? ''
    } else if (strategy.strategy === ContentStrategy.RowIndex) {
      newRow[i] = (newIndex + 1).toString()
    } else if (strategy.strategy === ContentStrategy.FakeData && strategy.fakeDataType) {
      newRow[i] = fake(strategy.fakeDataType)
    }
  }

  return newRow
}

const reorderRowIndexColumns = (baseContent: string[][]) => {
  if (!props.cellStrategies || !props.cellStrategies.some((s) => s.strategy === ContentStrategy.RowIndex)) {
    return baseContent
  }

  const content = [...baseContent]
  for (const strategyId in props.cellStrategies) {
    if (props.cellStrategies[strategyId].strategy !== ContentStrategy.RowIndex) {
      continue
    }

    const strategyHeaderName = props.cellStrategies[strategyId].header
    const columnId = props.headers.findIndex((h) => h === strategyHeaderName)

    if (columnId === -1) {
      continue
    }

    for (const i in content) {
      content[i][columnId] = (Number(i) + 1).toString()
    }
  }

  return content
}

const onInsertRowAfter = (rowId: number) => {
  const content = [...props.modelValue.content]

  content.splice(rowId + 1, 0, getNewRowContents(rowId + 1))

  emit(
    'update:modelValue',
    {
      ...props.modelValue,
      content: reorderRowIndexColumns(content),
      fixtureCells: rowsMovedFrom(rowId + 1, 1)
    },
    Delay.Delayed
  )
}

const onInsertRowBefore = (rowId: number) => {
  const content = [...props.modelValue.content]

  content.splice(rowId, 0, getNewRowContents(rowId))

  emit(
    'update:modelValue',
    {
      ...props.modelValue,
      content: reorderRowIndexColumns(content),
      fixtureCells: rowsMovedFrom(rowId, 1)
    },
    Delay.Delayed
  )
}

const onToggleHeaderRow = () => {
  emit('update:modelValue', { ...props.modelValue, headerRow: !props.modelValue.headerRow }, Delay.Delayed)
}

const onToggleHeaderColumn = () => {
  emit('update:modelValue', { ...props.modelValue, headerColumn: !props.modelValue.headerColumn }, Delay.Delayed)
}

const nbRows = computed(() => props.modelValue.content.length)

const nbColumns = computed(() => props.modelValue.content[0].length)
</script>

<style>
.TableForm {
  border-collapse: separate;
  border-spacing: 0.125rem;
  text-align: left;
}

.TableForm th {
  background-color: var(--el-fill-color-light);
  border-radius: var(--el-border-radius-small);
  color: var(--el-text-color-regular);
  font-size: 0.8125rem;
  font-weight: 600;
  padding: 0.3rem 0.5rem;
}

.TableForm th:empty {
  background: none;
}

.TableForm .TableForm-header .el-input__wrapper {
  background-color: var(--el-fill-color-light);
}

.TableForm .TableForm-header input {
  font-weight: 700;
}

.TableForm-actions {
  align-items: center;
  display: flex;
  justify-content: center;
}

.TableForm-settingsColumn .TableForm-actions {
  justify-content: flex-start;
}

.TableForm .IconAction.el-button {
  font-size: 0.875rem;
  height: 1.5rem;
  width: 1.5rem;
}

.TableForm .cell {
  min-width: 9rem;
}

.TableForm .cell .el-input,
.TableForm .cell .el-select {
  width: 100%;
}

.TableForm .cell .el-input,
.TableForm .cell .el-select__wrapper {
  font-size: 0.8125rem;
}
</style>
