import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface DeleteOrganizationParams {
  organizationId: string
}

export interface DeleteOrganizationOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DeleteOrganizationResult = null

export enum DeleteOrganizationErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToAdministrateOrganization = 20013,
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DeleteOrganization'

export const deleteOrganization = async (
  params: DeleteOrganizationParams,
  options: DeleteOrganizationOptions,
): Promise<DeleteOrganizationResult> =>
  callKetalMethod<DeleteOrganizationParams, DeleteOrganizationResult>(
    method,
    params,
    options,
  )
