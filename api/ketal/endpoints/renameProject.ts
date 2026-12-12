import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectDetailedOutput } from '../outputs'

export interface RenameProjectParams {
  projectId: string
  title: string
}

export interface RenameProjectOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RenameProjectResult = ProjectDetailedOutput

export enum RenameProjectErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToAdministrateProject = 20019,
  ProjectAlreadyExists = 20022,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RenameProject'

export const renameProject = async (
  params: RenameProjectParams,
  options: RenameProjectOptions,
): Promise<RenameProjectResult> =>
  callKetalMethod<RenameProjectParams, RenameProjectResult>(
    method,
    params,
    options,
  )
