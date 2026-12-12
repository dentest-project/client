import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { OrganizationMemberListOutput } from '../outputs'

export interface ListOrganizationMembersParams {
  organizationId: string
}

export interface ListOrganizationMembersOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ListOrganizationMembersResult = OrganizationMemberListOutput

export enum ListOrganizationMembersErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToAdministrateOrganization = 20013,
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ListOrganizationMembers'

export const listOrganizationMembers = async (
  params: ListOrganizationMembersParams,
  options: ListOrganizationMembersOptions,
): Promise<ListOrganizationMembersResult> =>
  callKetalMethod<ListOrganizationMembersParams, ListOrganizationMembersResult>(
    method,
    params,
    options,
  )
