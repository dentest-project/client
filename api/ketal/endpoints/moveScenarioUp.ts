import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface MoveScenarioUpParams {
  featureId: string
  scenarioId: string
}

export interface MoveScenarioUpOptions extends CallKetalMethodOptions {
  authorization: string
}

export type MoveScenarioUpResult = FeatureDetailedOutput

export enum MoveScenarioUpErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  ScenarioCannotMoveUp = 20060,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'MoveScenarioUp'

export const moveScenarioUp = async (
  params: MoveScenarioUpParams,
  options: MoveScenarioUpOptions,
): Promise<MoveScenarioUpResult> =>
  callKetalMethod<MoveScenarioUpParams, MoveScenarioUpResult>(method, params, options)
