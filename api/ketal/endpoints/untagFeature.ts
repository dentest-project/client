import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface UntagFeatureParams {
  featureId: string
  tagId: string
}

export interface UntagFeatureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type UntagFeatureResult = FeatureDetailedOutput

export enum UntagFeatureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  FeatureNotTagged = 20053,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'UntagFeature'

export const untagFeature = async (
  params: UntagFeatureParams,
  options: UntagFeatureOptions,
): Promise<UntagFeatureResult> =>
  callKetalMethod<UntagFeatureParams, UntagFeatureResult>(method, params, options)
