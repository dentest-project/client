import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface TagFeatureParams {
  featureId: string
  tagId: string
}

export interface TagFeatureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type TagFeatureResult = FeatureDetailedOutput

export enum TagFeatureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  TagNotFound = 20039,
  FeatureAlreadyTagged = 20052,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'TagFeature'

export const tagFeature = async (
  params: TagFeatureParams,
  options: TagFeatureOptions,
): Promise<TagFeatureResult> =>
  callKetalMethod<TagFeatureParams, TagFeatureResult>(method, params, options)
