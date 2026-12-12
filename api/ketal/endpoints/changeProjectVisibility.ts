import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectDetailedOutput } from '../outputs'

export interface ChangeProjectVisibilityParams {
  projectId: string
  visibility: 'public' | 'internal' | 'private'
}

export interface ChangeProjectVisibilityOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ChangeProjectVisibilityResult = ProjectDetailedOutput

export enum ChangeProjectVisibilityErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToAdministrateProject = 20019,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ChangeProjectVisibility'

export const changeProjectVisibility = async (
  params: ChangeProjectVisibilityParams,
  options: ChangeProjectVisibilityOptions,
): Promise<ChangeProjectVisibilityResult> =>
  callKetalMethod<ChangeProjectVisibilityParams, ChangeProjectVisibilityResult>(
    method,
    params,
    options,
  )
