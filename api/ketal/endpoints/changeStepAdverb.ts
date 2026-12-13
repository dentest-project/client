import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface ChangeStepAdverbParams {
  featureId: string
  scenarioStepId: string
  adverb: 'given' | 'when' | 'then' | 'and' | 'but'
}

export interface ChangeStepAdverbOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ChangeStepAdverbResult = FeatureDetailedOutput

export enum ChangeStepAdverbErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioStepNotFound = 20058,
  StepAdverbNotAllowed = 20069,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ChangeStepAdverb'

export const changeStepAdverb = async (
  params: ChangeStepAdverbParams,
  options: ChangeStepAdverbOptions,
): Promise<ChangeStepAdverbResult> =>
  callKetalMethod<ChangeStepAdverbParams, ChangeStepAdverbResult>(method, params, options)
