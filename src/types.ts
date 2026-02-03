export type EnvironmentId = 'prod' | 'stage' | 'team-04';

/** Ответ эндпоинта /version (cabinets) */
export interface VersionResponse {
  description: string;
  version: string;
}

/** Ответ эндпоинта /version (api: name + version) */
export interface ApiVersionResponse {
  name: string;
  version: string;
}

export interface ApiVersion {
  version: string;
  description?: string;
  releasedAt?: string;
  changelog?: string;
}

export interface Environment {
  id: EnvironmentId;
  name: string;
  description: string;
  versionUrl: string;
  apiVersionUrls?: string[];
  baseUrl?: string;
}

export type FrontEnvironmentId = 'prod' | 'beta' | 'stage' | 'team-04';

export interface FrontEnvironment {
  id: FrontEnvironmentId;
  name: string;
  versionUrl: string;
}

export type VersionState =
  | { status: 'loading' }
  | { status: 'ok'; data: VersionResponse }
  | { status: 'error'; message: string };

export type ApiVersionState =
  | { status: 'loading' }
  | { status: 'ok'; data: ApiVersionResponse }
  | { status: 'error'; message: string };
