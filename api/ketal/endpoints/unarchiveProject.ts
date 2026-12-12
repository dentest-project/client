import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface UnarchiveProjectParams {
  projectId: string
}

export interface UnarchiveProjectOptions extends CallKetalMethodOptions {
  authorization: string
}

export type UnarchiveProjectResult = null

export enum UnarchiveProjectErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToAdministrateProject = 20019,
  OrganizationArchived = 20035,
  ProjectNotArchived = 20036,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'UnarchiveProject'

export const unarchiveProject = async (
  params: UnarchiveProjectParams,
  options: UnarchiveProjectOptions,
): Promise<UnarchiveProjectResult> =>
  callKetalMethod<UnarchiveProjectParams, UnarchiveProjectResult>(
    method,
    params,
    options,
  )
