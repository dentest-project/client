import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { UserListOutput } from '../outputs'

export interface SearchOrganizationMembersParams {
  organizationId: string
  search: string
}

export interface SearchOrganizationMembersOptions extends CallKetalMethodOptions {
  authorization: string
}

export type SearchOrganizationMembersResult = UserListOutput

export enum SearchOrganizationMembersErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToAdministrateOrganization = 20013,
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'SearchOrganizationMembers'

export const searchOrganizationMembers = async (
  params: SearchOrganizationMembersParams,
  options: SearchOrganizationMembersOptions,
): Promise<SearchOrganizationMembersResult> =>
  callKetalMethod<
    SearchOrganizationMembersParams,
    SearchOrganizationMembersResult
  >(method, params, options)
