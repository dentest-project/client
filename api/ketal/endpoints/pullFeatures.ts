import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { PulledFeatureOutput } from '../outputs'

export interface PullFeaturesParams {
  pullToken: string
  inlineParameterWrapper?: string
}

export type PullFeaturesOptions = CallKetalMethodOptions

export type PullFeaturesResult = Array<PulledFeatureOutput>

export enum PullFeaturesErrorCode {
  InvalidPullToken = 20070,
  UserNotAllowedToPullProject = 20021,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'PullFeatures'

export const pullFeatures = async (
  params: PullFeaturesParams,
  options: PullFeaturesOptions,
): Promise<PullFeaturesResult> =>
  callKetalMethod<PullFeaturesParams, PullFeaturesResult>(method, params, options)
