import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface AddScenarioParams {
  featureId: string
  title: string
}

export interface AddScenarioOptions extends CallKetalMethodOptions {
  authorization: string
}

export type AddScenarioResult = FeatureDetailedOutput

export enum AddScenarioErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'AddScenario'

export const addScenario = async (
  params: AddScenarioParams,
  options: AddScenarioOptions,
): Promise<AddScenarioResult> =>
  callKetalMethod<AddScenarioParams, AddScenarioResult>(method, params, options)
