import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface TurnScenarioIntoBackgroundParams {
  featureId: string
  scenarioId: string
}

export interface TurnScenarioIntoBackgroundOptions extends CallKetalMethodOptions {
  authorization: string
}

export type TurnScenarioIntoBackgroundResult = FeatureDetailedOutput

export enum TurnScenarioIntoBackgroundErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  ScenarioCannotBecomeBackground = 20063,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'TurnScenarioIntoBackground'

export const turnScenarioIntoBackground = async (
  params: TurnScenarioIntoBackgroundParams,
  options: TurnScenarioIntoBackgroundOptions,
): Promise<TurnScenarioIntoBackgroundResult> =>
  callKetalMethod<TurnScenarioIntoBackgroundParams, TurnScenarioIntoBackgroundResult>(method, params, options)
