<template>
  <WorkspaceHeader
    :title="organization.name"
    :to="$routes.organization(organization.slug)"
    :tabs="tabs"
    :active="active"
    :heading="heading"
    :archived="organization.archived"
  />
</template>

<script setup lang="ts">
import { DataBoard, Setting, User } from '@element-plus/icons-vue'

export type OrganizationSection = 'projects' | 'members' | 'settings'

const props = defineProps<{
  organization: {
    id: string
    name: string
    slug: string
    permissions: string[]
    archived: boolean
  }
  active: OrganizationSection
  heading?: boolean
}>()

const { $routes } = useNuxtApp()
const { projects } = useOrganizationCounts(() => props.organization.id)

const tabs = computed(() => [
  {
    id: 'projects',
    label: 'Projects',
    to: $routes.organization(props.organization.slug),
    icon: DataBoard,
    count: projects.value,
  },
  ...(props.organization.permissions.includes('admin')
    ? [
        {
          id: 'members',
          label: 'Members',
          to: $routes.organizationUsers(props.organization.slug),
          icon: User,
        },
      ]
    : []),
  ...(props.organization.permissions.length > 0
    ? [
        {
          id: 'settings',
          label: 'Settings',
          to: $routes.organizationSettings(props.organization.slug),
          icon: Setting,
        },
      ]
    : []),
])
</script>
