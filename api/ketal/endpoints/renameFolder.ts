import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { PathListItemOutput } from '../outputs'

export interface RenameFolderParams {
  folderId: string
  name: string
}

export interface RenameFolderOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RenameFolderResult = PathListItemOutput

export enum RenameFolderErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  RootFolderCannotBeChanged = 20028,
  FolderAlreadyExists = 20023,
  FolderNotFound = 20015,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RenameFolder'

export const renameFolder = async (
  params: RenameFolderParams,
  options: RenameFolderOptions,
): Promise<RenameFolderResult> =>
  callKetalMethod<RenameFolderParams, RenameFolderResult>(
    method,
    params,
    options,
  )
