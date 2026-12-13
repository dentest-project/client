import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureSummaryOutput } from '../outputs'

export interface ListProjectFeaturesWithBackgroundParams {
  projectId: string
}

export interface ListProjectFeaturesWithBackgroundOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ListProjectFeaturesWithBackgroundResult = Array<FeatureSummaryOutput>

export enum ListProjectFeaturesWithBackgroundErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToWriteInProject = 20018,
  ProjectNotFound = 20014,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ListProjectFeaturesWithBackground'

export const listProjectFeaturesWithBackground = async (
  params: ListProjectFeaturesWithBackgroundParams,
  options: ListProjectFeaturesWithBackgroundOptions,
): Promise<ListProjectFeaturesWithBackgroundResult> =>
  callKetalMethod<ListProjectFeaturesWithBackgroundParams, ListProjectFeaturesWithBackgroundResult>(method, params, options)
