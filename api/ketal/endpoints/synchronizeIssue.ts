import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface SynchronizeIssueParams {
  featureId: string
  issueId: string
}

export interface SynchronizeIssueOptions extends CallKetalMethodOptions {
  authorization: string
}

export type SynchronizeIssueResult = null

export enum SynchronizeIssueErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  IssueNotFound = 20055,
  IssueTrackerConfigurationNotFound = 20031,
  IssueSynchronizationFailed = 20071,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'SynchronizeIssue'

export const synchronizeIssue = async (
  params: SynchronizeIssueParams,
  options: SynchronizeIssueOptions,
): Promise<SynchronizeIssueResult> =>
  callKetalMethod<SynchronizeIssueParams, SynchronizeIssueResult>(method, params, options)
