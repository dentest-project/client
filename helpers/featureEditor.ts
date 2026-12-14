import type { InjectionKey } from 'vue'
import type { FeatureDetailedOutput } from '~/api/ketal'
import { SaveStatus } from '~/types'

export type FeatureChange = (featureId: string) => Promise<FeatureDetailedOutput>

export interface FeatureEditor {
  featureId: () => string
  apply: (change: FeatureChange) => Promise<void>
  applyLater: (key: string, change: FeatureChange, delay?: number) => void
}

interface FeatureEditorOptions {
  featureId: () => string
  onStatus: (status: SaveStatus) => void
  onSaved: (feature: FeatureDetailedOutput) => void
  onFailed: (error: unknown) => void
}

const TYPING_DELAY = 1500

export const featureEditorKey: InjectionKey<FeatureEditor> = Symbol('featureEditor')

export const useFeatureEditor = (): FeatureEditor => {
  const editor = inject(featureEditorKey)

  if (!editor) {
    throw new Error('The feature editor is only available inside a feature page')
  }

  return editor
}

export const createFeatureEditor = (options: FeatureEditorOptions): FeatureEditor => {
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  let queue: Promise<void> = Promise.resolve()
  let running = 0
  let latest: FeatureDetailedOutput | null = null
  let failed = false

  const settle = () => {
    if (timers.size > 0) {
      options.onStatus(SaveStatus.NotSaved)

      return
    }

    if (running > 0) {
      return
    }

    if (latest && !failed) {
      options.onSaved(latest)
    }

    latest = null
    failed = false
    options.onStatus(SaveStatus.Saved)
  }

  const apply = (change: FeatureChange): Promise<void> => {
    running += 1
    options.onStatus(SaveStatus.Saving)
    queue = queue.then(async () => {
      try {
        latest = await change(options.featureId())
      } catch (error) {
        failed = true
        options.onFailed(error)
      } finally {
        running -= 1
        settle()
      }
    })

    return queue
  }

  const applyLater = (key: string, change: FeatureChange, delay = TYPING_DELAY) => {
    const timer = timers.get(key)

    if (timer) {
      clearTimeout(timer)
    }

    timers.set(key, setTimeout(() => {
      timers.delete(key)
      apply(change)
    }, delay))
    options.onStatus(SaveStatus.NotSaved)
  }

  return { featureId: options.featureId, apply, applyLater }
}

interface TagChanges {
  tag: (featureId: string, tagId: string) => Promise<FeatureDetailedOutput>
  untag: (featureId: string, tagId: string) => Promise<FeatureDetailedOutput>
}

export const applyTagChanges = (
  editor: FeatureEditor,
  before: { id: string }[],
  after: { id: string }[],
  { tag, untag }: TagChanges,
) => {
  after
    .filter((chosen) => !before.some((current) => current.id === chosen.id))
    .forEach((chosen) => editor.apply((featureId) => tag(featureId, chosen.id)))
  before
    .filter((current) => !after.some((chosen) => chosen.id === current.id))
    .forEach((current) => editor.apply((featureId) => untag(featureId, current.id)))
}
