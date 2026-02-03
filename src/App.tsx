import { useEffect, useState } from 'react';
import { environments, frontEnvironments } from './data';
import type { VersionState, ApiVersionState } from './types';
import './App.css';

const FRONT_MODULES = [
  'host',
  'awards',
  'about',
  'contacts',
  'articles',
  'login',
  'no-apartment-data',
  'services',
  'collection',
  'block',
  'apartment',
  'profile',
  'collections',
  'chat',
  'dashboard',
  'not-found',
];

const BACK_SERVICES = ['metrics', 'questionnaire', 'cabinets', 'tr-trendrealty'];

async function fetchCabinetsVersion(url: string): Promise<{ description: string; version: string }> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!data || typeof data.version !== 'string') throw new Error('Неверный формат ответа');
  return {
    description: typeof data.description === 'string' ? data.description : '',
    version: data.version,
  };
}

async function fetchApiVersion(url: string): Promise<{ name: string; version: string }> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!data || typeof data.version !== 'string') throw new Error('Неверный формат ответа');
  return {
    name: typeof data.name === 'string' ? data.name : '',
    version: data.version,
  };
}

type FrontVersionData = { version?: string; modules?: Record<string, string> };
type FrontVersionState =
  | { status: 'loading' }
  | { status: 'ok'; data: FrontVersionData }
  | { status: 'error'; message: string };

async function fetchFrontVersion(url: string): Promise<FrontVersionData> {
  const parseFrontPayload = (data: unknown) => {
    if (!data || typeof data !== 'object') throw new Error('Неверный формат ответа');
    const payload = data as Record<string, unknown>;
    const version = typeof payload.version === 'string' ? payload.version : undefined;
    let modules: Record<string, string> | undefined;
    if (payload.modules && typeof payload.modules === 'object') {
      modules = Object.fromEntries(
        Object.entries(payload.modules).filter(([, value]) => typeof value === 'string')
      ) as Record<string, string>;
    } else {
      const extracted = Object.fromEntries(
        Object.entries(payload)
          .map(([key, value]) => {
            if (value && typeof value === 'object' && 'version' in value) {
              const v = (value as { version?: unknown }).version;
              if (typeof v === 'string') return [key, v];
            }
            return null;
          })
          .filter((entry): entry is [string, string] => Array.isArray(entry))
      );
      if (Object.keys(extracted).length > 0) {
        modules = extracted;
      }
    }
    if (!version && (!modules || Object.keys(modules).length === 0)) {
      throw new Error('Неверный формат ответа');
    }
    return { version, modules };
  };

  const attempt = async (): Promise<FrontVersionData> => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseFrontPayload(await res.json());
  };

  return attempt();
}

type EnvVersions = { cabinets: VersionState; apis: ApiVersionState[] };

const getApiLabelFromUrl = (url: string) => {
  try {
    const parsed = new URL(url);
    return parsed.hostname;
  } catch {
    return 'api-service';
  }
};

function App() {
  const [versions, setVersions] = useState<Record<string, EnvVersions>>(() =>
    Object.fromEntries(
      environments.map((e) => [
        e.id,
        {
          cabinets: { status: 'loading' },
          apis: (e.apiVersionUrls ?? []).map(() => ({ status: 'loading' as const })),
        },
      ])
    )
  );

  const [frontVersions, setFrontVersions] = useState<Record<string, FrontVersionState>>(() =>
    Object.fromEntries(frontEnvironments.map((e) => [e.id, { status: 'loading' }]))
  );
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    environments.forEach((env) => {
      fetchCabinetsVersion(env.versionUrl)
        .then((data) => {
          setVersions((prev) => ({
            ...prev,
            [env.id]: { ...prev[env.id], cabinets: { status: 'ok', data } },
          }));
        })
        .catch((err) => {
          setVersions((prev) => ({
            ...prev,
            [env.id]: {
              ...prev[env.id],
              cabinets: { status: 'error', message: err instanceof Error ? err.message : String(err) },
            },
          }));
        });
      (env.apiVersionUrls ?? []).forEach((apiUrl, index) => {
        fetchApiVersion(apiUrl)
          .then((data) => {
            setVersions((prev) => {
              const envState = prev[env.id];
              const nextApis = [...envState.apis];
              nextApis[index] = { status: 'ok', data };
              return {
                ...prev,
                [env.id]: { ...envState, apis: nextApis },
              };
            });
          })
          .catch((err) => {
            setVersions((prev) => {
              const envState = prev[env.id];
              const nextApis = [...envState.apis];
              nextApis[index] = {
                status: 'error',
                message: err instanceof Error ? err.message : String(err),
              };
              return {
                ...prev,
                [env.id]: { ...envState, apis: nextApis },
              };
            });
          });
      });
    });

    frontEnvironments.forEach((env) => {
      fetchFrontVersion(env.versionUrl)
        .then((data) => {
          setFrontVersions((prev) => ({ ...prev, [env.id]: { status: 'ok', data } }));
        })
        .catch((err) => {
          setFrontVersions((prev) => ({
            ...prev,
            [env.id]: { status: 'error', message: err instanceof Error ? err.message : String(err) },
          }));
        });
    });
  }, [refreshKey]);

  const apiNames = (() => {
    const set = new Set<string>();
    environments.forEach((env) => {
      const v = versions[env.id];
      if (v?.cabinets.status === 'ok' && v.cabinets.data.description) {
        set.add(v.cabinets.data.description);
      }
      v?.apis.forEach((apiState) => {
        if (apiState.status === 'ok' && apiState.data.name) {
          set.add(apiState.data.name);
        }
      });
    });
    return Array.from(set).sort();
  })();

  const [startSelectedApis, setStartSelectedApis] = useState<string[]>([]);
  const [startCompleted, setStartCompleted] = useState(false);

  const removeStartApi = (name: string) => {
    setStartSelectedApis((prev) => {
      const next = prev.filter((item) => item !== name);
      if (next.length === 0) {
        setStartCompleted(false);
      }
      return next;
    });
  };

  const frontSelected = startSelectedApis.filter((name) => FRONT_MODULES.includes(name));
  const backSelected = startSelectedApis.filter((name) => !FRONT_MODULES.includes(name));
  const startFilter = startCompleted && backSelected.length > 0 ? backSelected : null;

  const rawCards = environments.flatMap((env) => {
    const v = versions[env.id];
    const cabinetsLabel =
      v?.cabinets.status === 'ok' && v.cabinets.data.description
        ? v.cabinets.data.description
        : 'B2C cabinets';
    const apiCards = (env.apiVersionUrls ?? []).map((apiUrl, index) => {
      const apiState = v?.apis[index] ?? { status: 'loading' as const };
      const apiLabel =
        apiState.status === 'ok' && apiState.data.name
          ? apiState.data.name
          : getApiLabelFromUrl(apiUrl);
      return { env, label: apiLabel, state: apiState };
    });
    return [
      { env, label: cabinetsLabel, state: v?.cabinets ?? { status: 'loading' as const } },
      ...apiCards,
    ];
  });

  const cardsForTable = startFilter
    ? rawCards.filter((card) => startFilter.includes(card.label))
    : rawCards;

  const backCards = backSelected.length > 0 ? cardsForTable : [];
  const backLabels = Array.from(new Set(backCards.map((card) => card.label))).sort((a, b) =>
    a.localeCompare(b, 'ru', { sensitivity: 'base' })
  );
  const backEnvRows = environments.map((env) => {
    const envCards = backCards.filter((card) => card.env.id === env.id);
    const byLabel = new Map(envCards.map((card) => [card.label, card.state]));
    return { env, byLabel };
  });

  const frontLabels = FRONT_MODULES.filter((name) => frontSelected.includes(name));
  const frontEnvRows = frontEnvironments.map((env) => ({
    env,
    state: frontVersions[env.id] ?? { status: 'loading' as const },
  }));

  if (!startCompleted) {
    const backServices = BACK_SERVICES;
    const frontModules = FRONT_MODULES;
    const getMatchedApis = (service: string) => {
      const normalized = service.toLowerCase();
      const matched = apiNames.filter((name) => name.toLowerCase().includes(normalized));
      return matched.length > 0 ? matched : [service];
    };

    const isServiceSelected = (service: string) => {
      const matched = getMatchedApis(service);
      return matched.some((name) => startSelectedApis.includes(name));
    };

    const handleMatrixToggle = (service: string) => {
      const matched = getMatchedApis(service);
      setStartSelectedApis((prev) => {
        const allSelected = matched.every((name) => prev.includes(name));
        if (allSelected) {
          return prev.filter((name) => !matched.includes(name));
        }
        const next = [...prev];
        matched.forEach((name) => {
          if (!next.includes(name)) next.push(name);
        });
        return next;
      });
    };
    return (
      <div className="app start-screen">
        <header className="app-header">
          <h1 className="app-title">Выберите API</h1>
          <p className="app-subtitle">Нажмите, чтобы добавить API в список отслеживания</p>
        </header>
        <div className="start-content">
          <section className="start-matrix">
            <h2 className="start-matrix__title">Back / Front</h2>
            <table>
              <thead>
                <tr>
                  <th>Back</th>
                  <th>Front</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <ul className="start-matrix__list">
                      {backServices.map((name) => (
                        <li key={name}>
                          <button
                            type="button"
                            className={`start-matrix__button${
                              isServiceSelected(name) ? ' start-matrix__button--selected' : ''
                            }`}
                            onClick={() => handleMatrixToggle(name)}
                          >
                            {name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td>
                    <ul className="start-matrix__list">
                      {frontModules.map((name) => (
                        <li key={name}>
                          <button
                            type="button"
                            className={`start-matrix__button${
                              isServiceSelected(name) ? ' start-matrix__button--selected' : ''
                            }`}
                            onClick={() => handleMatrixToggle(name)}
                          >
                            {name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
          {apiNames.length === 0 ? (
            <p className="start-hint">Загружаем список API…</p>
          ) : (
            <>
              <button
                type="button"
                className="start-continue"
                disabled={startSelectedApis.length === 0}
                onClick={() => setStartCompleted(true)}
              >
                Перейти
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Версии API</h1>
        <p className="app-subtitle">Prod · Stage · Team-04</p>
        <div className="app-header__actions">
          <button
            type="button"
            className="app-refresh"
            onClick={() => setRefreshKey((prev) => prev + 1)}
          >
            Обновить
          </button>
          <button type="button" className="app-back" onClick={() => setStartCompleted(false)}>
            ← Назад
          </button>
        </div>
      </header>

      {startFilter && (
        <div className="selected-apis">
          <span className="selected-apis__label">Выбранные API:</span>
          <div className="selected-apis__chips">
            {startSelectedApis.map((name) => (
              <button
                key={name}
                type="button"
                className="selected-apis__chip"
                onClick={() => removeStartApi(name)}
              >
                {name}
                <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <main className="app-main app-main--table">
        {cardsForTable.length === 0 ? (
          <p className="app-empty">Загрузка данных…</p>
        ) : (
          <>
            {backSelected.length > 0 && (
              <section className="api-table">
                <h2 className="api-table__title">Back</h2>
                <table>
                  <thead>
                    <tr>
                      <th>Окружение</th>
                      {backLabels.map((label) => (
                        <th key={label}>{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {backEnvRows.map(({ env, byLabel }) => (
                      <tr key={env.id} className={`api-table__row api-table__row--${env.id}`}>
                        <td>{env.name}</td>
                        {backLabels.map((label) => {
                          const state = byLabel.get(label);
                          let cell = '—';
                          if (!state) {
                            cell = '—';
                          } else if (state.status === 'loading') {
                            cell = 'Загрузка…';
                          } else if (state.status === 'error') {
                            cell = `Ошибка: ${state.message}`;
                          } else {
                            cell = state.data.version;
                          }
                          return <td key={`${env.id}-${label}`}>{cell}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
            {frontSelected.length > 0 && (
              <section className="api-table">
                <h2 className="api-table__title">Front</h2>
                <table>
                  <thead>
                    <tr>
                      <th>Окружение</th>
                      {frontLabels.map((label) => (
                        <th key={label}>{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {frontEnvRows.map(({ env, state }) => (
                      <tr key={`front-${env.id}`} className={`api-table__row api-table__row--${env.id}`}>
                        <td>{env.name}</td>
                        {frontLabels.map((label) => {
                          let cell = '—';
                          if (state.status === 'loading') {
                            cell = 'Загрузка…';
                          } else if (state.status === 'error') {
                            cell = `Ошибка: ${state.message}`;
                          } else if (state.data.modules && state.data.modules[label]) {
                            cell = state.data.modules[label];
                          } else if (state.data.version) {
                            cell = state.data.version;
                          }
                          return <td key={`${env.id}-${label}`}>{cell}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
