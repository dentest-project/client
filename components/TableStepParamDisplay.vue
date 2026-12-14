<template>
  <table class="TableStepParamDisplay">
    <thead v-if="param.headerRow && param.content.length > 0">
    <tr>
      <th v-for="head in param.content[0]">
        {{ head }}
      </th>
    </tr>
    </thead>
    <tbody>
    <tr v-for="(row, rowIndex) in (param.headerRow ? param.content.slice(1) : param.content)" :key="rowIndex">
      <th v-if="param.headerColumn">
        {{ row[0] }}
      </th>
      <td v-for="(cell, columnIndex) in (param.headerColumn ? row.slice(1) : row)" :key="columnIndex">
        <FixtureValueDisplay
          v-if="fixtureNameAt(rowIndex, columnIndex)"
          :name="fixtureNameAt(rowIndex, columnIndex)!"
          :value="cell"
        />
        <template v-else>{{ cell }}</template>
      </td>
    </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { useFeatureFixtures } from '~/helpers/featureFixtures'
import type { TableStepParam } from '~/types'

const props = defineProps<{
  param: TableStepParam
}>()

const featureFixtures = useFeatureFixtures()

const fixtureNameAt = (bodyRow: number, bodyColumn: number): string | null => {
  const row = bodyRow + (props.param.headerRow ? 1 : 0)
  const column = bodyColumn + (props.param.headerColumn ? 1 : 0)
  const linked = (props.param.fixtureCells ?? []).find((cell) => cell.row === row && cell.column === column)

  return linked ? featureFixtures?.nameOf(linked.fixtureId) ?? 'Fixture' : null
}
</script>

<style scoped>
.TableStepParamDisplay {
  display: block;
  overflow-x: auto;
}

.TableStepParamDisplay td, .TableStepParamDisplay th {
  padding: 0.5rem;
  font-size: 0.8rem;
  margin: 0;
  min-width: 3rem;
  border-radius: 0.2rem;
}

.TableStepParamDisplay td {
  background-color: var(--el-fill-color);
}

.TableStepParamDisplay th {
  font-weight: bold;
  background-color: var(--el-fill-color-darker);
}
</style>
