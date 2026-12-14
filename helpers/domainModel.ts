import {
  DomainAssociationCardinality,
  DomainPropertyConstraintKind,
  DomainPropertyStringFormat,
  DomainPropertyType,
  type DomainAssociation,
  type DomainEntity,
  type DomainEntityDraft,
  type DomainEntitySummary,
  type DomainProperty,
  type DomainPropertyConstraint
} from '~/types'
import { isKetalJsonRpcError } from '~/api/ketal'
import { isExactDate, isValidDateTime, parseIsoDateTime } from '~/helpers/dateTime'
import type {
  CreateDomainEntityParams,
  DomainAssociationInput,
  DomainPropertyInput,
  RemodelDomainEntityParams
} from '~/api/ketal'

type DomainConstraintValueInput = 'date' | 'datetime' | 'decimal' | 'format' | 'integer' | 'text' | 'time'
type DomainFieldErrors = Record<string, string>
type DomainViolation = {
  message: string,
  propertyPath: string
}

const domainRelationQuantityOptions = [
  {
    label: 'exactly one',
    value: DomainAssociationCardinality.One
  },
  {
    label: 'at most one',
    value: DomainAssociationCardinality.EventuallyOne
  },
  {
    label: 'any number of',
    value: DomainAssociationCardinality.Many
  }
]

const domainAssociationCardinalityOptions = [
  {
    label: 'One (1)',
    value: DomainAssociationCardinality.One
  },
  {
    label: 'Maybe one (0..1)',
    value: DomainAssociationCardinality.EventuallyOne
  },
  {
    label: 'Many (*)',
    value: DomainAssociationCardinality.Many
  }
]

const domainPropertyTypeOptions = [
  {
    label: 'Boolean',
    value: DomainPropertyType.Boolean
  },
  {
    label: 'Date',
    value: DomainPropertyType.Date
  },
  {
    label: 'Datetime',
    value: DomainPropertyType.Datetime
  },
  {
    label: 'Decimal',
    value: DomainPropertyType.Decimal
  },
  {
    label: 'Integer',
    value: DomainPropertyType.Integer
  },
  {
    label: 'String',
    value: DomainPropertyType.String
  },
  {
    label: 'Text',
    value: DomainPropertyType.Text
  },
  {
    label: 'Time',
    value: DomainPropertyType.Time
  },
  {
    label: 'UUID',
    value: DomainPropertyType.UUID
  }
]

const domainPropertyStringFormatOptions = [
  {
    label: 'Country code',
    value: DomainPropertyStringFormat.CountryCode
  },
  {
    label: 'Email',
    value: DomainPropertyStringFormat.Email
  },
  {
    label: 'IPv4',
    value: DomainPropertyStringFormat.Ipv4
  },
  {
    label: 'IPv6',
    value: DomainPropertyStringFormat.Ipv6
  },
  {
    label: 'Phone',
    value: DomainPropertyStringFormat.Phone
  },
  {
    label: 'Slug',
    value: DomainPropertyStringFormat.Slug
  },
  {
    label: 'URI',
    value: DomainPropertyStringFormat.Uri
  },
  {
    label: 'URL',
    value: DomainPropertyStringFormat.Url
  },
  {
    label: 'UUID',
    value: DomainPropertyStringFormat.UUID
  }
]

const allowedConstraintKindsByPropertyType = {
  [DomainPropertyType.Boolean]: [],
  [DomainPropertyType.Date]: [DomainPropertyConstraintKind.Min, DomainPropertyConstraintKind.Max],
  [DomainPropertyType.Datetime]: [DomainPropertyConstraintKind.Min, DomainPropertyConstraintKind.Max],
  [DomainPropertyType.Decimal]: [
    DomainPropertyConstraintKind.Min,
    DomainPropertyConstraintKind.Max,
    DomainPropertyConstraintKind.Precision,
    DomainPropertyConstraintKind.Scale
  ],
  [DomainPropertyType.Integer]: [DomainPropertyConstraintKind.Min, DomainPropertyConstraintKind.Max],
  [DomainPropertyType.String]: [
    DomainPropertyConstraintKind.Format,
    DomainPropertyConstraintKind.MaxLength,
    DomainPropertyConstraintKind.MinLength,
    DomainPropertyConstraintKind.Pattern
  ],
  [DomainPropertyType.Text]: [
    DomainPropertyConstraintKind.Format,
    DomainPropertyConstraintKind.MaxLength,
    DomainPropertyConstraintKind.MinLength,
    DomainPropertyConstraintKind.Pattern
  ],
  [DomainPropertyType.Time]: [DomainPropertyConstraintKind.Min, DomainPropertyConstraintKind.Max],
  [DomainPropertyType.UUID]: []
} satisfies Record<DomainPropertyType, DomainPropertyConstraintKind[]>

const createEmptyDomainEntityDraft = (projectId: string): DomainEntityDraft => ({
  name: '',
  description: '',
  project: {
    id: projectId
  },
  properties: [],
  associations: [],
  targetAssociations: []
})

const createEmptyDomainProperty = (): DomainProperty => ({
  name: '',
  description: '',
  position: 0,
  type: DomainPropertyType.String,
  nullable: false,
  constraints: []
})

const createEmptyDomainAssociation = (): DomainAssociation => ({
  sourceName: '',
  sourceCardinality: DomainAssociationCardinality.One,
  sourcePosition: 0,
  targetName: '',
  targetCardinality: DomainAssociationCardinality.Many,
  targetPosition: 0,
  description: '',
  sourceEntity: null,
  targetEntity: null
})

const createEmptyDomainPropertyConstraint = (propertyType: DomainPropertyType): DomainPropertyConstraint => {
  const allowedKinds = getAllowedConstraintKinds(propertyType)
  const firstKind = allowedKinds[0]!

  return normalizeDomainPropertyConstraint(
    {
      kind: firstKind,
      stringValue: null,
      integerValue: null,
      decimalValue: null,
      format: null
    },
    propertyType
  )
}

const getAllowedConstraintKinds = (propertyType: DomainPropertyType): DomainPropertyConstraintKind[] =>
  allowedConstraintKindsByPropertyType[propertyType]

const getDomainPropertyTypeLabel = (propertyType: DomainPropertyType): string =>
  domainPropertyTypeOptions.find(option => option.value === propertyType)?.label ?? propertyType

const getDomainAssociationCardinalityLabel = (cardinality: DomainAssociationCardinality): string =>
  domainAssociationCardinalityOptions.find(option => option.value === cardinality)?.label ?? cardinality

const getDomainPropertyConstraintLabel = (constraintKind: DomainPropertyConstraintKind): string => ({
  [DomainPropertyConstraintKind.Format]: 'Format',
  [DomainPropertyConstraintKind.Max]: 'Max',
  [DomainPropertyConstraintKind.MaxLength]: 'Max length',
  [DomainPropertyConstraintKind.Min]: 'Min',
  [DomainPropertyConstraintKind.MinLength]: 'Min length',
  [DomainPropertyConstraintKind.Pattern]: 'Pattern',
  [DomainPropertyConstraintKind.Precision]: 'Precision',
  [DomainPropertyConstraintKind.Scale]: 'Scale'
}[constraintKind])

const getDomainConstraintValueInput = (
  propertyType: DomainPropertyType,
  constraintKind: DomainPropertyConstraintKind
): DomainConstraintValueInput | null => {
  switch (constraintKind) {
    case DomainPropertyConstraintKind.Format:
      return 'format'
    case DomainPropertyConstraintKind.MaxLength:
    case DomainPropertyConstraintKind.MinLength:
    case DomainPropertyConstraintKind.Precision:
    case DomainPropertyConstraintKind.Scale:
      return 'integer'
    case DomainPropertyConstraintKind.Pattern:
      return 'text'
    case DomainPropertyConstraintKind.Min:
    case DomainPropertyConstraintKind.Max:
      switch (propertyType) {
        case DomainPropertyType.Date:
          return 'date'
        case DomainPropertyType.Datetime:
          return 'datetime'
        case DomainPropertyType.Decimal:
          return 'decimal'
        case DomainPropertyType.Integer:
          return 'integer'
        case DomainPropertyType.Time:
          return 'time'
        default:
          return null
      }
    default:
      return null
  }
}

const normalizeDomainPropertyConstraint = (
  propertyConstraint: Partial<DomainPropertyConstraint>,
  propertyType: DomainPropertyType
): DomainPropertyConstraint => {
  const allowedKinds = getAllowedConstraintKinds(propertyType)
  const constraintKind = propertyConstraint.kind && allowedKinds.includes(propertyConstraint.kind)
    ? propertyConstraint.kind
    : allowedKinds[0]!
  const valueInput = constraintKind ? getDomainConstraintValueInput(propertyType, constraintKind) : null

  return {
    id: propertyConstraint.id ?? null,
    kind: constraintKind,
    stringValue: ['date', 'datetime', 'text', 'time'].includes(valueInput ?? '')
      ? propertyConstraint.stringValue ?? ''
      : null,
    integerValue: valueInput === 'integer'
      ? (propertyConstraint.integerValue ?? 0)
      : null,
    decimalValue: valueInput === 'decimal'
      ? (propertyConstraint.decimalValue ?? '0')
      : null,
    format: valueInput === 'format'
      ? (propertyConstraint.format ?? domainPropertyStringFormatOptions[0].value)
      : null
  }
}

const normalizeDomainProperty = (
  property: Partial<DomainProperty>,
  position: number
): DomainProperty => {
  const propertyType = property.type ?? DomainPropertyType.String

  return {
    id: property.id ?? null,
    name: property.name ?? '',
    description: property.description ?? '',
    position,
    type: propertyType,
    nullable: property.nullable ?? false,
    constraints: (property.constraints ?? [])
      .filter((constraint): constraint is DomainPropertyConstraint =>
        !!constraint.kind && getAllowedConstraintKinds(propertyType).includes(constraint.kind)
      )
      .map(constraint => normalizeDomainPropertyConstraint(constraint, propertyType))
  }
}

const normalizeDomainAssociation = (
  association: Partial<DomainAssociation>,
  position: number
): DomainAssociation => ({
  id: association.id ?? null,
  sourceName: association.sourceName ?? '',
  sourceCardinality: association.sourceCardinality ?? DomainAssociationCardinality.One,
  sourcePosition: position,
  targetName: association.targetName ?? '',
  targetCardinality: association.targetCardinality ?? DomainAssociationCardinality.Many,
  targetPosition: association.targetPosition ?? position,
  description: association.description ?? '',
  sourceEntity: normalizeDomainEntitySummary(association.sourceEntity),
  targetEntity: normalizeDomainEntitySummary(association.targetEntity)
})

const normalizeDomainEntitySummary = (entity?: DomainEntitySummary | null): DomainEntitySummary | null => {
  if (!entity) {
    return null
  }

  if (!entity.id) {
    return null
  }

  return {
    id: entity.id,
    name: entity.name ?? ''
  }
}

const normalizeDomainEntityDraft = <T extends DomainEntityDraft>(domainEntity: T): T => ({
  ...domainEntity,
  name: domainEntity.name ?? '',
  description: domainEntity.description ?? '',
  properties: (domainEntity.properties ?? []).map((property, index) => normalizeDomainProperty(property, index)),
  associations: (domainEntity.associations ?? []).map((association, index) => normalizeDomainAssociation(association, index)),
  targetAssociations: (domainEntity.targetAssociations ?? []).map((association, index) => normalizeDomainAssociation(association, index))
})

const createDomainEntityDraft = (domainEntity: DomainEntity, projectId: string): DomainEntityDraft => normalizeDomainEntityDraft({
  ...domainEntity,
  project: {
    id: projectId
  }
})

const toDomainPropertyInput = (property: DomainProperty): DomainPropertyInput => ({
  id: property.id ?? null,
  name: property.name,
  description: property.description,
  position: property.position,
  type: property.type,
  nullable: property.nullable,
  constraints: property.constraints.map(constraint => ({
    id: constraint.id ?? null,
    kind: constraint.kind,
    stringValue: constraint.stringValue ?? null,
    integerValue: constraint.integerValue ?? null,
    decimalValue: constraint.decimalValue ?? null,
    format: constraint.format ?? null
  }))
})

const toDomainAssociationInput = (association: DomainAssociation): DomainAssociationInput => {
  if (!association.targetEntity?.id) {
    throw new Error(`Association "${association.sourceName || 'Unnamed association'}" is missing a target entity.`)
  }

  return {
    id: association.id ?? null,
    sourceName: association.sourceName,
    sourceCardinality: association.sourceCardinality,
    sourcePosition: association.sourcePosition,
    targetEntityId: association.targetEntity.id,
    targetName: association.targetName,
    targetCardinality: association.targetCardinality,
    targetPosition: association.targetPosition,
    description: association.description ?? null
  }
}

const toCreateDomainEntityRequest = (domainEntity: DomainEntityDraft): CreateDomainEntityParams => ({
  projectId: domainEntity.project.id,
  name: domainEntity.name,
  description: domainEntity.description,
  properties: domainEntity.properties.map(toDomainPropertyInput),
  associations: domainEntity.associations.map(toDomainAssociationInput)
})

const toUpdateDomainEntityRequest = (domainEntity: DomainEntityDraft): RemodelDomainEntityParams => {
  if (!domainEntity.id) {
    throw new Error('Cannot update an entity without an id.')
  }

  return {
    domainEntityId: domainEntity.id,
    name: domainEntity.name,
    description: domainEntity.description,
    properties: domainEntity.properties.map(toDomainPropertyInput),
    associations: domainEntity.associations.map(toDomainAssociationInput)
  }
}

const validateDomainEntity = (
  domainEntity: DomainEntityDraft,
  projectDomainModel: DomainEntity[]
): DomainFieldErrors => {
  const errors = {} as DomainFieldErrors
  const entityName = domainEntity.name.trim()
  const usedNames = new Set<string>()

  if (entityName.length === 0) {
    errors.name = 'Give this entity a name.'
  } else if (projectDomainModel.some(entity =>
    entity.id !== domainEntity.id &&
    entity.name.trim().toLocaleLowerCase() === entityName.toLocaleLowerCase()
  )) {
    errors.name = `Another entity is already called "${entityName}".`
  }

  const registerMemberName = (name: string, key: string, missingMessage: string) => {
    const normalizedName = name.trim()

    if (normalizedName.length === 0) {
      errors[key] = missingMessage
      return
    }

    const usedKey = normalizedName.toLocaleLowerCase()

    if (usedNames.has(usedKey)) {
      errors[key] = `"${normalizedName}" is already used on this entity. Property and relation names must be unique.`
      return
    }

    usedNames.add(usedKey)
  }

  domainEntity.properties.forEach((property, index) => {
    registerMemberName(property.name, `properties.${index}.name`, 'Give this property a name.')
    validateDomainPropertyRules(property, `properties.${index}.rules`, errors)
  })

  domainEntity.associations.forEach((association, index) => {
    registerMemberName(association.sourceName, `associations.${index}.sourceName`, 'Name this relation.')

    if (!association.targetEntity?.id) {
      errors[`associations.${index}.targetEntity`] = 'Choose the entity this relation points to.'
    }

    if (association.targetName.trim().length === 0) {
      errors[`associations.${index}.targetName`] = association.targetEntity?.name
        ? `Name this relation as seen from ${association.targetEntity.name}.`
        : 'Name this relation as seen from the other entity.'
    }
  })

  return errors
}

const validateDomainPropertyRules = (property: DomainProperty, keyPrefix: string, errors: DomainFieldErrors) => {
  const constraintsByKind = new Map<DomainPropertyConstraintKind, DomainPropertyConstraint>()

  property.constraints.forEach((constraint) => {
    const key = `${keyPrefix}.${constraint.kind}`

    constraintsByKind.set(constraint.kind, constraint)

    switch (getDomainConstraintValueInput(property.type, constraint.kind)) {
      case 'date':
        if (!isExactDate(constraint.stringValue ?? '')) {
          errors[key] = 'Enter a date.'
        }
        break
      case 'datetime':
        if (!isValidDateTime(constraint.stringValue ?? '')) {
          errors[key] = 'Enter a date and a time.'
        }
        break
      case 'decimal':
        if (!/^-?\d+(\.\d+)?$/.test((constraint.decimalValue ?? '').trim())) {
          errors[key] = 'Enter a number, such as 12.5.'
        }
        break
      case 'integer':
        if (!Number.isInteger(constraint.integerValue)) {
          errors[key] = 'Enter a whole number.'
        }
        break
      case 'text':
        if (!isValidRegularExpression(constraint.stringValue ?? '')) {
          errors[key] = 'This is not a valid regular expression.'
        }
        break
      case 'time':
        if (!/^\d{2}:\d{2}(:\d{2})?$/.test(constraint.stringValue ?? '')) {
          errors[key] = 'Enter a time.'
        }
        break
    }
  })

  const minLength = constraintsByKind.get(DomainPropertyConstraintKind.MinLength)?.integerValue
  const maxLength = constraintsByKind.get(DomainPropertyConstraintKind.MaxLength)?.integerValue
  const maxLengthKey = `${keyPrefix}.${DomainPropertyConstraintKind.MaxLength}`

  if (typeof minLength === 'number' && typeof maxLength === 'number' && minLength > maxLength && !errors[maxLengthKey]) {
    errors[maxLengthKey] = 'The longest length is shorter than the shortest one.'
  }

  const precision = constraintsByKind.get(DomainPropertyConstraintKind.Precision)?.integerValue
  const scale = constraintsByKind.get(DomainPropertyConstraintKind.Scale)?.integerValue
  const scaleKey = `${keyPrefix}.${DomainPropertyConstraintKind.Scale}`

  if (typeof precision === 'number' && typeof scale === 'number' && scale > precision && !errors[scaleKey]) {
    errors[scaleKey] = 'There cannot be more decimal places than digits in total.'
  }

  const maxKey = `${keyPrefix}.${DomainPropertyConstraintKind.Max}`
  const minKey = `${keyPrefix}.${DomainPropertyConstraintKind.Min}`

  if (!errors[maxKey] && !errors[minKey] && !hasConsistentBounds(property.type, constraintsByKind)) {
    errors[maxKey] = 'The highest value is lower than the lowest one.'
  }
}

const isValidRegularExpression = (pattern: string): boolean => {
  if (pattern.trim().length === 0) {
    return false
  }

  try {
    new RegExp(pattern)

    return true
  } catch (_error) {
    return false
  }
}

const hasConsistentBounds = (
  propertyType: DomainPropertyType,
  constraintsByKind: Map<DomainPropertyConstraintKind, DomainPropertyConstraint>
): boolean => {
  const minConstraint = constraintsByKind.get(DomainPropertyConstraintKind.Min)
  const maxConstraint = constraintsByKind.get(DomainPropertyConstraintKind.Max)

  if (!minConstraint || !maxConstraint) {
    return true
  }

  switch (propertyType) {
    case DomainPropertyType.Integer:
      return (minConstraint.integerValue ?? 0) <= (maxConstraint.integerValue ?? 0)
    case DomainPropertyType.Decimal:
      return Number(minConstraint.decimalValue ?? 0) <= Number(maxConstraint.decimalValue ?? 0)
    case DomainPropertyType.Date:
    case DomainPropertyType.Time:
      return (minConstraint.stringValue ?? '') <= (maxConstraint.stringValue ?? '')
    case DomainPropertyType.Datetime:
      return (parseIsoDateTime(minConstraint.stringValue)?.getTime() ?? Number.NaN) <=
        (parseIsoDateTime(maxConstraint.stringValue)?.getTime() ?? Number.NaN)
    default:
      return true
  }
}

const getDomainRuleLabel = (propertyType: DomainPropertyType, constraintKind: DomainPropertyConstraintKind): string => {
  const isMoment = [DomainPropertyType.Date, DomainPropertyType.Datetime, DomainPropertyType.Time].includes(propertyType)

  return {
    [DomainPropertyConstraintKind.Format]: 'Format',
    [DomainPropertyConstraintKind.Max]: isMoment ? 'Latest' : 'Highest value',
    [DomainPropertyConstraintKind.MaxLength]: 'Longest length',
    [DomainPropertyConstraintKind.Min]: isMoment ? 'Earliest' : 'Lowest value',
    [DomainPropertyConstraintKind.MinLength]: 'Shortest length',
    [DomainPropertyConstraintKind.Pattern]: 'Regular expression',
    [DomainPropertyConstraintKind.Precision]: 'Digits in total',
    [DomainPropertyConstraintKind.Scale]: 'Decimal places'
  }[constraintKind]
}

const getDomainConstraintValue = (constraint?: DomainPropertyConstraint | null): string => {
  if (!constraint) {
    return ''
  }

  if (constraint.format) {
    return domainPropertyStringFormatOptions.find(option => option.value === constraint.format)?.label ?? constraint.format
  }

  return (constraint.decimalValue ?? constraint.integerValue ?? constraint.stringValue ?? '').toString().replace('T', ' ')
}

const describeDomainPropertyRules = (property: DomainProperty): string[] => {
  const constraintsByKind = new Map(property.constraints.map(constraint => [constraint.kind, constraint]))
  const valueOf = (kind: DomainPropertyConstraintKind) => getDomainConstraintValue(constraintsByKind.get(kind))
  const describeRange = (
    minKind: DomainPropertyConstraintKind,
    maxKind: DomainPropertyConstraintKind,
    words: { between: (min: string, max: string) => string, from: (min: string) => string, to: (max: string) => string }
  ): string | null => {
    const min = valueOf(minKind)
    const max = valueOf(maxKind)

    if (min.length > 0 && max.length > 0) {
      return words.between(min, max)
    }

    if (min.length > 0) {
      return words.from(min)
    }

    return max.length > 0 ? words.to(max) : null
  }
  const isMoment = [DomainPropertyType.Date, DomainPropertyType.Datetime, DomainPropertyType.Time].includes(property.type)
  const format = valueOf(DomainPropertyConstraintKind.Format)
  const pattern = valueOf(DomainPropertyConstraintKind.Pattern)
  const precision = valueOf(DomainPropertyConstraintKind.Precision)
  const scale = valueOf(DomainPropertyConstraintKind.Scale)

  return [
    format.length > 0 ? format : null,
    describeRange(DomainPropertyConstraintKind.MinLength, DomainPropertyConstraintKind.MaxLength, {
      between: (min, max) => min === max ? `${min} characters` : `${min} to ${max} characters`,
      from: min => `at least ${min} characters`,
      to: max => `up to ${max} characters`
    }),
    describeRange(DomainPropertyConstraintKind.Min, DomainPropertyConstraintKind.Max, isMoment
      ? {
          between: (min, max) => `${min} to ${max}`,
          from: min => `from ${min}`,
          to: max => `until ${max}`
        }
      : {
          between: (min, max) => `${min} to ${max}`,
          from: min => `${min} or more`,
          to: max => `${max} or less`
        }
    ),
    precision.length > 0 ? `${precision} digits` : null,
    scale.length > 0 ? `${scale} decimal places` : null,
    pattern.length > 0 ? `matches ${pattern}` : null
  ].filter((rule): rule is string => rule !== null)
}

const describeDomainRelationQuantity = (cardinality: DomainAssociationCardinality): string =>
  domainRelationQuantityOptions.find(option => option.value === cardinality)?.label ?? cardinality

const extractDomainViolations = (error: unknown): DomainViolation[] => {
  if (!isKetalJsonRpcError(error)) {
    return []
  }

  const violations = (error.data as { violations?: unknown } | undefined)?.violations

  if (!Array.isArray(violations)) {
    return []
  }

  return violations
    .map(violation => ({
      propertyPath: typeof violation?.propertyPath === 'string' ? violation.propertyPath : '',
      message: typeof violation?.message === 'string' ? violation.message : ''
    }))
    .filter(violation => violation.message.length > 0)
}

const toDomainEntityFieldKey = (propertyPath: string): string | null => {
  const match = propertyPath.match(/^(properties|associations)\[(\d+)\]\.(name|sourceName|targetName|targetEntity)$/)

  return match ? `${match[1]}.${match[2]}.${match[3]}` : null
}

const formatViolations = (violations: unknown): string | null => {
  if (!Array.isArray(violations) || violations.length === 0) {
    return null
  }

  return violations
    .map((violation) => violation?.message ?? violation?.propertyPath)
    .filter(Boolean)
    .join(' ')
}

const formatApiErrorMessage = (error: unknown, fallback: string): string => {
  if (!isKetalJsonRpcError(error)) {
    return fallback
  }

  const data = error.data as { fixture?: string, violations?: unknown } | undefined

  switch (error.message) {
    case 'InvalidDomainEntity':
    case 'InvalidDomainFixture':
      return formatViolations(data?.violations) ?? fallback
    case 'IncompatibleDomainSchema':
      return `Fixture "${data?.fixture ?? ''}" is incompatible with the updated schema: ${formatViolations(data?.violations) ?? ''}`.trim()
    case 'DomainEntityAlreadyExists':
      return 'An entity with this name already exists in the project.'
    case 'DomainFixtureAlreadyExists':
      return 'A fixture with this name already exists for this entity.'
    case 'DomainFixtureUsedByAnotherFixture':
      return 'The fixture is used by another fixture.'
    default:
      return fallback
  }
}

export type { DomainConstraintValueInput, DomainFieldErrors, DomainViolation }

export {
  createEmptyDomainAssociation,
  describeDomainPropertyRules,
  describeDomainRelationQuantity,
  domainRelationQuantityOptions,
  extractDomainViolations,
  getDomainConstraintValue,
  getDomainRuleLabel,
  toDomainEntityFieldKey,
  createDomainEntityDraft,
  createEmptyDomainEntityDraft,
  createEmptyDomainProperty,
  createEmptyDomainPropertyConstraint,
  domainAssociationCardinalityOptions,
  domainPropertyStringFormatOptions,
  domainPropertyTypeOptions,
  formatApiErrorMessage,
  getAllowedConstraintKinds,
  getDomainAssociationCardinalityLabel,
  getDomainConstraintValueInput,
  getDomainPropertyConstraintLabel,
  getDomainPropertyTypeLabel,
  normalizeDomainEntityDraft,
  normalizeDomainPropertyConstraint,
  toCreateDomainEntityRequest,
  toUpdateDomainEntityRequest,
  validateDomainEntity
}
