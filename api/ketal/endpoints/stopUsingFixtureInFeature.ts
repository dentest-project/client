import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface StopUsingFixtureInFeatureParams {
  featureId: string
  fixtureId: string
}

export interface StopUsingFixtureInFeatureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type StopUsingFixtureInFeatureResult = FeatureDetailedOutput

export enum StopUsingFixtureInFeatureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  FixtureNotUsedInFeature = 20092,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'StopUsingFixtureInFeature'

export const stopUsingFixtureInFeature = async (
  params: StopUsingFixtureInFeatureParams,
  options: StopUsingFixtureInFeatureOptions,
): Promise<StopUsingFixtureInFeatureResult> =>
  callKetalMethod<StopUsingFixtureInFeatureParams, StopUsingFixtureInFeatureResult>(method, params, options)
