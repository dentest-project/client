import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { PathListItemOutput } from '../outputs'

export interface MoveFolderParams {
  folderId: string
  parentFolderId: string
}

export interface MoveFolderOptions extends CallKetalMethodOptions {
  authorization: string
}

export type MoveFolderResult = PathListItemOutput

export enum MoveFolderErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  RootFolderCannotBeChanged = 20028,
  FolderCannotBeMovedIntoItself = 20029,
  FolderCannotBeMovedToAnotherProject = 20030,
  FolderAlreadyExists = 20023,
  FolderNotFound = 20015,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'MoveFolder'

export const moveFolder = async (
  params: MoveFolderParams,
  options: MoveFolderOptions,
): Promise<MoveFolderResult> =>
  callKetalMethod<MoveFolderParams, MoveFolderResult>(method, params, options)
