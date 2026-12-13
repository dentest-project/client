import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface RemoveStepFromScenarioParams {
  featureId: string
  scenarioStepId: string
}

export interface RemoveStepFromScenarioOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RemoveStepFromScenarioResult = FeatureDetailedOutput

export enum RemoveStepFromScenarioErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioStepNotFound = 20058,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RemoveStepFromScenario'

export const removeStepFromScenario = async (
  params: RemoveStepFromScenarioParams,
  options: RemoveStepFromScenarioOptions,
): Promise<RemoveStepFromScenarioResult> =>
  callKetalMethod<RemoveStepFromScenarioParams, RemoveStepFromScenarioResult>(method, params, options)
