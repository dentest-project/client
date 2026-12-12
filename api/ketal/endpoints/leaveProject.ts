import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface LeaveProjectParams {
  projectId: string
}

export interface LeaveProjectOptions extends CallKetalMethodOptions {
  authorization: string
}

export type LeaveProjectResult = null

export enum LeaveProjectErrorCode {
  AccessDenied = -32001,
  ProjectNeedsAnAdministrator = 20032,
  UserNotPartOfProject = 20027,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'LeaveProject'

export const leaveProject = async (
  params: LeaveProjectParams,
  options: LeaveProjectOptions,
): Promise<LeaveProjectResult> =>
  callKetalMethod<LeaveProjectParams, LeaveProjectResult>(
    method,
    params,
    options,
  )
