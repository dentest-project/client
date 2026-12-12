import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface UnarchiveOrganizationParams {
  organizationId: string
}

export interface UnarchiveOrganizationOptions extends CallKetalMethodOptions {
  authorization: string
}

export type UnarchiveOrganizationResult = null

export enum UnarchiveOrganizationErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToAdministrateOrganization = 20013,
  OrganizationNotArchived = 20037,
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'UnarchiveOrganization'

export const unarchiveOrganization = async (
  params: UnarchiveOrganizationParams,
  options: UnarchiveOrganizationOptions,
): Promise<UnarchiveOrganizationResult> =>
  callKetalMethod<UnarchiveOrganizationParams, UnarchiveOrganizationResult>(
    method,
    params,
    options,
  )
