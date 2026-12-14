import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface UseFixtureInFeatureParams {
  featureId: string
  fixtureId: string
}

export interface UseFixtureInFeatureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type UseFixtureInFeatureResult = FeatureDetailedOutput

export enum UseFixtureInFeatureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  DomainFixtureNotFound = 20045,
  FixtureAlreadyUsedInFeature = 20093,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'UseFixtureInFeature'

export const useFixtureInFeature = async (
  params: UseFixtureInFeatureParams,
  options: UseFixtureInFeatureOptions,
): Promise<UseFixtureInFeatureResult> =>
  callKetalMethod<UseFixtureInFeatureParams, UseFixtureInFeatureResult>(method, params, options)
