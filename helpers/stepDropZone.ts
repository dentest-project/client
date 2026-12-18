import { useStepStore } from '~/store/step'
import type { Step } from '~/types'

export const useStepDropZone = (onStepDropped: (step: Step) => void, accepts: () => boolean = () => true) => {
  const { getMovingStep } = useStepStore()
  const draggedOver = ref(false)

  const highlighted = computed(() => draggedOver.value && accepts() && getMovingStep() !== undefined)

  const onDragOver = () => {
    draggedOver.value = true
  }

  const onDragLeave = (event: DragEvent) => {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) {
      draggedOver.value = false
    }
  }

  const onDrop = () => {
    draggedOver.value = false

    const droppedStep = getMovingStep()

    if (droppedStep && accepts()) {
      onStepDropped(droppedStep)
    }
  }

  return { highlighted, onDragOver, onDragLeave, onDrop }
}
