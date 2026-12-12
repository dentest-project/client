import type { StepPartInput, StepTableColumn } from '~/api/ketal'
import type { StepPart, TableStepParamTemplate } from '~/types'

const toStepPartInput = (part: StepPart, keepId: boolean): StepPartInput => ({
  ...(keepId ? { id: part.id } : {}),
  type: part.type,
  content: part.content,
  strategy: part.strategy ?? null,
  choices: part.choices ?? null,
  fakeDataType: part.fakeDataType ?? null,
})

const toStepTableColumns = (
  template: TableStepParamTemplate | null | undefined,
): StepTableColumn[] | null =>
  template
    ? template.map((column) => ({
        header: column.header,
        strategy: column.strategy,
        ...(column.choices ? { choices: column.choices } : {}),
        ...(column.fakeDataType ? { fakeDataType: column.fakeDataType } : {}),
      }))
    : null

export { toStepPartInput, toStepTableColumns }
