import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface CreateFeatureParams {
  folderId: string
  title: string
}

export interface CreateFeatureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type CreateFeatureResult = FeatureDetailedOutput

export enum CreateFeatureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureAlreadyExists = 20024,
  FolderNotFound = 20015,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'CreateFeature'

export const createFeature = async (
  params: CreateFeatureParams,
  options: CreateFeatureOptions,
): Promise<CreateFeatureResult> =>
  callKetalMethod<CreateFeatureParams, CreateFeatureResult>(
    method,
    params,
    options,
  )
