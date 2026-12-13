import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface WriteMultilineParameterParams {
  featureId: string
  scenarioStepId: string
  content: string
}

export interface WriteMultilineParameterOptions extends CallKetalMethodOptions {
  authorization: string
}

export type WriteMultilineParameterResult = FeatureDetailedOutput

export enum WriteMultilineParameterErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioStepNotFound = 20058,
  StepParameterNotFound = 20059,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'WriteMultilineParameter'

export const writeMultilineParameter = async (
  params: WriteMultilineParameterParams,
  options: WriteMultilineParameterOptions,
): Promise<WriteMultilineParameterResult> =>
  callKetalMethod<WriteMultilineParameterParams, WriteMultilineParameterResult>(method, params, options)
