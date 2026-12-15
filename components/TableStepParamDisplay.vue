<template>
  <GherkinTable
    label="Step data table"
    :headers="param.headerRow && param.content.length > 0 ? param.content[0] : undefined"
    :rows="param.headerRow ? param.content.slice(1) : param.content"
    :header-column="param.headerColumn"
  >
    <template #cell="{ cell, row, column }">
      <FixtureValueDisplay
        v-if="fixtureNameAt(row, column)"
        :name="fixtureNameAt(row, column)!"
        :value="cell"
      />
      <template v-else>{{ cell }}</template>
    </template>
  </GherkinTable>
</template>

<script setup lang="ts">
import { useFeatureFixtures } from '~/helpers/featureFixtures'
import type { TableStepParam } from '~/types'

const props = defineProps<{
  param: TableStepParam
}>()

const featureFixtures = useFeatureFixtures()

const fixtureNameAt = (bodyRow: number, column: number): string | null => {
  const row = bodyRow + (props.param.headerRow ? 1 : 0)
  const linked = (props.param.fixtureCells ?? []).find((cell) => cell.row === row && cell.column === column)

  return linked ? featureFixtures?.nameOf(linked.fixtureId) ?? 'Fixture' : null
}
</script>
