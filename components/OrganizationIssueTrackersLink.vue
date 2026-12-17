<template>
  <el-button :tag="NuxtLink" :to="to" :icon="List">Administrate issue trackers</el-button>
</template>

<script setup lang="ts">
import { List } from '@element-plus/icons-vue'
import { NuxtLink } from '#components'

const { $routes } = useNuxtApp()

const props = defineProps<{
  organization: { slug: string }
}>()

const to = computed(() => $routes.organizationIssueTrackers(props.organization))
</script>
