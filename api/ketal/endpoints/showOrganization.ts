import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { OrganizationOverviewOutput } from '../outputs'

export interface ShowOrganizationParams {
  organizationSlug: string
}

export type ShowOrganizationOptions = CallKetalMethodOptions

export type ShowOrganizationResult = OrganizationOverviewOutput

export enum ShowOrganizationErrorCode {
  OrganizationNotFound = 20011,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ShowOrganization'

export const showOrganization = async (
  params: ShowOrganizationParams,
  options: ShowOrganizationOptions,
): Promise<ShowOrganizationResult> =>
  callKetalMethod<ShowOrganizationParams, ShowOrganizationResult>(
    method,
    params,
    options,
  )
