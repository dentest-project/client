<template>
  <el-space class="ActionsBar" wrap :size="8">
    <slot />
  </el-space>
</template>

<style>
.ActionsBar.el-space {
  margin: 0.25rem 0 1.5rem;
}

.ActionsBar .el-button + .el-button {
  margin-left: 0;
}
</style>
