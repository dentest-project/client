import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface DeleteProjectParams {
  projectId: string
}

export interface DeleteProjectOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DeleteProjectResult = null

export enum DeleteProjectErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToAdministrateProject = 20019,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DeleteProject'

export const deleteProject = async (
  params: DeleteProjectParams,
  options: DeleteProjectOptions,
): Promise<DeleteProjectResult> =>
  callKetalMethod<DeleteProjectParams, DeleteProjectResult>(
    method,
    params,
    options,
  )
