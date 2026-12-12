import { callKetalMethod } from '../jsonRpc'
import type { CallKetalMethodOptions } from '../jsonRpc'

export interface DeleteFeatureParams {
  featureId: string
}

export interface DeleteFeatureOptions extends CallKetalMethodOptions {
  authorization: string
}

export type DeleteFeatureResult = null

export enum DeleteFeatureErrorCode {
  AccessDenied = -32001,
  ProjectArchived = 20034,
  UserNotAllowedToWriteInProject = 20018,
  FeatureNotFound = 20016,
  GatewayError = 20002,
  UnexpectedError = 20009,
}

const method = 'DeleteFeature'

export const deleteFeature = async (
  params: DeleteFeatureParams,
  options: DeleteFeatureOptions,
): Promise<DeleteFeatureResult> =>
  callKetalMethod<DeleteFeatureParams, DeleteFeatureResult>(
    method,
    params,
    options,
  )
