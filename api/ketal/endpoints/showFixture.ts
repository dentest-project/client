import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { DomainFixtureOutput } from '../outputs'

export interface ShowFixtureParams {
  fixtureId: string
}

export type ShowFixtureOptions = CallKetalMethodOptions

export type ShowFixtureResult = DomainFixtureOutput

export enum ShowFixtureErrorCode {
  UserNotAllowedToReadProject = 20017,
  DomainFixtureNotFound = 20045,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'ShowFixture'

export const showFixture = async (
  params: ShowFixtureParams,
  options: ShowFixtureOptions,
): Promise<ShowFixtureResult> =>
  callKetalMethod<ShowFixtureParams, ShowFixtureResult>(method, params, options)
