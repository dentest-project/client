import { addUserToOrganization } from './endpoints/addUserToOrganization'
import { addUserToProject } from './endpoints/addUserToProject'
import { changeOrganizationMemberPermissions } from './endpoints/changeOrganizationMemberPermissions'
import { changeProjectMemberPermissions } from './endpoints/changeProjectMemberPermissions'
import { changeProjectVisibility } from './endpoints/changeProjectVisibility'
import { closeMyAccount } from './endpoints/closeMyAccount'
import { configureOrganizationIssueTracker } from './endpoints/configureOrganizationIssueTracker'
import { createFeature } from './endpoints/createFeature'
import { createFolder } from './endpoints/createFolder'
import { createOrganization } from './endpoints/createOrganization'
import { createProject } from './endpoints/createProject'
import { createTag } from './endpoints/createTag'
import { deleteFeature } from './endpoints/deleteFeature'
import { deleteFolder } from './endpoints/deleteFolder'
import { deleteOrganization } from './endpoints/deleteOrganization'
import { deleteProject } from './endpoints/deleteProject'
import { leaveOrganization } from './endpoints/leaveOrganization'
import { leaveProject } from './endpoints/leaveProject'
import { listMyOrganizations } from './endpoints/listMyOrganizations'
import { listMyProjects } from './endpoints/listMyProjects'
import { listOrganizationIssueTrackers } from './endpoints/listOrganizationIssueTrackers'
import { listOrganizationMembers } from './endpoints/listOrganizationMembers'
import { listOrganizationProjects } from './endpoints/listOrganizationProjects'
import { listProjectMembers } from './endpoints/listProjectMembers'
import { listProjectTags } from './endpoints/listProjectTags'
import { login } from './endpoints/login'
import { moveFolder } from './endpoints/moveFolder'
import { regenerateMyPullToken } from './endpoints/regenerateMyPullToken'
import { register } from './endpoints/register'
import { removeOrganizationIssueTracker } from './endpoints/removeOrganizationIssueTracker'
import { removeUserFromOrganization } from './endpoints/removeUserFromOrganization'
import { removeUserFromProject } from './endpoints/removeUserFromProject'
import { renameFolder } from './endpoints/renameFolder'
import { renameOrganization } from './endpoints/renameOrganization'
import { renameProject } from './endpoints/renameProject'
import { requestPasswordReset } from './endpoints/requestPasswordReset'
import { resetPassword } from './endpoints/resetPassword'
import { revealMyPullToken } from './endpoints/revealMyPullToken'
import { searchOrganizationMembers } from './endpoints/searchOrganizationMembers'
import { searchUsers } from './endpoints/searchUsers'
import { showFolder } from './endpoints/showFolder'
import { showOrganization } from './endpoints/showOrganization'
import { showProject } from './endpoints/showProject'
import { showProjectFolders } from './endpoints/showProjectFolders'
import { updateMyPersonalInformation } from './endpoints/updateMyPersonalInformation'
import { whoAmI } from './endpoints/whoAmI'
import { listProjectSteps } from './endpoints/listProjectSteps'
import { createStep } from './endpoints/createStep'
import { rewriteStep } from './endpoints/rewriteStep'
import { deleteStep } from './endpoints/deleteStep'
import { showProjectDomainModel } from './endpoints/showProjectDomainModel'
import { createDomainEntity } from './endpoints/createDomainEntity'
import { remodelDomainEntity } from './endpoints/remodelDomainEntity'
import { deleteDomainEntity } from './endpoints/deleteDomainEntity'
import { listProjectFixtures } from './endpoints/listProjectFixtures'
import { showFixture } from './endpoints/showFixture'
import { createFixture } from './endpoints/createFixture'
import { reviseFixture } from './endpoints/reviseFixture'
import { deleteFixture } from './endpoints/deleteFixture'
import { callKetalBatch } from './jsonRpc'
import type {
  AddUserToOrganizationParams,
  AddUserToProjectParams,
  ChangeOrganizationMemberPermissionsParams,
  ChangeProjectMemberPermissionsParams,
  ChangeProjectVisibilityParams,
  ConfigureOrganizationIssueTrackerParams,
  CreateFeatureParams,
  CreateFolderParams,
  CreateOrganizationParams,
  CreateProjectParams,
  CreateTagParams,
  DeleteFeatureParams,
  DeleteFolderParams,
  DeleteOrganizationParams,
  DeleteProjectParams,
  LeaveOrganizationParams,
  LeaveProjectParams,
  ListMyOrganizationsResult,
  ListMyProjectsResult,
  ListOrganizationIssueTrackersParams,
  ListOrganizationMembersParams,
  ListOrganizationProjectsParams,
  ListProjectMembersParams,
  ListProjectTagsParams,
  MoveFolderParams,
  RegenerateMyPullTokenParams,
  RemoveOrganizationIssueTrackerParams,
  RemoveUserFromOrganizationParams,
  RemoveUserFromProjectParams,
  RenameFolderParams,
  RenameOrganizationParams,
  RenameProjectParams,
  RevealMyPullTokenParams,
  SearchOrganizationMembersParams,
  SearchUsersParams,
  ShowFolderParams,
  ShowOrganizationParams,
  ShowProjectFoldersParams,
  ShowProjectParams,
  UpdateMyPersonalInformationParams,
  ListProjectStepsParams,
  CreateStepParams,
  RewriteStepParams,
  DeleteStepParams,
  ShowProjectDomainModelParams,
  CreateDomainEntityParams,
  RemodelDomainEntityParams,
  DeleteDomainEntityParams,
  ListProjectFixturesParams,
  ShowFixtureParams,
  CreateFixtureParams,
  ReviseFixtureParams,
  DeleteFixtureParams,
} from './endpoints'
import type {
  FolderDetailedOutput,
  OrganizationOverviewOutput,
  ProjectDetailedOutput,
} from './outputs'

export type KetalProject = Omit<ProjectDetailedOutput, 'organization'> & {
  organization: OrganizationOverviewOutput | null
}

export interface KetalFolder extends FolderDetailedOutput {
  rootProject: KetalProject
}

export const createKetalApi = (getAuthorization: () => string | null) => {
  const getAuthenticationOptions = () => ({
    authorization: getAuthorization() ?? '',
  })

  const getOptionalAuthenticationOptions = () => {
    const authorization = getAuthorization()

    return authorization ? { authorization } : {}
  }

  const showProjectWithOrganization = async (
    params: ShowProjectParams,
  ): Promise<KetalProject> => {
    if (!params.organizationSlug) {
      const project = await showProject(
        params,
        getOptionalAuthenticationOptions(),
      )

      return { ...project, organization: null }
    }

    const [project, organization] = await callKetalBatch<
      [ProjectDetailedOutput, OrganizationOverviewOutput]
    >(
      [
        { method: 'ShowProject', params },
        {
          method: 'ShowOrganization',
          params: { organizationSlug: params.organizationSlug },
        },
      ],
      getOptionalAuthenticationOptions(),
    )

    return { ...project, organization }
  }

  const showFolderWithProject = async (
    params: ShowFolderParams & ShowProjectParams,
  ): Promise<KetalFolder> => {
    const projectParams = {
      projectSlug: params.projectSlug,
      organizationSlug: params.organizationSlug ?? null,
    }
    const folderCall = {
      method: 'ShowFolder',
      params: { folderId: params.folderId },
    }
    const projectCall = { method: 'ShowProject', params: projectParams }

    if (!params.organizationSlug) {
      const [folder, project] = await callKetalBatch<
        [FolderDetailedOutput, ProjectDetailedOutput]
      >([folderCall, projectCall], getOptionalAuthenticationOptions())

      return { ...folder, rootProject: { ...project, organization: null } }
    }

    const [folder, project, organization] = await callKetalBatch<
      [FolderDetailedOutput, ProjectDetailedOutput, OrganizationOverviewOutput]
    >(
      [
        folderCall,
        projectCall,
        {
          method: 'ShowOrganization',
          params: { organizationSlug: params.organizationSlug },
        },
      ],
      getOptionalAuthenticationOptions(),
    )

    return { ...folder, rootProject: { ...project, organization } }
  }

  return {
    addUserToOrganization: (params: AddUserToOrganizationParams) =>
      addUserToOrganization(params, getAuthenticationOptions()),
    addUserToProject: (params: AddUserToProjectParams) =>
      addUserToProject(params, getAuthenticationOptions()),
    changeOrganizationMemberPermissions: (
      params: ChangeOrganizationMemberPermissionsParams,
    ) =>
      changeOrganizationMemberPermissions(params, getAuthenticationOptions()),
    changeProjectMemberPermissions: (
      params: ChangeProjectMemberPermissionsParams,
    ) => changeProjectMemberPermissions(params, getAuthenticationOptions()),
    changeProjectVisibility: (params: ChangeProjectVisibilityParams) =>
      changeProjectVisibility(params, getAuthenticationOptions()),
    closeMyAccount: () => closeMyAccount(getAuthenticationOptions()),
    configureOrganizationIssueTracker: (
      params: ConfigureOrganizationIssueTrackerParams,
    ) => configureOrganizationIssueTracker(params, getAuthenticationOptions()),
    createFeature: (params: CreateFeatureParams) =>
      createFeature(params, getAuthenticationOptions()),
    createFolder: (params: CreateFolderParams) =>
      createFolder(params, getAuthenticationOptions()),
    createOrganization: (params: CreateOrganizationParams) =>
      createOrganization(params, getAuthenticationOptions()),
    createProject: (params: CreateProjectParams) =>
      createProject(params, getAuthenticationOptions()),
    createTag: (params: CreateTagParams) =>
      createTag(params, getAuthenticationOptions()),
    deleteFeature: (params: DeleteFeatureParams) =>
      deleteFeature(params, getAuthenticationOptions()),
    deleteFolder: (params: DeleteFolderParams) =>
      deleteFolder(params, getAuthenticationOptions()),
    deleteOrganization: (params: DeleteOrganizationParams) =>
      deleteOrganization(params, getAuthenticationOptions()),
    deleteProject: (params: DeleteProjectParams) =>
      deleteProject(params, getAuthenticationOptions()),
    leaveOrganization: (params: LeaveOrganizationParams) =>
      leaveOrganization(params, getAuthenticationOptions()),
    leaveProject: (params: LeaveProjectParams) =>
      leaveProject(params, getAuthenticationOptions()),
    listMyOrganizations: () => listMyOrganizations(getAuthenticationOptions()),
    listMyProjects: () => listMyProjects(getAuthenticationOptions()),
    listMyOrganizationsAndProjects: async () => {
      const [organizations, projects] = await callKetalBatch<
        [ListMyOrganizationsResult, ListMyProjectsResult]
      >(
        [{ method: 'ListMyOrganizations' }, { method: 'ListMyProjects' }],
        getAuthenticationOptions(),
      )

      return { organizations, projects }
    },
    listOrganizationIssueTrackers: (
      params: ListOrganizationIssueTrackersParams,
    ) => listOrganizationIssueTrackers(params, getAuthenticationOptions()),
    listOrganizationMembers: (params: ListOrganizationMembersParams) =>
      listOrganizationMembers(params, getAuthenticationOptions()),
    listOrganizationProjects: (params: ListOrganizationProjectsParams) =>
      listOrganizationProjects(params, getOptionalAuthenticationOptions()),
    listProjectMembers: (params: ListProjectMembersParams) =>
      listProjectMembers(params, getAuthenticationOptions()),
    listProjectTags: (params: ListProjectTagsParams) =>
      listProjectTags(params, getOptionalAuthenticationOptions()),
    login,
    moveFolder: (params: MoveFolderParams) =>
      moveFolder(params, getAuthenticationOptions()),
    regenerateMyPullToken: (params: RegenerateMyPullTokenParams) =>
      regenerateMyPullToken(params, getAuthenticationOptions()),
    register,
    removeOrganizationIssueTracker: (
      params: RemoveOrganizationIssueTrackerParams,
    ) => removeOrganizationIssueTracker(params, getAuthenticationOptions()),
    removeUserFromOrganization: (params: RemoveUserFromOrganizationParams) =>
      removeUserFromOrganization(params, getAuthenticationOptions()),
    removeUserFromProject: (params: RemoveUserFromProjectParams) =>
      removeUserFromProject(params, getAuthenticationOptions()),
    renameFolder: (params: RenameFolderParams) =>
      renameFolder(params, getAuthenticationOptions()),
    renameOrganization: (params: RenameOrganizationParams) =>
      renameOrganization(params, getAuthenticationOptions()),
    renameProject: (params: RenameProjectParams) =>
      renameProject(params, getAuthenticationOptions()),
    requestPasswordReset,
    resetPassword,
    revealMyPullToken: (params: RevealMyPullTokenParams) =>
      revealMyPullToken(params, getAuthenticationOptions()),
    searchOrganizationMembers: (params: SearchOrganizationMembersParams) =>
      searchOrganizationMembers(params, getAuthenticationOptions()),
    searchUsers: (params: SearchUsersParams) =>
      searchUsers(params, getAuthenticationOptions()),
    showFolder: (params: ShowFolderParams) =>
      showFolder(params, getOptionalAuthenticationOptions()),
    showFolderWithProject,
    showOrganization: (params: ShowOrganizationParams) =>
      showOrganization(params, getOptionalAuthenticationOptions()),
    showProject: (params: ShowProjectParams) =>
      showProject(params, getOptionalAuthenticationOptions()),
    showProjectFolders: (params: ShowProjectFoldersParams) =>
      showProjectFolders(params, getOptionalAuthenticationOptions()),
    showProjectWithOrganization,
    listProjectSteps: (params: ListProjectStepsParams) =>
      listProjectSteps(params, getAuthenticationOptions()),
    createStep: (params: CreateStepParams) =>
      createStep(params, getAuthenticationOptions()),
    rewriteStep: (params: RewriteStepParams) =>
      rewriteStep(params, getAuthenticationOptions()),
    deleteStep: (params: DeleteStepParams) =>
      deleteStep(params, getAuthenticationOptions()),
    showProjectDomainModel: (params: ShowProjectDomainModelParams) =>
      showProjectDomainModel(params, getOptionalAuthenticationOptions()),
    createDomainEntity: (params: CreateDomainEntityParams) =>
      createDomainEntity(params, getAuthenticationOptions()),
    remodelDomainEntity: (params: RemodelDomainEntityParams) =>
      remodelDomainEntity(params, getAuthenticationOptions()),
    deleteDomainEntity: (params: DeleteDomainEntityParams) =>
      deleteDomainEntity(params, getAuthenticationOptions()),
    listProjectFixtures: (params: ListProjectFixturesParams) =>
      listProjectFixtures(params, getOptionalAuthenticationOptions()),
    showFixture: (params: ShowFixtureParams) =>
      showFixture(params, getOptionalAuthenticationOptions()),
    createFixture: (params: CreateFixtureParams) =>
      createFixture(params, getAuthenticationOptions()),
    reviseFixture: (params: ReviseFixtureParams) =>
      reviseFixture(params, getAuthenticationOptions()),
    deleteFixture: (params: DeleteFixtureParams) =>
      deleteFixture(params, getAuthenticationOptions()),
    updateMyPersonalInformation: (params: UpdateMyPersonalInformationParams) =>
      updateMyPersonalInformation(params, getAuthenticationOptions()),
    whoAmI: () => whoAmI(getAuthenticationOptions()),
  }
}

export type KetalApi = ReturnType<typeof createKetalApi>

export * from './endpoints'
export * from './errors'
export * from './outputs'
