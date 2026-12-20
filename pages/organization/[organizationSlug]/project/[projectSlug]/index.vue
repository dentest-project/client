<template>
  <div />
</template>

<script setup async lang="ts">
definePageMeta({
  auth: false,
})

const { $ketal, $routes } = useNuxtApp()
const { params } = useRoute()

const project = await $ketal.showProjectWithOrganization({
  projectSlug: params.projectSlug as string,
  organizationSlug: (params.organizationSlug as string | undefined) ?? null,
})

await navigateTo($routes.project(project), { replace: true })
</script>
