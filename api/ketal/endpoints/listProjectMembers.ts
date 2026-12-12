import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectMemberListOutput } from '../outputs'

export interface ListProjectMembersParams {
  projectId: string
}

export interface ListProjectMembersOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ListProjectMembersResult = ProjectMemberListOutput

export enum ListProjectMembersErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToAdministrateProject = 20019,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ListProjectMembers'

export const listProjectMembers = async (
  params: ListProjectMembersParams,
  options: ListProjectMembersOptions,
): Promise<ListProjectMembersResult> =>
  callKetalMethod<ListProjectMembersParams, ListProjectMembersResult>(
    method,
    params,
    options,
  )
