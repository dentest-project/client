<template>
  <el-main class="Page">
    <el-result icon="warning" sub-title="This page does not exist.">
      <template #title>
        <h1>Not found</h1>
      </template>
      <template #extra>
        <el-button tag="a" type="primary" :href="$routes.home()">Go to home page</el-button>
      </template>
    </el-result>
  </el-main>
</template>

<script setup lang="ts">
definePageMeta({
  title: 'This page does not exist | Dentest'
})
</script>
