import { KetalJsonRpcError } from './errors'
import { ketalUrlOf } from './jsonRpc'
import type { FeatureDetailedOutput } from './outputs'

export interface FeatureNews {
  event: string
  authorId: string | null
  feature: FeatureDetailedOutput
}

export interface FollowFeatureHandlers {
  onNews: (news: FeatureNews) => void
  onUnfollowed: (error: KetalJsonRpcError) => void
}

const FIRST_RETRY_DELAY = 1000
const LONGEST_RETRY_DELAY = 30000

interface ServerSentEvent {
  event: string
  data: string
}

const parseEvent = (block: string): ServerSentEvent | null => {
  let event = 'message'
  const data: string[] = []

  for (const line of block.split('\n')) {
    if (line.startsWith('event:')) {
      event = line.slice(6).trim()
    } else if (line.startsWith('data:')) {
      data.push(line.slice(5).replace(/^ /, ''))
    }
  }

  return data.length > 0 ? { event, data: data.join('\n') } : null
}

const errorOf = (value: unknown): KetalJsonRpcError => {
  const error = (value ?? {}) as {
    code?: unknown
    message?: unknown
    data?: unknown
  }

  return new KetalJsonRpcError(
    typeof error.message === 'string' ? error.message : 'UnexpectedError',
    typeof error.code === 'number' ? error.code : 20009,
    error.data,
  )
}

const readNews = async (
  body: ReadableStream<Uint8Array>,
  handlers: FollowFeatureHandlers,
): Promise<boolean> => {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffered = ''

  while (true) {
    const { done, value } = await reader.read()

    if (done) {
      return false
    }

    buffered = (buffered + decoder.decode(value, { stream: true })).replace(
      /\r\n?/g,
      '\n',
    )
    let end = buffered.indexOf('\n\n')

    while (end >= 0) {
      const received = parseEvent(buffered.slice(0, end))
      buffered = buffered.slice(end + 2)
      end = buffered.indexOf('\n\n')

      if (!received) {
        continue
      }

      const data = JSON.parse(received.data)

      if (received.event === 'Unfollowed') {
        handlers.onUnfollowed(errorOf(data.error))
        await reader.cancel()

        return true
      }

      handlers.onNews({
        event: received.event,
        authorId: data.authorId ?? null,
        feature: data.feature,
      })
    }
  }
}

const wait = (delay: number) =>
  new Promise((resolve) => setTimeout(resolve, delay))

export const followFeature = (
  featureId: string,
  authorization: string | null,
  handlers: FollowFeatureHandlers,
): (() => void) => {
  const controller = new AbortController()
  let stopped = false
  let delay = FIRST_RETRY_DELAY

  const follow = async () => {
    while (!stopped) {
      try {
        const response = await fetch(
          ketalUrlOf(`/features/${featureId}/changes`),
          {
            headers: {
              Accept: 'text/event-stream',
              ...(authorization ? { Authorization: authorization } : {}),
            },
            signal: controller.signal,
          },
        )

        if (response.status >= 400 && response.status < 500) {
          handlers.onUnfollowed(
            errorOf(await response.json().catch(() => null)),
          )

          return
        }

        if (response.ok && response.body) {
          delay = FIRST_RETRY_DELAY

          if (await readNews(response.body, handlers)) {
            return
          }
        }
      } catch {
        if (stopped) {
          return
        }
      }

      await wait(delay)
      delay = Math.min(delay * 2, LONGEST_RETRY_DELAY)
    }
  }

  follow()

  return () => {
    stopped = true
    controller.abort()
  }
}
