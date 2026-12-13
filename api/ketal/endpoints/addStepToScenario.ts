import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface AddStepToScenarioParams {
  featureId: string
  scenarioId: string
  stepId: string
}

export interface AddStepToScenarioOptions extends CallKetalMethodOptions {
  authorization: string
}

export type AddStepToScenarioResult = FeatureDetailedOutput

export enum AddStepToScenarioErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  StepNotFound = 20038,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'AddStepToScenario'

export const addStepToScenario = async (
  params: AddStepToScenarioParams,
  options: AddStepToScenarioOptions,
): Promise<AddStepToScenarioResult> =>
  callKetalMethod<AddStepToScenarioParams, AddStepToScenarioResult>(method, params, options)
