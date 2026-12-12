import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface RemoveOrganizationIssueTrackerParams {
  organizationId: string
  issueTracker: 'jira'
}

export interface RemoveOrganizationIssueTrackerOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RemoveOrganizationIssueTrackerResult = null

export enum RemoveOrganizationIssueTrackerErrorCode {
  AccessDenied = -32001,
  OrganizationArchived = 20035,
  UserNotAllowedToAdministrateOrganization = 20013,
  IssueTrackerConfigurationNotFound = 20031,
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RemoveOrganizationIssueTracker'

export const removeOrganizationIssueTracker = async (
  params: RemoveOrganizationIssueTrackerParams,
  options: RemoveOrganizationIssueTrackerOptions,
): Promise<RemoveOrganizationIssueTrackerResult> =>
  callKetalMethod<
    RemoveOrganizationIssueTrackerParams,
    RemoveOrganizationIssueTrackerResult
  >(method, params, options)
