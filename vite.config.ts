import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const basicAuthHeader = `Basic ${Buffer.from('dev:i8D4L4920dq4_p2').toString('base64')}`;
const betaAuthHeader = `Basic ${Buffer.from('dev:NaUZnyelmk').toString('base64')}`;

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/api-versions-app/',
  server: {
    proxy: {
      '/proxy/cabinets-prod': {
        target: 'https://cabinets.trendrealty.ru',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/cabinets-prod/, ''),
      },
      '/proxy/cabinets-stage': {
        target: 'https://cabinets.trendrealty.trend-stage.tech',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/cabinets-stage/, ''),
      },
      '/proxy/cabinets-team-04': {
        target: 'https://cabinets.trendrealty.trend-team-04.tech',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/cabinets-team-04/, ''),
      },
      '/proxy/api-prod': {
        target: 'https://api.trendrealty.ru',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/api-prod/, ''),
      },
      '/proxy/api-stage': {
        target: 'https://api.trendrealty.trend-stage.tech',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/api-stage/, ''),
      },
      '/proxy/api-team-04': {
        target: 'https://api.trendrealty.trend-team-04.tech',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/api-team-04/, ''),
      },
      '/proxy/questionnaire-prod': {
        target: 'https://questionnaire.trendrealty.ru',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/questionnaire-prod/, ''),
      },
      '/proxy/questionnaire-stage': {
        target: 'https://questionnaire.trendrealty.trend-stage.tech',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/questionnaire-stage/, ''),
      },
      '/proxy/questionnaire-team-04': {
        target: 'https://questionnaire.trendrealty.trend-team-04.tech',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/questionnaire-team-04/, ''),
      },
      '/proxy/metrics-prod': {
        target: 'https://metrics.trendrealty.ru',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/metrics-prod/, ''),
      },
      '/proxy/metrics-stage': {
        target: 'https://metrics.trendrealty.trend-stage.tech',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/metrics-stage/, ''),
      },
      '/proxy/metrics-team-04': {
        target: 'https://metrics.trendrealty.trend-team-04.tech',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/metrics-team-04/, ''),
      },
      '/proxy/front-prod': {
        target: 'https://trendrealty.ru',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy\/front-prod/, ''),
      },
      '/proxy/front-beta': {
        target: 'https://beta.trendrealty.ru',
        changeOrigin: true,
        headers: {
          Authorization: betaAuthHeader,
        },
        rewrite: (path) => path.replace(/^\/proxy\/front-beta/, ''),
      },
      '/proxy/front-stage': {
        target: 'https://trendrealty.trend-stage.tech',
        changeOrigin: true,
        headers: {
          Authorization: basicAuthHeader,
        },
        rewrite: (path) => path.replace(/^\/proxy\/front-stage/, ''),
      },
      '/proxy/front-team-04': {
        target: 'https://trendrealty.trend-team-04.tech',
        changeOrigin: true,
        headers: {
          Authorization: basicAuthHeader,
        },
        rewrite: (path) => path.replace(/^\/proxy\/front-team-04/, ''),
      },
    },
  },
})
