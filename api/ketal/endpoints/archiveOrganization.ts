import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface ArchiveOrganizationParams {
  organizationId: string
}

export interface ArchiveOrganizationOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ArchiveOrganizationResult = null

export enum ArchiveOrganizationErrorCode {
  AccessDenied = -32001,
  UserNotAllowedToAdministrateOrganization = 20013,
  OrganizationArchived = 20035,
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ArchiveOrganization'

export const archiveOrganization = async (
  params: ArchiveOrganizationParams,
  options: ArchiveOrganizationOptions,
): Promise<ArchiveOrganizationResult> =>
  callKetalMethod<ArchiveOrganizationParams, ArchiveOrganizationResult>(
    method,
    params,
    options,
  )
