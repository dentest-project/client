import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface CopyBackgroundFromFeatureParams {
  featureId: string
  backgroundId: string
  sourceFeatureId: string
}

export interface CopyBackgroundFromFeatureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type CopyBackgroundFromFeatureResult = FeatureDetailedOutput

export enum CopyBackgroundFromFeatureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  ScenarioNotABackground = 20064,
  BackgroundNotEmpty = 20065,
  FeatureHasNoBackground = 20066,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'CopyBackgroundFromFeature'

export const copyBackgroundFromFeature = async (
  params: CopyBackgroundFromFeatureParams,
  options: CopyBackgroundFromFeatureOptions,
): Promise<CopyBackgroundFromFeatureResult> =>
  callKetalMethod<CopyBackgroundFromFeatureParams, CopyBackgroundFromFeatureResult>(method, params, options)
