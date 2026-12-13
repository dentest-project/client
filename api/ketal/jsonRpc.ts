import axios from 'axios'
import { KetalJsonRpcError, KetalTransportError } from './errors'
import type {
  JsonRpcFailureResponse,
  JsonRpcMethodCall,
  JsonRpcRequest,
  JsonRpcSuccessResponse,
} from './types'

const JSON_RPC_VERSION = '2.0'
let ketalBaseUrl = ''

export interface CallKetalMethodOptions {
  authorization?: string
  baseUrl?: string
}

export const setKetalBaseUrl = (value: string) => {
  ketalBaseUrl = value
}

export const ketalUrlOf = (path: string): string =>
  `${ketalBaseUrl.replace(/\/rpc\/?$/, '')}${path}`

const createRequestId = (): string => {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object'

const isJsonRpcSuccessResponse = <TResult>(
  value: unknown,
): value is JsonRpcSuccessResponse<TResult> =>
  isRecord(value) &&
  value.jsonrpc === JSON_RPC_VERSION &&
  'result' in value &&
  !('error' in value)

const isJsonRpcFailureResponse = (
  value: unknown,
): value is JsonRpcFailureResponse =>
  isRecord(value) &&
  value.jsonrpc === JSON_RPC_VERSION &&
  !('result' in value) &&
  isRecord(value.error) &&
  typeof value.error.code === 'number' &&
  typeof value.error.message === 'string'

const assertMatchingResponseId = (
  requestId: string,
  responseId: JsonRpcSuccessResponse<unknown>['id'],
): void => {
  if (responseId !== requestId) {
    throw new KetalTransportError(
      'Ketal returned a JSON-RPC response for another request',
    )
  }
}

const createRequest = <TParams extends object | undefined>(
  method: string,
  params: TParams,
): JsonRpcRequest<TParams> => ({
  jsonrpc: JSON_RPC_VERSION,
  id: createRequestId(),
  method,
  ...(params === undefined ? {} : { params }),
})

const sendRequest = async (
  request:
    | JsonRpcRequest<object | undefined>
    | JsonRpcRequest<object | undefined>[],
  options: CallKetalMethodOptions,
): Promise<unknown> => {
  try {
    const response = await axios.post<unknown>(
      options.baseUrl ?? ketalBaseUrl,
      request,
      {
        headers: {
          'Content-Type': 'application/json',
          ...(options.authorization
            ? { Authorization: options.authorization }
            : {}),
        },
      },
    )

    return response.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new KetalTransportError(
        error.message,
        error.response?.status ?? 502,
        error,
      )
    }

    throw error
  }
}

const readResponse = <TResult>(
  response: unknown,
  requestId: string,
): TResult => {
  if (isJsonRpcFailureResponse(response)) {
    assertMatchingResponseId(requestId, response.id)
    const { error } = response

    throw new KetalJsonRpcError(error.message, error.code, error.data)
  }

  if (!isJsonRpcSuccessResponse<TResult>(response)) {
    throw new KetalTransportError('Ketal returned an invalid JSON-RPC response')
  }

  assertMatchingResponseId(requestId, response.id)

  return response.result
}

export const callKetalMethod = async <
  TParams extends object | undefined,
  TResult,
>(
  method: string,
  params: TParams,
  options: CallKetalMethodOptions = {},
): Promise<TResult> => {
  const request = createRequest(method, params)
  const response = await sendRequest(request, options)

  return readResponse<TResult>(response, request.id)
}

export const callKetalBatch = async <TResults extends unknown[]>(
  calls: { [Index in keyof TResults]: JsonRpcMethodCall },
  options: CallKetalMethodOptions = {},
): Promise<TResults> => {
  if (calls.length === 0) {
    throw new KetalTransportError(
      'A Ketal batch must contain at least one request',
    )
  }

  const requests = calls.map(({ method, params }) =>
    createRequest(method, params),
  )
  const responses = await sendRequest(requests, options)

  if (!Array.isArray(responses)) {
    if (isJsonRpcFailureResponse(responses) && responses.id === null) {
      const { error } = responses
      throw new KetalJsonRpcError(error.message, error.code, error.data)
    }

    throw new KetalTransportError(
      'Ketal returned an invalid JSON-RPC batch response',
    )
  }

  if (responses.length !== requests.length) {
    throw new KetalTransportError(
      'Ketal returned an incomplete JSON-RPC batch response',
    )
  }

  const requestIds = new Set(requests.map(({ id }) => id))
  const responsesById = new Map<string, unknown>()

  for (const response of responses) {
    if (
      !isJsonRpcSuccessResponse(response) &&
      !isJsonRpcFailureResponse(response)
    ) {
      throw new KetalTransportError(
        'Ketal returned an invalid JSON-RPC batch response',
      )
    }

    if (
      typeof response.id !== 'string' ||
      !requestIds.has(response.id) ||
      responsesById.has(response.id)
    ) {
      throw new KetalTransportError(
        'Ketal returned an unexpected or duplicate JSON-RPC response ID',
      )
    }

    responsesById.set(response.id, response)
  }

  return requests.map(({ id }) =>
    readResponse(responsesById.get(id), id),
  ) as TResults
}
