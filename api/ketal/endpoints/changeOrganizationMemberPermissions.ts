import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { OrganizationMemberOutput } from '../outputs'

export interface ChangeOrganizationMemberPermissionsParams {
  organizationId: string
  userId: string
  permissions: Array<'admin' | 'project_create' | 'project_write' | 'read'>
}

export interface ChangeOrganizationMemberPermissionsOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ChangeOrganizationMemberPermissionsResult = OrganizationMemberOutput

export enum ChangeOrganizationMemberPermissionsErrorCode {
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

const method = 'ChangeOrganizationMemberPermissions'

export const changeOrganizationMemberPermissions = async (
  params: ChangeOrganizationMemberPermissionsParams,
  options: ChangeOrganizationMemberPermissionsOptions,
): Promise<ChangeOrganizationMemberPermissionsResult> =>
  callKetalMethod<
    ChangeOrganizationMemberPermissionsParams,
    ChangeOrganizationMemberPermissionsResult
  >(method, params, options)
