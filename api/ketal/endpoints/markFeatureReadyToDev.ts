import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface MarkFeatureReadyToDevParams {
  featureId: string
}

export interface MarkFeatureReadyToDevOptions extends CallKetalMethodOptions {
  authorization: string
}

export type MarkFeatureReadyToDevResult = FeatureDetailedOutput

export enum MarkFeatureReadyToDevErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'MarkFeatureReadyToDev'

export const markFeatureReadyToDev = async (
  params: MarkFeatureReadyToDevParams,
  options: MarkFeatureReadyToDevOptions,
): Promise<MarkFeatureReadyToDevResult> =>
  callKetalMethod<MarkFeatureReadyToDevParams, MarkFeatureReadyToDevResult>(method, params, options)
