import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'
import type { UserListOutput } from '../outputs'

export interface SearchUsersParams {
  search: string
}

export interface SearchUsersOptions extends CallKetalMethodOptions {
  authorization: string
}

export type SearchUsersResult = UserListOutput

export enum SearchUsersErrorCode {
  AccessDenied = -32001,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'SearchUsers'

export const searchUsers = async (
  params: SearchUsersParams,
  options: SearchUsersOptions,
): Promise<SearchUsersResult> =>
  callKetalMethod<SearchUsersParams, SearchUsersResult>(method, params, options)
