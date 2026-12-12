import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface LeaveOrganizationParams {
  organizationId: string
}

export interface LeaveOrganizationOptions extends CallKetalMethodOptions {
  authorization: string
}

export type LeaveOrganizationResult = null

export enum LeaveOrganizationErrorCode {
  AccessDenied = -32001,
  OrganizationNeedsAnAdministrator = 20033,
  UserNotPartOfOrganization = 20026,
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'LeaveOrganization'

export const leaveOrganization = async (
  params: LeaveOrganizationParams,
  options: LeaveOrganizationOptions,
): Promise<LeaveOrganizationResult> =>
  callKetalMethod<LeaveOrganizationParams, LeaveOrganizationResult>(
    method,
    params,
    options,
  )
