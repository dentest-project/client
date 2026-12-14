import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface FillInlineParameterParams {
  featureId: string
  scenarioStepId: string
  stepPartId: string
  content?: string
  fixtureId?: string | null
}

export interface FillInlineParameterOptions extends CallKetalMethodOptions {
  authorization: string
}

export type FillInlineParameterResult = FeatureDetailedOutput

export enum FillInlineParameterErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioStepNotFound = 20058,
  StepParameterNotFound = 20059,
  FixtureNotUsedInFeature = 20092,
  FixtureNotSuitedToParameter = 20094,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'FillInlineParameter'

export const fillInlineParameter = async (
  params: FillInlineParameterParams,
  options: FillInlineParameterOptions,
): Promise<FillInlineParameterResult> =>
  callKetalMethod<FillInlineParameterParams, FillInlineParameterResult>(method, params, options)
