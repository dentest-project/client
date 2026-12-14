import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput, FixtureCell } from '../outputs'

export interface FillTableParameterParams {
  featureId: string
  scenarioStepId: string
  content: Array<Array<string>>
  headerRow: boolean
  headerColumn: boolean
  fixtureCells?: Array<FixtureCell>
}

export interface FillTableParameterOptions extends CallKetalMethodOptions {
  authorization: string
}

export type FillTableParameterResult = FeatureDetailedOutput

export enum FillTableParameterErrorCode {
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

const method = 'FillTableParameter'

export const fillTableParameter = async (
  params: FillTableParameterParams,
  options: FillTableParameterOptions,
): Promise<FillTableParameterResult> =>
  callKetalMethod<FillTableParameterParams, FillTableParameterResult>(method, params, options)
