import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface ReturnFeatureToDraftParams {
  featureId: string
}

export interface ReturnFeatureToDraftOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ReturnFeatureToDraftResult = FeatureDetailedOutput

export enum ReturnFeatureToDraftErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotLive = 20051,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ReturnFeatureToDraft'

export const returnFeatureToDraft = async (
  params: ReturnFeatureToDraftParams,
  options: ReturnFeatureToDraftOptions,
): Promise<ReturnFeatureToDraftResult> =>
  callKetalMethod<ReturnFeatureToDraftParams, ReturnFeatureToDraftResult>(method, params, options)
