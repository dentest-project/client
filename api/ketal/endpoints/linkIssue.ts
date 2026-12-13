import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { FeatureDetailedOutput } from '../outputs'

export interface LinkIssueParams {
  featureId: string
  issueTracker: 'jira'
  link: string
}

export interface LinkIssueOptions extends CallKetalMethodOptions {
  authorization: string
}

export type LinkIssueResult = FeatureDetailedOutput

export enum LinkIssueErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  FeatureNotDraft = 20049,
  IssueAlreadyLinked = 20054,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'LinkIssue'

export const linkIssue = async (
  params: LinkIssueParams,
  options: LinkIssueOptions,
): Promise<LinkIssueResult> =>
  callKetalMethod<LinkIssueParams, LinkIssueResult>(method, params, options)
