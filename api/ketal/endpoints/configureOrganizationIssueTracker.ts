import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { OrganizationIssueTrackerOutput } from '../outputs'

export interface ConfigureOrganizationIssueTrackerParams {
  organizationId: string
  issueTracker: 'jira'
  apiUrl: string
  userIdentifier: string
  accessToken: string
}

export interface ConfigureOrganizationIssueTrackerOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ConfigureOrganizationIssueTrackerResult =
  OrganizationIssueTrackerOutput

export enum ConfigureOrganizationIssueTrackerErrorCode {
  AccessDenied = -32001,
  OrganizationArchived = 20035,
  UserNotAllowedToAdministrateOrganization = 20013,
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ConfigureOrganizationIssueTracker'

export const configureOrganizationIssueTracker = async (
  params: ConfigureOrganizationIssueTrackerParams,
  options: ConfigureOrganizationIssueTrackerOptions,
): Promise<ConfigureOrganizationIssueTrackerResult> =>
  callKetalMethod<
    ConfigureOrganizationIssueTrackerParams,
    ConfigureOrganizationIssueTrackerResult
  >(method, params, options)
