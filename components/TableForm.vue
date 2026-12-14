<template>
  <table class="TableForm">
    <thead v-if="headers">
      <tr>
        <th v-for="header in headers">{{ header }}</th>
        <th />
      </tr>
    </thead>
    <tbody>
      <tr v-if="nbRows > 0">
        <td v-for="(_, i) in modelValue.content[0]" class="TableForm-settingsRow">
          <span v-if="headerable && i === 0">
            <el-icon title="Make/unmake header" size="small" @click="onToggleHeaderColumn"><CollectionTag /></el-icon>
          </span>
          <el-icon v-if="creatableColumns" title="Insert a column before" size="small" @click="() => onInsertColumnBefore(i as number)"><ArrowLeft /></el-icon>
          <el-icon title="Delete the column" v-if="nbColumns > 1 && deletableColumns" size="small" @click.prevent.stop="() => onDeleteColumn(i as number)"><Delete /></el-icon>
          <el-icon v-if="creatableColumns" title="Insert a column after" size="small" @click="() => onInsertColumnAfter(i as number)"><ArrowRight /></el-icon>
        </td>
        <td />
      </tr>
      <tr v-for="(row, i) in modelValue.content" :class="[ headerable && modelValue.headerRow && i === 0 && 'TableForm-header' ]">
        <td v-for="(cell, j) in row" class="cell" :class="[ headerable && modelValue.headerColumn && j === 0 && 'TableForm-header' ]">
          <el-select v-if="getColumnStrategy(j)?.strategy === ContentStrategy.Choices" size="small" :model-value="cell" @update:model-value="(newValue) => onCellUpdated(i, j, newValue, Delay.Instantly)">
            <el-option v-for="choice in getSortedChoices(j)" :value="choice" :label="choice" />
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
          <div class="TableForm-settingsColumn-addRow">
            <el-icon title="Insert a row before" size="small" @click="() => onInsertRowBefore(i as number)"><ArrowUp /></el-icon>
            <el-icon title="Insert a row after" size="small" @click="() => onInsertRowAfter(i as number)"><ArrowDown /></el-icon>
          </div>
          <el-icon title="Delete the row" v-if="nbRows > 1" size="small" @click="() => onDeleteRow(i as number)"><Delete /></el-icon>
          <span v-if="headerable && i === 0">
            <el-icon title="Make/unmake header" size="small" @click="onToggleHeaderRow"><CollectionTag /></el-icon>
          </span>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CollectionTag, Delete } from '@element-plus/icons-vue'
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
  text-align: center;
}

.TableForm-settingsColumn {
  padding: 0.5rem;
}

.TableForm-settingsColumn {
  text-align: left;
  display: flex;
  align-items: center;
}

.TableForm-settingsColumn-addRow {
  display: flex;
  flex-direction: column;
  margin-right: 0.2rem;
}

.TableForm th,
.TableForm .TableForm-header,
.TableForm .TableForm-header td,
.TableForm .TableForm-header .el-input__wrapper,
.TableForm .TableForm-header input {
  background-color: var(--el-fill-color-darker);
  font-weight: bold;
}

.TableForm .el-icon:hover {
  cursor: pointer;
}

.TableForm .el-icon {
  fill: var(--el-color-secondary)
}

.TableForm td, .TableForm td .el-input__wrapper, .TableForm td input {
  background-color: var(--el-fill-color);
}

.TableForm .cell {
  min-width: 9rem;
}

.TableForm th {
  padding: 1rem;
  font-size: 12px;
}
</style>
