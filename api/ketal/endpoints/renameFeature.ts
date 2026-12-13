import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface RenameFeatureParams {
  featureId: string
  title: string
}

export interface RenameFeatureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RenameFeatureResult = FeatureDetailedOutput

export enum RenameFeatureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  FeatureAlreadyExists = 20024,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RenameFeature'

export const renameFeature = async (
  params: RenameFeatureParams,
  options: RenameFeatureOptions,
): Promise<RenameFeatureResult> =>
  callKetalMethod<RenameFeatureParams, RenameFeatureResult>(method, params, options)
