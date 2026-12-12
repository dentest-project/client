import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { DomainEntityOutput } from '../outputs'

export interface RemodelDomainEntityParams {
  domainEntityId: string
  name: string
  description?: string | null
  properties?: Array<DomainPropertyInput>
  associations?: Array<DomainAssociationInput>
}

export interface RemodelDomainEntityOptions extends CallKetalMethodOptions {
  authorization: string
}

export type RemodelDomainEntityResult = DomainEntityOutput

export enum RemodelDomainEntityErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  InvalidDomainEntity = 20043,
  IncompatibleDomainSchema = 20044,
  DomainEntityAlreadyExists = 20042,
  DomainEntityNotFound = 20041,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'RemodelDomainEntity'

export const remodelDomainEntity = async (
  params: RemodelDomainEntityParams,
  options: RemodelDomainEntityOptions,
): Promise<RemodelDomainEntityResult> =>
  callKetalMethod<RemodelDomainEntityParams, RemodelDomainEntityResult>(
    method,
    params,
    options,
  )
