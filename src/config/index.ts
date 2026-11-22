import type { IncomingPluginConfig, PluginConfig } from './types.js'

import { AuditPluginValidationError } from '../utils/AuditPluginValidationError.js'
import { validateAccess } from './access/validate.js'
import { validateCleanup } from './cleanup/validate.js'
import { validateCollections } from './collections/validate.js'
import { validateDb } from './db/validate.js'
import { stateDefault } from './state/defaults.js'
import { validateUi } from './ui/validate.js'
import { validateUserCollections } from './user-collections/validate.js'

const isPluginDisabled = (config: IncomingPluginConfig): boolean => {
  const state = config.state ?? stateDefault
  return state === 'disabled'
}

/**
 * Merges the incoming plugin config with the default values.
 *
 * @throws `AuditPluginValidationError` if the incoming config is invalid or if the plugin is disabled
 */
const mergeConfig = (rawConfig: IncomingPluginConfig): PluginConfig => {
  const incomingConfig = stripUndefined(rawConfig)
  if (isPluginDisabled(incomingConfig)) {
    throw new AuditPluginValidationError('Audit plugin is disabled but the config is being merged')
  }
  const access = validateAccess(incomingConfig.access)
  const cleanup = validateCleanup(incomingConfig.cleanup)
  const collections = validateCollections(incomingConfig.collections)
  const db = validateDb(incomingConfig.db)
  const ui = validateUi(incomingConfig.ui)
  const userCollections = validateUserCollections(incomingConfig.userCollections)
  const state = incomingConfig.state ?? stateDefault

  return {
    access,
    cleanup,
    collections,
    db,
    state,
    ui,
    userCollections,
  }
}

export const stripUndefined = <T>(value: T): T => {
  if (!isPlainObject(value)) {
    return value
  }
  const out: Record<string, unknown> = {}
  for (const [key, v] of Object.entries(value)) {
    if (v !== undefined) {
      out[key] = stripUndefined(v)
    }
  }
  return out as T
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' &&
  v !== null &&
  !Array.isArray(v) &&
  Object.getPrototypeOf(v) === Object.prototype

export { isPluginDisabled, mergeConfig }
