import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FolderDetailedOutput } from '../outputs'

export interface ShowFolderParams {
  folderId: string
}

export type ShowFolderOptions = CallKetalMethodOptions

export type ShowFolderResult = FolderDetailedOutput

export enum ShowFolderErrorCode {
  UserNotAllowedToReadProject = 20017,
  FolderNotFound = 20015,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ShowFolder'

export const showFolder = async (
  params: ShowFolderParams,
  options: ShowFolderOptions,
): Promise<ShowFolderResult> =>
  callKetalMethod<ShowFolderParams, ShowFolderResult>(method, params, options)
