import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface DeleteDomainEntityParams {
  domainEntityId: string
}

export interface DeleteDomainEntityOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DeleteDomainEntityResult = null

export enum DeleteDomainEntityErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  DomainEntityNotFound = 20041,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DeleteDomainEntity'

export const deleteDomainEntity = async (
  params: DeleteDomainEntityParams,
  options: DeleteDomainEntityOptions,
): Promise<DeleteDomainEntityResult> =>
  callKetalMethod<DeleteDomainEntityParams, DeleteDomainEntityResult>(
    method,
    params,
    options,
  )
