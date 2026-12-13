import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface MarkFeatureLiveParams {
  featureId: string
}

export interface MarkFeatureLiveOptions extends CallKetalMethodOptions {
  authorization: string
}

export type MarkFeatureLiveResult = FeatureDetailedOutput

export enum MarkFeatureLiveErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotReadyToDev = 20050,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'MarkFeatureLive'

export const markFeatureLive = async (
  params: MarkFeatureLiveParams,
  options: MarkFeatureLiveOptions,
): Promise<MarkFeatureLiveResult> =>
  callKetalMethod<MarkFeatureLiveParams, MarkFeatureLiveResult>(method, params, options)
