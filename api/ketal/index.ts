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
import { showFeature } from './endpoints/showFeature'
import { showFeatureHistory } from './endpoints/showFeatureHistory'
import { type FollowFeatureHandlers, followFeature } from './followFeature'
import { renameFeature } from './endpoints/renameFeature'
import { describeFeature } from './endpoints/describeFeature'
import { describeProject } from './endpoints/describeProject'
import { showProjectOverview } from './endpoints/showProjectOverview'
import { tagFeature } from './endpoints/tagFeature'
import { untagFeature } from './endpoints/untagFeature'
import { linkIssue } from './endpoints/linkIssue'
import { unlinkIssue } from './endpoints/unlinkIssue'
import { markFeatureReadyToDev } from './endpoints/markFeatureReadyToDev'
import { markFeatureLive } from './endpoints/markFeatureLive'
import { returnFeatureToDraft } from './endpoints/returnFeatureToDraft'
import { moveFeature } from './endpoints/moveFeature'
import { addScenario } from './endpoints/addScenario'
import { renameScenario } from './endpoints/renameScenario'
import { moveScenarioUp } from './endpoints/moveScenarioUp'
import { moveScenarioDown } from './endpoints/moveScenarioDown'
import { duplicateScenario } from './endpoints/duplicateScenario'
import { removeScenario } from './endpoints/removeScenario'
import { turnScenarioIntoBackground } from './endpoints/turnScenarioIntoBackground'
import { turnBackgroundIntoScenario } from './endpoints/turnBackgroundIntoScenario'
import { copyBackgroundFromFeature } from './endpoints/copyBackgroundFromFeature'
import { tagScenario } from './endpoints/tagScenario'
import { untagScenario } from './endpoints/untagScenario'
import { fillExamples } from './endpoints/fillExamples'
import { addStepToScenario } from './endpoints/addStepToScenario'
import { moveStepInScenario } from './endpoints/moveStepInScenario'
import { removeStepFromScenario } from './endpoints/removeStepFromScenario'
import { changeStepAdverb } from './endpoints/changeStepAdverb'
import { fillInlineParameter } from './endpoints/fillInlineParameter'
import { useFixtureInFeature } from './endpoints/useFixtureInFeature'
import { stopUsingFixtureInFeature } from './endpoints/stopUsingFixtureInFeature'
import { writeMultilineParameter } from './endpoints/writeMultilineParameter'
import { fillTableParameter } from './endpoints/fillTableParameter'
import { listProjectFeaturesWithBackground } from './endpoints/listProjectFeaturesWithBackground'
import { pullFeatures } from './endpoints/pullFeatures'
import { synchronizeIssue } from './endpoints/synchronizeIssue'
import { showAssistantAuthorizationRequest } from './endpoints/showAssistantAuthorizationRequest'
import { approveAssistantAuthorizationRequest } from './endpoints/approveAssistantAuthorizationRequest'
import { denyAssistantAuthorizationRequest } from './endpoints/denyAssistantAuthorizationRequest'
import { listMyAssistants } from './endpoints/listMyAssistants'
import { disconnectAssistant } from './endpoints/disconnectAssistant'
import { createAccessToken } from './endpoints/createAccessToken'
import { listMyAccessTokens } from './endpoints/listMyAccessTokens'
import { revokeAccessToken } from './endpoints/revokeAccessToken'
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
  ShowFeatureParams,
  ShowFeatureHistoryParams,
  RenameFeatureParams,
  DescribeFeatureParams,
  DescribeProjectParams,
  ShowProjectOverviewParams,
  TagFeatureParams,
  UntagFeatureParams,
  LinkIssueParams,
  UnlinkIssueParams,
  MarkFeatureReadyToDevParams,
  MarkFeatureLiveParams,
  ReturnFeatureToDraftParams,
  MoveFeatureParams,
  AddScenarioParams,
  RenameScenarioParams,
  MoveScenarioUpParams,
  MoveScenarioDownParams,
  DuplicateScenarioParams,
  RemoveScenarioParams,
  TurnScenarioIntoBackgroundParams,
  TurnBackgroundIntoScenarioParams,
  CopyBackgroundFromFeatureParams,
  TagScenarioParams,
  UntagScenarioParams,
  FillExamplesParams,
  AddStepToScenarioParams,
  MoveStepInScenarioParams,
  RemoveStepFromScenarioParams,
  ChangeStepAdverbParams,
  FillInlineParameterParams,
  UseFixtureInFeatureParams,
  StopUsingFixtureInFeatureParams,
  WriteMultilineParameterParams,
  FillTableParameterParams,
  ListProjectFeaturesWithBackgroundParams,
  PullFeaturesParams,
  SynchronizeIssueParams,
  ShowAssistantAuthorizationRequestParams,
  ApproveAssistantAuthorizationRequestParams,
  DenyAssistantAuthorizationRequestParams,
  DisconnectAssistantParams,
  CreateAccessTokenParams,
  RevokeAccessTokenParams,
} from './endpoints'
import type {
  FeatureDetailedOutput,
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

  const showFolderFeature = async (
    params: ShowFolderParams & ShowProjectParams & { featureSlug: string },
  ): Promise<{ folder: KetalFolder; feature: FeatureDetailedOutput }> => {
    const folder = await showFolderWithProject(params)
    const summary = folder.features.find(
      (feature) => feature.slug === params.featureSlug,
    )

    if (!summary) {
      throw new Error(`No feature ${params.featureSlug} in this folder`)
    }

    const feature = await showFeature(
      { featureId: summary.id },
      getOptionalAuthenticationOptions(),
    )

    return { folder, feature }
  }

  return {
    followFeature: (featureId: string, handlers: FollowFeatureHandlers) =>
      followFeature(featureId, getAuthorization(), handlers),
    showFeature: (params: ShowFeatureParams) =>
      showFeature(params, getOptionalAuthenticationOptions()),
    showFeatureHistory: (params: ShowFeatureHistoryParams) =>
      showFeatureHistory(params, getOptionalAuthenticationOptions()),
    renameFeature: (params: RenameFeatureParams) =>
      renameFeature(params, getAuthenticationOptions()),
    describeFeature: (params: DescribeFeatureParams) =>
      describeFeature(params, getAuthenticationOptions()),
    tagFeature: (params: TagFeatureParams) =>
      tagFeature(params, getAuthenticationOptions()),
    untagFeature: (params: UntagFeatureParams) =>
      untagFeature(params, getAuthenticationOptions()),
    linkIssue: (params: LinkIssueParams) =>
      linkIssue(params, getAuthenticationOptions()),
    unlinkIssue: (params: UnlinkIssueParams) =>
      unlinkIssue(params, getAuthenticationOptions()),
    markFeatureReadyToDev: (params: MarkFeatureReadyToDevParams) =>
      markFeatureReadyToDev(params, getAuthenticationOptions()),
    markFeatureLive: (params: MarkFeatureLiveParams) =>
      markFeatureLive(params, getAuthenticationOptions()),
    returnFeatureToDraft: (params: ReturnFeatureToDraftParams) =>
      returnFeatureToDraft(params, getAuthenticationOptions()),
    moveFeature: (params: MoveFeatureParams) =>
      moveFeature(params, getAuthenticationOptions()),
    addScenario: (params: AddScenarioParams) =>
      addScenario(params, getAuthenticationOptions()),
    renameScenario: (params: RenameScenarioParams) =>
      renameScenario(params, getAuthenticationOptions()),
    moveScenarioUp: (params: MoveScenarioUpParams) =>
      moveScenarioUp(params, getAuthenticationOptions()),
    moveScenarioDown: (params: MoveScenarioDownParams) =>
      moveScenarioDown(params, getAuthenticationOptions()),
    duplicateScenario: (params: DuplicateScenarioParams) =>
      duplicateScenario(params, getAuthenticationOptions()),
    removeScenario: (params: RemoveScenarioParams) =>
      removeScenario(params, getAuthenticationOptions()),
    turnScenarioIntoBackground: (params: TurnScenarioIntoBackgroundParams) =>
      turnScenarioIntoBackground(params, getAuthenticationOptions()),
    turnBackgroundIntoScenario: (params: TurnBackgroundIntoScenarioParams) =>
      turnBackgroundIntoScenario(params, getAuthenticationOptions()),
    copyBackgroundFromFeature: (params: CopyBackgroundFromFeatureParams) =>
      copyBackgroundFromFeature(params, getAuthenticationOptions()),
    tagScenario: (params: TagScenarioParams) =>
      tagScenario(params, getAuthenticationOptions()),
    untagScenario: (params: UntagScenarioParams) =>
      untagScenario(params, getAuthenticationOptions()),
    fillExamples: (params: FillExamplesParams) =>
      fillExamples(params, getAuthenticationOptions()),
    addStepToScenario: (params: AddStepToScenarioParams) =>
      addStepToScenario(params, getAuthenticationOptions()),
    moveStepInScenario: (params: MoveStepInScenarioParams) =>
      moveStepInScenario(params, getAuthenticationOptions()),
    removeStepFromScenario: (params: RemoveStepFromScenarioParams) =>
      removeStepFromScenario(params, getAuthenticationOptions()),
    changeStepAdverb: (params: ChangeStepAdverbParams) =>
      changeStepAdverb(params, getAuthenticationOptions()),
    useFixtureInFeature: (params: UseFixtureInFeatureParams) =>
      useFixtureInFeature(params, getAuthenticationOptions()),
    stopUsingFixtureInFeature: (params: StopUsingFixtureInFeatureParams) =>
      stopUsingFixtureInFeature(params, getAuthenticationOptions()),
    fillInlineParameter: (params: FillInlineParameterParams) =>
      fillInlineParameter(params, getAuthenticationOptions()),
    writeMultilineParameter: (params: WriteMultilineParameterParams) =>
      writeMultilineParameter(params, getAuthenticationOptions()),
    fillTableParameter: (params: FillTableParameterParams) =>
      fillTableParameter(params, getAuthenticationOptions()),
    listProjectFeaturesWithBackground: (
      params: ListProjectFeaturesWithBackgroundParams,
    ) => listProjectFeaturesWithBackground(params, getAuthenticationOptions()),
    pullFeatures: (params: PullFeaturesParams) =>
      pullFeatures(params, getOptionalAuthenticationOptions()),
    synchronizeIssue: (params: SynchronizeIssueParams) =>
      synchronizeIssue(params, getAuthenticationOptions()),
    showFolderFeature,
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
    describeProject: (params: DescribeProjectParams) =>
      describeProject(params, getAuthenticationOptions()),
    showProjectOverview: (params: ShowProjectOverviewParams) =>
      showProjectOverview(params, getOptionalAuthenticationOptions()),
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
    showAssistantAuthorizationRequest: (
      params: ShowAssistantAuthorizationRequestParams,
    ) => showAssistantAuthorizationRequest(params, getAuthenticationOptions()),
    approveAssistantAuthorizationRequest: (
      params: ApproveAssistantAuthorizationRequestParams,
    ) =>
      approveAssistantAuthorizationRequest(params, getAuthenticationOptions()),
    denyAssistantAuthorizationRequest: (
      params: DenyAssistantAuthorizationRequestParams,
    ) => denyAssistantAuthorizationRequest(params, getAuthenticationOptions()),
    listMyAssistants: () => listMyAssistants(getAuthenticationOptions()),
    disconnectAssistant: (params: DisconnectAssistantParams) =>
      disconnectAssistant(params, getAuthenticationOptions()),
    createAccessToken: (params: CreateAccessTokenParams) =>
      createAccessToken(params, getAuthenticationOptions()),
    listMyAccessTokens: () => listMyAccessTokens(getAuthenticationOptions()),
    revokeAccessToken: (params: RevokeAccessTokenParams) =>
      revokeAccessToken(params, getAuthenticationOptions()),
  }
}

export type KetalApi = ReturnType<typeof createKetalApi>

export * from './endpoints'
export * from './errors'
export type { FeatureNews, FollowFeatureHandlers } from './followFeature'
export * from './outputs'
