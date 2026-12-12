import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface RemoveUserFromProjectParams {
  projectId: string
  userId: string
}

export interface RemoveUserFromProjectOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RemoveUserFromProjectResult = null

export enum RemoveUserFromProjectErrorCode {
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

const method = 'RemoveUserFromProject'

export const removeUserFromProject = async (
  params: RemoveUserFromProjectParams,
  options: RemoveUserFromProjectOptions,
): Promise<RemoveUserFromProjectResult> =>
  callKetalMethod<RemoveUserFromProjectParams, RemoveUserFromProjectResult>(
    method,
    params,
    options,
  )
