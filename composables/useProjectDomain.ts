import type { KetalProject } from '~/api/ketal'
import type { BreadcrumbItems } from '~/types'

type DomainBreadcrumbStep = {
  href: string,
  text: string
}

export const useProjectDomain = (
  project: Ref<KetalProject>,
  steps: () => DomainBreadcrumbStep[] = () => []
) => {
  const { $routes } = useNuxtApp()

  const canWrite = computed(() => !project.value.archived && (
    project.value.permissions.some(permission => permission === 'admin' || permission === 'write') || (
      !!project.value.organization &&
      project.value.organization.permissions.some(permission => permission === 'admin' || permission === 'project_write')
    )
  ))

  const breadcrumb = computed((): BreadcrumbItems => {
    const trail = [
      ...(project.value.organization
        ? [{ text: project.value.organization.name, href: $routes.organization(project.value.organization.slug) }]
        : []),
      { text: project.value.title, href: $routes.project(project.value) },
      { text: 'Domain model', href: $routes.projectDomainModel(project.value) },
      ...steps()
    ]

    return trail.map((step, index) => ({
      ...step,
      disabled: index === trail.length - 1
    }))
  })

  const pageTitle = (title: string): string =>
    `${title} - ${project.value.title}${project.value.organization ? ` - ${project.value.organization.name}` : ''} | Dentest`

  return { breadcrumb, canWrite, pageTitle }
}
