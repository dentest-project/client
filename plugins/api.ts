import { defineNuxtPlugin } from 'nuxt/app'
import axios from 'axios'
import type {
  Feature,
  Issue,
  OrganizationIssueTrackerConfigurationEmbedded,
  Path,
  PulledFeature,
  UpdateFeature,
  UpdateFeatureParentPath,
  UpdateFeatureStatus,
} from '~/types'

interface QueryOptions {
  method: string,
  body?: any
}

let apiBaseUrl = ''

const setApiBaseUrl = (value: string) => {
  apiBaseUrl = value
}

const query = async (url: string, options: QueryOptions) => {
  const { token } = useAuthState()

  try {
    const result = await axios.request({
      baseURL: apiBaseUrl,
      url,
      method: options.method ?? 'GET',
      data: options.body,
      headers: {
        Authorization: token.value
      },
      ...options
    })

    return result.data
  } catch (error) {
    throw {
      ...error,
      statusCode: error.status
    }
  }
}

const get = async (url: string, options: QueryOptions) => await query(url, { ...options, method: 'GET' })


const del = async (url: string) => await query(url, { method: 'DELETE' })

const post = async (url: string, body: any) => await query(url, { method: 'POST', body })


const put = async (url: string, body: any) => await query(url, { method: 'PUT', body })

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()

  setApiBaseUrl(config.public.apiUrl as string)

  return {
    provide: {
      'api': {
      getFeature: async (pathId: string, featureSlug: string): Promise<Feature> => get(`paths/${pathId}/features/${featureSlug}`),
      getFeatureById: async (featureId: string): Promise<Feature> => get(`features/${featureId}`),
      getFeatureIssueTrackerConfigurations: async (pathId: string, featureSlug: string): Promise<OrganizationIssueTrackerConfigurationEmbedded[]> => get(`paths/${pathId}/features/${featureSlug}/issue-tracker-configurations`),
      getProjectFeaturesWithBackground: async (id: string): Promise<Pick<Feature, 'id' | 'title'>[]> => get(`projects/${id}/features-with-backgrounds`),
      pullFeatures: async (pullToken: string): Promise<PulledFeature[]> => get('pull/features?inlineParameterWrapper=%22&withId=1', { headers: { Authorization: `Pull ${pullToken}` } }),
      saveFeature: async (feature: UpdateFeature): Promise<Feature> => {
        const toSave = {
          ...feature,
          scenarios: feature.scenarios.map((s, sId) => ({
            ...s,
            steps: s.steps.map((st, stId) => ({
              ...st,
              priority: stId
            })),
            priority: sId,
          }))
        }
        const feat = await put('features', toSave)

        return get(`paths/${feat.path.id}/features/${feat.slug}`)
      },
      syncIssue: async (issue: Issue): Promise<void> => post(`issues/${issue.id ?? ''}/sync`, {}),
      updateFeaturePath: async (featurePath: UpdateFeatureParentPath): Promise<Path> => put('features', { id: featurePath.id, path: { id: featurePath.newParentId } }),
      updateFeatureStatus: async (featureStatus: UpdateFeatureStatus): Promise<Path> => put('features', { id: featureStatus.id, status: featureStatus.status }),
      }
    }
  }
})
