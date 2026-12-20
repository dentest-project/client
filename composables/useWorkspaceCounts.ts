export interface ProjectCounts {
  features: number
  entities: number
}

export const useProjectCounts = (projectId: () => string) => {
  const { $ketal } = useNuxtApp()
  const all = useState<Record<string, ProjectCounts>>(
    'project-counts',
    () => ({}),
  )

  const refresh = async () => {
    try {
      const overview = await $ketal.showProjectOverview({
        projectId: projectId(),
      })

      all.value = {
        ...all.value,
        [projectId()]: {
          features: overview.features.length,
          entities: overview.entities.length,
        },
      }
    } catch (error) {
      return
    }
  }

  onMounted(refresh)

  return {
    counts: computed(
      (): ProjectCounts | null => all.value[projectId()] ?? null,
    ),
    refresh,
  }
}

export const useOrganizationCounts = (organizationId: () => string) => {
  const { $ketal } = useNuxtApp()
  const all = useState<Record<string, number>>(
    'organization-project-counts',
    () => ({}),
  )

  const refresh = async () => {
    try {
      const projects = await $ketal.listOrganizationProjects({
        organizationId: organizationId(),
      })

      all.value = { ...all.value, [organizationId()]: projects.length }
    } catch (error) {
      return
    }
  }

  onMounted(refresh)

  return {
    projects: computed(
      (): number | null => all.value[organizationId()] ?? null,
    ),
    refresh,
  }
}
