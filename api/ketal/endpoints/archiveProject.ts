import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface ArchiveProjectParams {
  projectId: string
}

export interface ArchiveProjectOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ArchiveProjectResult = null

export enum ArchiveProjectErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToAdministrateProject = 20019,
  ProjectArchived = 20034,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ArchiveProject'

export const archiveProject = async (
  params: ArchiveProjectParams,
  options: ArchiveProjectOptions,
): Promise<ArchiveProjectResult> =>
  callKetalMethod<ArchiveProjectParams, ArchiveProjectResult>(
    method,
    params,
    options,
  )
