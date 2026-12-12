import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { PathListItemOutput } from '../outputs'

export interface CreateFolderParams {
  parentFolderId: string
  name: string
}

export interface CreateFolderOptions extends CallKetalMethodOptions {
  authorization: string
}

export type CreateFolderResult = PathListItemOutput

export enum CreateFolderErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FolderAlreadyExists = 20023,
  FolderNotFound = 20015,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'CreateFolder'

export const createFolder = async (
  params: CreateFolderParams,
  options: CreateFolderOptions,
): Promise<CreateFolderResult> =>
  callKetalMethod<CreateFolderParams, CreateFolderResult>(
    method,
    params,
    options,
  )
