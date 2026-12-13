import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface UnlinkIssueParams {
  featureId: string
  issueId: string
}

export interface UnlinkIssueOptions extends CallKetalMethodOptions {
  authorization: string
}

export type UnlinkIssueResult = FeatureDetailedOutput

export enum UnlinkIssueErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  IssueNotFound = 20055,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'UnlinkIssue'

export const unlinkIssue = async (
  params: UnlinkIssueParams,
  options: UnlinkIssueOptions,
): Promise<UnlinkIssueResult> =>
  callKetalMethod<UnlinkIssueParams, UnlinkIssueResult>(method, params, options)
