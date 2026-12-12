import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectMemberOutput } from '../outputs'

export interface ChangeProjectMemberPermissionsParams {
  projectId: string
  userId: string
  permissions: Array<'admin' | 'write' | 'pull' | 'read'>
}

export interface ChangeProjectMemberPermissionsOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ChangeProjectMemberPermissionsResult = ProjectMemberOutput

export enum ChangeProjectMemberPermissionsErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  ProjectNeedsAnAdministrator = 20032,
  UserNotAllowedToAdministrateProject = 20019,
  UserNotPartOfProject = 20027,
  ProjectNotFound = 20014,
  UserNotFound = 20007,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ChangeProjectMemberPermissions'

export const changeProjectMemberPermissions = async (
  params: ChangeProjectMemberPermissionsParams,
  options: ChangeProjectMemberPermissionsOptions,
): Promise<ChangeProjectMemberPermissionsResult> =>
  callKetalMethod<
    ChangeProjectMemberPermissionsParams,
    ChangeProjectMemberPermissionsResult
  >(method, params, options)
