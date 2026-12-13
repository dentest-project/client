import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface RenameScenarioParams {
  featureId: string
  scenarioId: string
  title: string
}

export interface RenameScenarioOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RenameScenarioResult = FeatureDetailedOutput

export enum RenameScenarioErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  ScenarioNotFound = 20057,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RenameScenario'

export const renameScenario = async (
  params: RenameScenarioParams,
  options: RenameScenarioOptions,
): Promise<RenameScenarioResult> =>
  callKetalMethod<RenameScenarioParams, RenameScenarioResult>(method, params, options)
