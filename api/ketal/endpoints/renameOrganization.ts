import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { OrganizationDetailedOutput } from '../outputs'

export interface RenameOrganizationParams {
  organizationId: string
  name: string
}

export interface RenameOrganizationOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RenameOrganizationResult = OrganizationDetailedOutput

export enum RenameOrganizationErrorCode {
  AccessDenied = -32001,
  OrganizationArchived = 20035,
  UserNotAllowedToAdministrateOrganization = 20013,
  OrganizationAlreadyExists = 20010,
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RenameOrganization'

export const renameOrganization = async (
  params: RenameOrganizationParams,
  options: RenameOrganizationOptions,
): Promise<RenameOrganizationResult> =>
  callKetalMethod<RenameOrganizationParams, RenameOrganizationResult>(
    method,
    params,
    options,
  )
