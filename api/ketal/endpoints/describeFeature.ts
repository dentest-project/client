import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface DescribeFeatureParams {
  featureId: string
  description: string
}

export interface DescribeFeatureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DescribeFeatureResult = FeatureDetailedOutput

export enum DescribeFeatureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DescribeFeature'

export const describeFeature = async (
  params: DescribeFeatureParams,
  options: DescribeFeatureOptions,
): Promise<DescribeFeatureResult> =>
  callKetalMethod<DescribeFeatureParams, DescribeFeatureResult>(method, params, options)
