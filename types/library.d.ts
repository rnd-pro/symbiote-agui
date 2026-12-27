import type { PreparedCache } from './session.js';

export interface PreparedNewFile extends PreparedCache {
  identity: Pick<import('node:fs').Stats, 'dev' | 'ino'>;
}

export interface StorageSettings {
  mode: 'folder' | 'cache';
  source: 'environment' | 'project' | 'manager';
  folder?: string;
  configPath?: string;
}

export interface DefinitionInfo {
  sessionId: string;
  title: string;
  summary: string;
  htmlPath: string;
  descriptionPath: string;
  proxyPath?: string;
  connectorPath?: string;
  assetsPath?: string;
  description?: string;
  metadata?: import('./metadata.js').SessionMetadata;
  dataFlowSummary?: string;
  error?: string;
}

export type LibraryResult =
  | { settings: StorageSettings }
  | { total: number; definitions: DefinitionInfo[] }
  | DefinitionInfo;
