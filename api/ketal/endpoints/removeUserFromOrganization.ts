import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface RemoveUserFromOrganizationParams {
  organizationId: string
  userId: string
}

export interface RemoveUserFromOrganizationOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RemoveUserFromOrganizationResult = null

export enum RemoveUserFromOrganizationErrorCode {
  AccessDenied = -32001,
  OrganizationArchived = 20035,
  OrganizationNeedsAnAdministrator = 20033,
  UserNotAllowedToAdministrateOrganization = 20013,
  UserNotPartOfOrganization = 20026,
  OrganizationNotFound = 20011,
  UserNotFound = 20007,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RemoveUserFromOrganization'

export const removeUserFromOrganization = async (
  params: RemoveUserFromOrganizationParams,
  options: RemoveUserFromOrganizationOptions,
): Promise<RemoveUserFromOrganizationResult> =>
  callKetalMethod<
    RemoveUserFromOrganizationParams,
    RemoveUserFromOrganizationResult
  >(method, params, options)
