import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface DeleteFolderParams {
  folderId: string
}

export interface DeleteFolderOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DeleteFolderResult = null

export enum DeleteFolderErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  RootFolderCannotBeChanged = 20028,
  FolderNotFound = 20015,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DeleteFolder'

export const deleteFolder = async (
  params: DeleteFolderParams,
  options: DeleteFolderOptions,
): Promise<DeleteFolderResult> =>
  callKetalMethod<DeleteFolderParams, DeleteFolderResult>(
    method,
    params,
    options,
  )
