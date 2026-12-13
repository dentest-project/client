import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface TurnBackgroundIntoScenarioParams {
  featureId: string
  scenarioId: string
}

export interface TurnBackgroundIntoScenarioOptions extends CallKetalMethodOptions {
  authorization: string
}

export type TurnBackgroundIntoScenarioResult = FeatureDetailedOutput

export enum TurnBackgroundIntoScenarioErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  ScenarioNotABackground = 20064,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'TurnBackgroundIntoScenario'

export const turnBackgroundIntoScenario = async (
  params: TurnBackgroundIntoScenarioParams,
  options: TurnBackgroundIntoScenarioOptions,
): Promise<TurnBackgroundIntoScenarioResult> =>
  callKetalMethod<TurnBackgroundIntoScenarioParams, TurnBackgroundIntoScenarioResult>(method, params, options)
