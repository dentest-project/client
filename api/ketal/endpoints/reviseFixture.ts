import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { DomainFixtureOutput } from '../outputs'

export interface ReviseFixtureParams {
  fixtureId: string
  entityId: string
  name: string
  propertyValues?: Array<PropertyValueInput>
  associationValues?: Array<AssociationValueInput>
}

export interface ReviseFixtureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type ReviseFixtureResult = DomainFixtureOutput

export enum ReviseFixtureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  InvalidDomainFixture = 20047,
  DomainFixtureAlreadyExists = 20046,
  DomainEntityNotFound = 20041,
  DomainFixtureNotFound = 20045,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ReviseFixture'

export const reviseFixture = async (
  params: ReviseFixtureParams,
  options: ReviseFixtureOptions,
): Promise<ReviseFixtureResult> =>
  callKetalMethod<ReviseFixtureParams, ReviseFixtureResult>(
    method,
    params,
    options,
  )
