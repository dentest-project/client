import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ProjectFolderTreeOutput } from '../outputs'

export interface ShowProjectFoldersParams {
  projectId: string
}

export type ShowProjectFoldersOptions = CallKetalMethodOptions

export type ShowProjectFoldersResult = ProjectFolderTreeOutput

export enum ShowProjectFoldersErrorCode {
  UserNotAllowedToReadProject = 20017,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ShowProjectFolders'

export const showProjectFolders = async (
  params: ShowProjectFoldersParams,
  options: ShowProjectFoldersOptions,
): Promise<ShowProjectFoldersResult> =>
  callKetalMethod<ShowProjectFoldersParams, ShowProjectFoldersResult>(
    method,
    params,
    options,
  )
