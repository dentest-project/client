import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface RemoveScenarioParams {
  featureId: string
  scenarioId: string
}

export interface RemoveScenarioOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RemoveScenarioResult = FeatureDetailedOutput

export enum RemoveScenarioErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RemoveScenario'

export const removeScenario = async (
  params: RemoveScenarioParams,
  options: RemoveScenarioOptions,
): Promise<RemoveScenarioResult> =>
  callKetalMethod<RemoveScenarioParams, RemoveScenarioResult>(method, params, options)
