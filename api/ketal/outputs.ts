export interface OrganizationUserDetailedOutput {
  organization: OrganizationDetailedOutput
  user: UserDetailedOutput
  permissions: Array<'admin' | 'project_create' | 'project_write' | 'read'>
}

export interface OrganizationDetailedOutput {
  id: string
  name: string
  slug: string
}

export type OrganizationListOutput = Array<OrganizationListItemOutput>

export interface OrganizationListItemOutput {
  id: string
  name: string
  slug: string
}

export interface PathListItemOutput {
  id: string
  name: string
  slug: string
}

export type ProjectListOutput = Array<ProjectListItemOutput>

export interface ProjectListItemOutput {
  id: string
  title: string
  slug: string
  visibility: 'public' | 'internal' | 'private'
  rootFolder: PathListItemOutput | null
  organization: OrganizationListItemOutput | null
  archived: boolean
}

export interface LoginOutput {
  token: string
}

export interface UserDetailedOutput {
  id: string
  username: string
  email: string
}

export interface ResetPasswordRequestTooEarlyError {
  remainingMinutes: number
}

export interface UserListItemOutput {
  id: string
  username: string
}

export type UserListOutput = Array<UserListItemOutput>

export interface FeatureHistoryEntryOutput {
  id: string
  event: string
  details: Record<string, unknown>
  happenedAt: string
  author: UserListItemOutput | null
}

export type FeatureHistoryOutput = Array<FeatureHistoryEntryOutput>

export interface OrganizationOverviewOutput {
  id: string
  name: string
  slug: string
  permissions: Array<'admin' | 'project_create' | 'project_write' | 'read'>
  issueTrackers: Array<OrganizationIssueTrackerSummaryOutput>
  archived: boolean
}

export interface OrganizationMemberOutput {
  user: UserListItemOutput
  permissions: Array<'admin' | 'project_create' | 'project_write' | 'read'>
}

export type OrganizationMemberListOutput = Array<OrganizationMemberOutput>

export interface OrganizationIssueTrackerOutput {
  id: string
  issueTracker: 'jira'
  apiUrl: string
  userIdentifier: string
  accessToken: string
}

export interface OrganizationIssueTrackerSummaryOutput {
  id: string
  issueTracker: 'jira'
}

export type OrganizationIssueTrackerListOutput =
  Array<OrganizationIssueTrackerOutput>

export interface ProjectSummaryOutput {
  id: string
  title: string
  slug: string
  organization: OrganizationListItemOutput | null
  archived: boolean
}

export interface ProjectDetailedOutput {
  id: string
  title: string
  slug: string
  description: string
  visibility: 'public' | 'internal' | 'private'
  rootFolder: PathListItemOutput | null
  organization: OrganizationListItemOutput | null
  permissions: Array<'admin' | 'write' | 'pull' | 'read'>
  archived: boolean
  member: boolean
}

export interface DomainEntityOverviewOutput {
  id: string
  name: string
  properties: number
  fixtures: number
}

export interface FeatureOverviewOutput {
  id: string
  title: string
  slug: string
  status: 'draft' | 'ready_to_dev' | 'live'
  folder: PathListItemOutput
  scenarios: number
  fixtures: number
}

export interface ProjectOverviewOutput {
  entities: Array<DomainEntityOverviewOutput>
  features: Array<FeatureOverviewOutput>
  steps: number
}

export interface ProjectUserDetailedOutput {
  project: ProjectSummaryOutput
  user: UserListItemOutput
  permissions: Array<'admin' | 'write' | 'pull' | 'read'>
}

export interface ProjectMemberOutput {
  user: UserListItemOutput
  permissions: Array<'admin' | 'write' | 'pull' | 'read'>
}

export type ProjectMemberListOutput = Array<ProjectMemberOutput>

export interface PullTokenOutput {
  token: string
}

export interface FolderParentOutput {
  id: string
  name: string
  slug: string
  parent: FolderParentOutput | null
}

export interface FolderDetailedOutput {
  id: string
  name: string
  slug: string
  parent: FolderParentOutput | null
  project: ProjectSummaryOutput
  subFolders: Array<PathListItemOutput>
  features: Array<FeatureSummaryOutput>
}

export interface FolderTreeOutput {
  id: string
  name: string
  slug: string
  subFolders: Array<FolderTreeOutput>
}

export interface ProjectFolderTreeOutput {
  project: ProjectSummaryOutput
  rootFolder: FolderTreeOutput | null
}

export interface FeatureSummaryOutput {
  id: string
  title: string
  slug: string
  status: 'draft' | 'ready_to_dev' | 'live'
}

export interface FeatureDetailedOutput {
  id: string
  title: string
  slug: string
  status: 'draft' | 'ready_to_dev' | 'live'
  description: string
  folder: PathListItemOutput
  tags: Array<TagOutput>
  issues: Array<FeatureIssueOutput>
  scenarios: Array<ScenarioOutput>
  fixtureTables: Array<FeatureFixtureTableOutput>
}

export interface FeatureFixtureTableOutput {
  entity: DomainEntitySummaryOutput
  sentence: string
  columns: Array<{ id: string; name: string }>
  fixtures: Array<{ id: string; name: string; values: Array<string> }>
}

export interface FixtureElement {
  entityId: string
  memberId: string
  targetPropertyId?: string | null
}

export interface FixtureCell {
  row: number
  column: number
  fixtureId: string
}

export interface FeatureIssueOutput {
  id: string
  issueTracker: 'jira'
  link: string
}

export interface ScenarioOutput {
  id: string
  type: 'background' | 'outline' | 'regular'
  title: string
  steps: Array<ScenarioStepOutput>
  examples: Array<ExampleOutput>
  tags: Array<TagOutput>
}

export interface ScenarioStepOutput {
  id: string
  adverb: 'given' | 'when' | 'then' | 'and' | 'but'
  step: StepOutput
  params: Array<StepParameterOutput>
}

export type StepParameterOutput =
  | {
      type: 'inline'
      id: string
      content: string
      stepPart: { id: string }
      fixtureId?: string | null
    }
  | { type: 'multiline'; id: string; content: string }
  | {
      type: 'table'
      id: string
      content: Array<Array<string>>
      headerRow: boolean
      headerColumn: boolean
      fixtureCells?: Array<FixtureCell>
    }

export interface ExampleOutput {
  name: string
  values: Array<string>
}

export interface ExampleInput {
  name: string
  values: Array<string>
}

export interface PulledFeatureOutput {
  id: string
  displayPath: string
  path: string
  feature: string
}

export interface TagOutput {
  id: string
  name: string
  color: string
}

export type TagListOutput = Array<TagOutput>

export interface StepTableColumn {
  header: string
  strategy: 'free' | 'choices' | 'fake_data' | 'row_index' | 'fixture_element'
  choices?: Array<string>
  fixtureElement?: FixtureElement | null
  fakeDataType?:
    | 'first_name'
    | 'last_name'
    | 'full_name'
    | 'job_title'
    | 'email'
    | 'phone'
    | 'number'
    | 'uuid'
    | 'street_address'
    | 'city'
    | 'zip_code'
    | 'country'
    | 'latitude'
    | 'longitude'
    | 'url'
}

export interface StepPartInput {
  id?: string | null
  type: 'sentence' | 'param'
  content: string
  strategy?: 'free' | 'choices' | 'fake_data' | 'fixture_element' | null
  choices?: Array<string> | null
  fixtureElement?: FixtureElement | null
  fakeDataType?:
    | 'first_name'
    | 'last_name'
    | 'full_name'
    | 'job_title'
    | 'email'
    | 'phone'
    | 'number'
    | 'uuid'
    | 'street_address'
    | 'city'
    | 'zip_code'
    | 'country'
    | 'latitude'
    | 'longitude'
    | 'url'
    | null
}

export interface StepPartOutput {
  id: string
  type: 'sentence' | 'param'
  content: string
  priority: number
  strategy: 'free' | 'choices' | 'fake_data' | 'fixture_element' | null
  choices: Array<string> | null
  fixtureElement?: FixtureElement | null
  fakeDataType:
    | 'first_name'
    | 'last_name'
    | 'full_name'
    | 'job_title'
    | 'email'
    | 'phone'
    | 'number'
    | 'uuid'
    | 'street_address'
    | 'city'
    | 'zip_code'
    | 'country'
    | 'latitude'
    | 'longitude'
    | 'url'
    | null
}

export interface StepOutput {
  id: string
  type: 'given' | 'when' | 'then'
  extraParamType: 'none' | 'multiline' | 'table'
  extraParamTemplate: Array<StepTableColumn> | null
  parts: Array<StepPartOutput>
  tags: Array<TagOutput>
}

export type StepListOutput = Array<StepOutput>

export interface PropertyConstraintInput {
  id?: string | null
  kind:
    | 'format'
    | 'max'
    | 'max_length'
    | 'min'
    | 'min_length'
    | 'pattern'
    | 'precision'
    | 'scale'
  stringValue?: string | null
  integerValue?: number | null
  decimalValue?: string | null
  format?:
    | 'country_code'
    | 'email'
    | 'ipv4'
    | 'ipv6'
    | 'phone'
    | 'slug'
    | 'uri'
    | 'url'
    | 'uuid'
    | null
}

export interface DomainPropertyInput {
  id?: string | null
  name: string
  description?: string | null
  position?: number
  type:
    | 'boolean'
    | 'date'
    | 'datetime'
    | 'decimal'
    | 'integer'
    | 'string'
    | 'text'
    | 'time'
    | 'uuid'
  nullable?: boolean
  constraints?: Array<PropertyConstraintInput>
}

export interface DomainAssociationInput {
  id?: string | null
  sourceName: string
  sourceCardinality: 'eventually_one' | 'many' | 'one'
  sourcePosition?: number
  targetEntityId: string
  targetName: string
  targetCardinality: 'eventually_one' | 'many' | 'one'
  targetPosition?: number
  description?: string | null
}

export interface PropertyValueInput {
  id?: string | null
  propertyId: string
  stringValue?: string | null
  integerValue?: number | null
  decimalValue?: string | null
  booleanValue?: boolean | null
}

export interface AssociationValueInput {
  id?: string | null
  associationId: string
  targetFixtureId: string
}

export interface DomainEntitySummaryOutput {
  id: string
  name: string
}

export interface PropertyConstraintOutput {
  id: string
  kind:
    | 'format'
    | 'max'
    | 'max_length'
    | 'min'
    | 'min_length'
    | 'pattern'
    | 'precision'
    | 'scale'
  stringValue: string | null
  integerValue: number | null
  decimalValue: string | null
  format:
    | 'country_code'
    | 'email'
    | 'ipv4'
    | 'ipv6'
    | 'phone'
    | 'slug'
    | 'uri'
    | 'url'
    | 'uuid'
    | null
}

export interface DomainPropertyOutput {
  id: string
  name: string
  description: string
  position: number
  type:
    | 'boolean'
    | 'date'
    | 'datetime'
    | 'decimal'
    | 'integer'
    | 'string'
    | 'text'
    | 'time'
    | 'uuid'
  nullable: boolean
  constraints: Array<PropertyConstraintOutput>
}

export interface DomainAssociationOutput {
  id: string
  sourceEntity: DomainEntitySummaryOutput
  sourceName: string
  sourceCardinality: 'eventually_one' | 'many' | 'one'
  sourcePosition: number
  targetEntity: DomainEntitySummaryOutput
  targetName: string
  targetCardinality: 'eventually_one' | 'many' | 'one'
  targetPosition: number
  description: string | null
}

export interface DomainEntityOutput {
  id: string
  name: string
  description: string
  properties: Array<DomainPropertyOutput>
  associations: Array<DomainAssociationOutput>
  targetAssociations: Array<DomainAssociationOutput>
}

export type DomainEntityListOutput = Array<DomainEntityOutput>

export interface PropertySummaryOutput {
  id: string
  name: string
}

export interface PropertyValueOutput {
  id: string
  property: PropertySummaryOutput
  stringValue: string | null
  integerValue: number | null
  decimalValue: string | null
  booleanValue: boolean | null
}

export interface AssociationSummaryOutput {
  id: string
  sourceName: string
  targetName: string
  targetEntity: DomainEntitySummaryOutput
}

export interface FixtureSummaryOutput {
  id: string
  name: string
  entity: DomainEntitySummaryOutput
}

export interface AssociationValueOutput {
  id: string
  association: AssociationSummaryOutput
  targetFixture: FixtureSummaryOutput
}

export interface DomainFixtureOutput {
  id: string
  name: string
  entity: DomainEntitySummaryOutput
  propertyValues: Array<PropertyValueOutput>
  associationValues: Array<AssociationValueOutput>
}

export type DomainFixtureListOutput = Array<DomainFixtureOutput>

export type AssistantScope = 'read' | 'write'

export interface AssistantAuthorizationRequestOutput {
  id: string
  assistantId: string
  assistantName: string
  redirectHost: string
  scopes: Array<AssistantScope>
}

export interface AssistantRedirectionOutput {
  redirectUri: string
}

export interface AssistantConnectionOutput {
  id: string
  assistantId: string
  assistantName: string
  scopes: Array<AssistantScope>
  connectedAt: string
}

export type AssistantConnectionListOutput = Array<AssistantConnectionOutput>

export type AccessTokenLifetime = '30_days' | '90_days' | '1_year' | 'no_expiry'

export interface AccessTokenOutput {
  id: string
  name: string
  scopes: Array<AssistantScope>
  createdAt: string
  expiresAt: string | null
  lastUsedAt: string | null
}

export type AccessTokenListOutput = Array<AccessTokenOutput>

export interface CreatedAccessTokenOutput extends AccessTokenOutput {
  token: string
}
