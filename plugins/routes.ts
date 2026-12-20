import { defineNuxtPlugin } from 'nuxt/app'

interface FolderRoute {
  id: string
  slug: string
}

interface ProjectRoute {
  slug: string
  organization?: { slug?: string } | null
}

interface ProjectRootRoute extends ProjectRoute {
  rootFolder: FolderRoute | null
}

const projectBase = (project: ProjectRoute): string =>
  project.organization
    ? `/organization/${project.organization.slug}/project/${project.slug}`
    : `/project/${project.slug}`

export default defineNuxtPlugin(() => ({
  provide: {
    'routes': {
      accountAccessTokens: (): string => '/account/access-tokens',
      accountAssistants: (): string => '/account/assistants',
      accountPassword: (): string => '/account/password',
      accountProfile: (): string => '/account/profile',
      home: (): string => '/',
      login: (): string => '/login',
      organization: (slug: string): string => `/organization/${slug}`,
      folderFeature: (project: ProjectRoute, folder: FolderRoute, feature: { slug: string }): string =>
        `${projectBase(project)}/path/${folder.slug}/${folder.id}/feature/${feature.slug}`,
      folder: (project: ProjectRoute, folder: FolderRoute): string =>
        `${projectBase(project)}/path/${folder.slug}/${folder.id}`,
      project: (project: ProjectRootRoute): string => {
        return project.rootFolder
          ? `${projectBase(project)}/path/${project.rootFolder.slug}/${project.rootFolder.id}`
          : projectBase(project)
      },
      projectSettings: (project: ProjectRoute): string => `${projectBase(project)}/settings`,
      projectDomainEntity: (project: ProjectRoute, entityId: string): string => {
        return project.organization
          ? `/organization/${project.organization.slug}/project/${project.slug}/domain-model/entities/${entityId}`
          : `/project/${project.slug}/domain-model/entities/${entityId}`
      },
      projectDomainEntityCreate: (project: ProjectRoute): string => {
        return project.organization
          ? `/organization/${project.organization.slug}/project/${project.slug}/domain-model/entities/new`
          : `/project/${project.slug}/domain-model/entities/new`
      },
      projectFixture: (project: ProjectRoute, fixtureId: string): string => {
        return project.organization
          ? `/organization/${project.organization.slug}/project/${project.slug}/domain-model/fixtures/${fixtureId}`
          : `/project/${project.slug}/domain-model/fixtures/${fixtureId}`
      },
      projectFixtureCreate: (project: ProjectRoute, entityId?: string): string => {
        const basePath = project.organization
          ? `/organization/${project.organization.slug}/project/${project.slug}/domain-model/fixture/new`
          : `/project/${project.slug}/domain-model/fixture/new`

        return entityId ? `${basePath}?entityId=${entityId}` : basePath
      },
      projectFixtures: (project: ProjectRoute): string => {
        return project.organization
          ? `/organization/${project.organization.slug}/project/${project.slug}/domain-model/fixtures`
          : `/project/${project.slug}/domain-model/fixtures`
      },
      projectDomainModel: (project: ProjectRoute): string => {
        return project.organization
          ? `/organization/${project.organization.slug}/project/${project.slug}/domain-model`
          : `/project/${project.slug}/domain-model`
      },
      organizationSettings: (organizationSlug: string) => `/organization/${organizationSlug}/settings`,
      organizationUsers: (organizationSlug: string) => `/organization/${organizationSlug}/users`,
      organizationIssueTrackers: (organization: { slug: string }) => `/organization/${organization.slug}/issue-trackers`,
      projectUsers: function (project: ProjectRoute): string {
        return project.organization
          ? `/organization/${project.organization.slug}/project/${project.slug}/users`
          : `/project/${project.slug}/users`
      },
      register: (): string => '/register',
      resetPassword: (): string => '/reset-password'
    }
}}))
