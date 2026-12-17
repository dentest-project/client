<template>
  <el-main class="Page">
    <el-result icon="error" sub-title="Something we didn't anticipate occurred. Sorry for that :(">
      <template #title>
        <h1>An error occurred</h1>
      </template>
      <template #extra>
        <el-button tag="a" type="primary" :href="$routes.home()">Go to home page</el-button>
      </template>
    </el-result>
  </el-main>
</template>

<script setup lang="ts">
definePageMeta({
  title: 'An error occurred | Dentest'
})
</script>
