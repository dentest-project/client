<template>
  <el-result icon="error">
    <template #title>
      <h1>An error occurred</h1>
    </template>
    <template #extra>
      <el-button tag="a" type="primary" :href="$routes.home()">Go back to home page</el-button>
    </template>
  </el-result>
</template>

<script lang="ts">
import Menu from '~/components/Menu.vue';

export default {
  components: {
    Menu
  }
}
</script>
