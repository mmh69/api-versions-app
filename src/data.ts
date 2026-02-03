import type { Environment, FrontEnvironment } from './types';

export const environments: Environment[] = [
  {
    id: 'prod',
    name: 'Production',
    description: 'Боевое окружение',
    versionUrl: '/proxy/cabinets-prod/version',
    apiVersionUrls: [
      '/proxy/api-prod/version',
      '/proxy/questionnaire-prod/version',
      '/proxy/metrics-prod/version',
    ],
    baseUrl: 'https://cabinets.trendrealty.ru',
  },
  {
    id: 'stage',
    name: 'Stage',
    description: 'Предрелизное окружение',
    versionUrl: '/proxy/cabinets-stage/version',
    apiVersionUrls: [
      '/proxy/api-stage/version',
      '/proxy/questionnaire-stage/version',
      '/proxy/metrics-stage/version',
    ],
    baseUrl: 'https://cabinets.trendrealty.trend-stage.tech',
  },
  {
    id: 'team-04',
    name: 'Team-04',
    description: 'Командное окружение',
    versionUrl: '/proxy/cabinets-team-04/version',
    apiVersionUrls: [
      '/proxy/api-team-04/version',
      '/proxy/questionnaire-team-04/version',
      '/proxy/metrics-team-04/version',
    ],
    baseUrl: 'https://cabinets.trendrealty.trend-team-04.tech',
  },
];

export const frontEnvironments: FrontEnvironment[] = [
  {
    id: 'prod',
    name: 'Production',
    versionUrl: '/proxy/front-prod/version',
  },
  {
    id: 'beta',
    name: 'Beta',
    versionUrl: '/proxy/front-beta/version',
  },
  {
    id: 'stage',
    name: 'Stage',
    versionUrl: '/proxy/front-stage/version',
  },
  {
    id: 'team-04',
    name: 'Team-04',
    versionUrl: '/proxy/front-team-04/version',
  },
];
