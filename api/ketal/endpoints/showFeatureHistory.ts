import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureHistoryOutput } from '../outputs'

export interface ShowFeatureHistoryParams {
  featureId: string
}

export type ShowFeatureHistoryOptions = CallKetalMethodOptions

export type ShowFeatureHistoryResult = FeatureHistoryOutput

export enum ShowFeatureHistoryErrorCode {
  UserNotAllowedToReadProject = 20017,
  FeatureNotFound = 20016,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ShowFeatureHistory'

export const showFeatureHistory = async (
  params: ShowFeatureHistoryParams,
  options: ShowFeatureHistoryOptions,
): Promise<ShowFeatureHistoryResult> =>
  callKetalMethod<ShowFeatureHistoryParams, ShowFeatureHistoryResult>(
    method,
    params,
    options,
  )
