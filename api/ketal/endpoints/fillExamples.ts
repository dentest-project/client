import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { ExampleInput, FeatureDetailedOutput } from '../outputs'

export interface FillExamplesParams {
  featureId: string
  scenarioId: string
  examples: Array<ExampleInput>
}

export interface FillExamplesOptions extends CallKetalMethodOptions {
  authorization: string
}

export type FillExamplesResult = FeatureDetailedOutput

export enum FillExamplesErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'FillExamples'

export const fillExamples = async (
  params: FillExamplesParams,
  options: FillExamplesOptions,
): Promise<FillExamplesResult> =>
  callKetalMethod<FillExamplesParams, FillExamplesResult>(method, params, options)
