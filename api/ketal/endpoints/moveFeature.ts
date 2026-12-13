import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface MoveFeatureParams {
  featureId: string
  folderId: string
}

export interface MoveFeatureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type MoveFeatureResult = FeatureDetailedOutput

export enum MoveFeatureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FolderNotFound = 20015,
  FeatureCannotBeMovedToAnotherProject = 20056,
  FeatureAlreadyExists = 20024,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'MoveFeature'

export const moveFeature = async (
  params: MoveFeatureParams,
  options: MoveFeatureOptions,
): Promise<MoveFeatureResult> =>
  callKetalMethod<MoveFeatureParams, MoveFeatureResult>(method, params, options)
