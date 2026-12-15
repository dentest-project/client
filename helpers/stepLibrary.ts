import type { InjectionKey, Ref } from 'vue'
import { type Step, StepType } from '~/types'

export interface StepLibrary {
  steps: Ref<Step[]>
  load: () => Promise<void>
  create: (sentence?: string) => void
  update: (step: Step) => void
}

export const stepLibraryKey: InjectionKey<StepLibrary> = Symbol('stepLibrary')

export const useStepLibrary = (): StepLibrary => {
  const library = inject(stepLibraryKey)

  if (!library) {
    throw new Error('The step library is only available inside a feature page')
  }

  return library
}

export const stepTypes = [StepType.Given, StepType.When, StepType.Then]

export const keywordOf = (word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()

export const sentenceOf = (step: Step) => step.parts.map((part) => part.content.trim()).join(' ')

export const stepsMatching = (steps: Step[], query: string) => {
  const words = query.toLowerCase().split(/\s+/).filter((word) => word !== '')

  return steps
    .filter((step) => {
      const sentence = `${step.type} ${sentenceOf(step)} ${step.tags.map((tag) => tag.name).join(' ')}`.toLowerCase()

      return words.every((word) => sentence.includes(word))
    })
    .sort((a, b) => sentenceOf(a).localeCompare(sentenceOf(b), undefined, { sensitivity: 'base' }))
}
