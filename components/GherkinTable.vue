<template>
  <div class="GherkinTable" tabindex="0" role="region" :aria-label="label">
    <table>
      <thead v-if="headers">
        <tr>
          <th v-for="(header, i) in headers" :key="i" scope="col">{{ header }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, y) in rows" :key="y">
          <component
            :is="headerColumn && x === 0 ? 'th' : 'td'"
            v-for="(cell, x) in row"
            :key="x"
            :scope="headerColumn && x === 0 ? 'row' : undefined"
          >
            <slot name="cell" :cell="cell" :row="y" :column="x">{{ cell }}</slot>
          </component>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  label: string
  headers?: string[]
  rows: string[][]
  headerColumn?: boolean
}>(), {
  headers: undefined,
  headerColumn: false,
})
</script>

<style>
.GherkinTable {
  background-color: var(--el-bg-color);
  border: 1px solid var(--el-border-color-light);
  border-radius: var(--el-border-radius-base);
  max-width: 100%;
  overflow-x: auto;
  width: fit-content;
}

.GherkinTable:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 1px;
}

.GherkinTable table {
  border-collapse: collapse;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}

.GherkinTable th,
.GherkinTable td {
  padding: 0.4rem 0.875rem;
  text-align: left;
  white-space: nowrap;
}

.GherkinTable th {
  background-color: var(--el-fill-color-lighter);
  color: var(--el-text-color-secondary);
  font-size: 0.8125rem;
  font-weight: 600;
}

.GherkinTable thead th {
  border-bottom: 1px solid var(--el-border-color-light);
}

.GherkinTable tbody tr + tr > * {
  border-top: 1px solid var(--el-border-color-lighter);
}

.GherkinTable tbody th + td {
  border-left: 1px solid var(--el-border-color-lighter);
}
</style>
