import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface ShowFeatureParams {
  featureId: string
}

export type ShowFeatureOptions = CallKetalMethodOptions

export type ShowFeatureResult = FeatureDetailedOutput

export enum ShowFeatureErrorCode {
  UserNotAllowedToReadProject = 20017,
  FeatureNotFound = 20016,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ShowFeature'

export const showFeature = async (
  params: ShowFeatureParams,
  options: ShowFeatureOptions,
): Promise<ShowFeatureResult> =>
  callKetalMethod<ShowFeatureParams, ShowFeatureResult>(method, params, options)
