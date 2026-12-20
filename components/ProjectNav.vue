<template>
  <WorkspaceHeader
    :title="project.title"
    :to="$routes.project(project)"
    :parents="parents"
    :tabs="tabs"
    :active="active"
    :heading="heading"
    :archived="project.archived"
  />
</template>

<script setup lang="ts">
import { Connection, Files, Setting, User } from '@element-plus/icons-vue'

export type ProjectSection = 'features' | 'domain' | 'members' | 'settings'

interface NavigableProject {
  id: string
  title: string
  slug: string
  organization?: { name?: string; slug?: string } | null
  rootFolder: { id: string; slug: string } | null
  permissions: string[]
  member: boolean
  archived: boolean
}

const props = defineProps<{
  project: NavigableProject
  active: ProjectSection
  heading?: boolean
}>()

const { $routes } = useNuxtApp()
const { counts } = useProjectCounts(() => props.project.id)

const parents = computed(() =>
  props.project.organization?.slug && props.project.organization.name
    ? [
        {
          text: props.project.organization.name,
          to: $routes.organization(props.project.organization.slug),
        },
      ]
    : [],
)

const isAdmin = computed(() => props.project.permissions.includes('admin'))

const tabs = computed(() => [
  {
    id: 'features',
    label: 'Features',
    to: $routes.project(props.project),
    icon: Files,
    count: counts.value?.features,
  },
  {
    id: 'domain',
    label: 'Domain',
    to: $routes.projectDomainModel(props.project),
    icon: Connection,
    count: counts.value?.entities,
  },
  ...(isAdmin.value
    ? [
        {
          id: 'members',
          label: 'Members',
          to: $routes.projectUsers(props.project),
          icon: User,
        },
      ]
    : []),
  ...(isAdmin.value ||
  props.project.member ||
  props.project.permissions.includes('pull')
    ? [
        {
          id: 'settings',
          label: 'Settings',
          to: $routes.projectSettings(props.project),
          icon: Setting,
        },
      ]
    : []),
])
</script>
