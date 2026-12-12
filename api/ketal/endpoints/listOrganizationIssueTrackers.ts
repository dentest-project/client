import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { OrganizationIssueTrackerListOutput } from '../outputs'

export interface ListOrganizationIssueTrackersParams {
  organizationId: string
}

export interface ListOrganizationIssueTrackersOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ListOrganizationIssueTrackersResult =
  OrganizationIssueTrackerListOutput

export enum ListOrganizationIssueTrackersErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToAdministrateOrganization = 20013,
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ListOrganizationIssueTrackers'

export const listOrganizationIssueTrackers = async (
  params: ListOrganizationIssueTrackersParams,
  options: ListOrganizationIssueTrackersOptions,
): Promise<ListOrganizationIssueTrackersResult> =>
  callKetalMethod<
    ListOrganizationIssueTrackersParams,
    ListOrganizationIssueTrackersResult
  >(method, params, options)
