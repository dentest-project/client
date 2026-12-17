<template>
  <el-main class="Page">
    <el-result icon="warning" sub-title="You don't have access to this page.">
      <template #title>
        <h1>Forbidden</h1>
      </template>
      <template #extra>
        <el-button tag="a" type="primary" :href="$routes.home()">Go to home page</el-button>
      </template>
    </el-result>
  </el-main>
</template>

<script setup lang="ts">
definePageMeta({
  title: 'You do not have access to this page | Dentest'
})
</script>
