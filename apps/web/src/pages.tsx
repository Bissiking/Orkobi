import { DiagnosticsPanel } from './platform/diagnostics';
import { ArrowRight, Check, CircleHelp, Monitor, Moon, RefreshCw, Sun } from 'lucide-react';
import { usePreferences } from './preferences-context';
import { useBootstrap } from './bootstrap-context';
import { usePlatform } from './platform/context';
import { ModulesSection } from './platform/module-directory';
import { PageHeading } from './platform/components';
import { Button } from '@orkobi/sdk-ui';

export function ModulesPage() {
  return <ModulesSection />;
}
export function SettingsPage() {
  const { messages: t, theme, setTheme, locale, setLocale, saved } = usePreferences();
  const themes = [
    { value: 'light', label: 'light', description: 'lightDescription', icon: Sun },
    { value: 'dark', label: 'dark', description: 'darkDescription', icon: Moon },
    { value: 'system', label: 'automatic', description: 'automaticDescription', icon: Monitor },
  ] as const;
  return (
    <>
      <PageHeading title={t.settingsTitle} description={t.settingsDescription} />
      <section className="settings-panel">
        <fieldset>
          <legend>{t.appearance}</legend>
          <p className="field-description">{t.appearanceDescription}</p>
          <div className="theme-options">
            {themes.map(({ value, label, description, icon: Icon }) => (
              <label className={`theme-option ${theme === value ? 'is-selected' : ''}`} key={value}>
                <input
                  type="radio"
                  name="theme"
                  value={value}
                  checked={theme === value}
                  onChange={() => setTheme(value)}
                />
                <Icon size={23} aria-hidden="true" />
                <strong>{t[label]}</strong>
                <small>{t[description]}</small>
                {theme === value && (
                  <Check size={16} className="selection-check" aria-hidden="true" />
                )}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="language-setting">
          <div>
            <label htmlFor="preferred-language">{t.language}</label>
            <p>{t.languageDescription}</p>
          </div>
          <select
            id="preferred-language"
            value={locale}
            onChange={(event) => setLocale(event.target.value === 'en' ? 'en' : 'fr')}
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </div>
        <p className={`save-status ${saved ? '' : 'save-warning'}`} role="status">
          {saved ? <Check size={16} /> : <CircleHelp size={16} />}
          <span>{saved ? t.preferenceSaved : t.preferenceNotSaved}</span>
        </p>
      </section>
    </>
  );
}
export function StatusPage() {
  const platform = usePlatform();
  const { messages: t, locale } = usePreferences();
  const { data, loading, error, refresh } = useBootstrap();
  const state = (available: boolean) => (
    <span
      className={`service-state ${loading ? 'checking' : available ? 'available' : 'unavailable'}`}
    >
      <span className="status-dot" />
      {loading ? t.pending : available ? t.operational : t.unavailable}
    </span>
  );
  return (
    <>
      <PageHeading
        title={t.systemTitle}
        description={t.systemDescription}
        action={
          <Button
            variant="secondary"
            onClick={() => {
              refresh();
              void platform.refresh();
            }}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'is-refreshing' : ''} />
            {loading ? t.refreshing : t.refresh}
          </Button>
        }
      />
      <section className="service-panel" aria-busy={loading}>
        <div className="service-table-heading">
          <span>{t.service}</span>
          <span>{t.state}</span>
        </div>
        <div className="service-row">
          <div>
            <h2>{t.bffName}</h2>
            <p>{t.bffDescription}</p>
          </div>
          {state(!error && data !== null)}
        </div>
        <div className="service-row">
          <div>
            <h2>{t.coreName}</h2>
            <p>{t.coreDescription}</p>
          </div>
          {state(!error && data?.core.status === 'ok')}
        </div>
        <div className="service-row">
          <div>
            <h2>{t.databaseName}</h2>
            <p>{t.databaseDescription}</p>
          </div>
          {state(platform.status?.databaseReady === true)}
        </div>
        <div className="service-row">
          <div>
            <h2>{t.modulesServiceName}</h2>
            <p>{t.modulesServiceDescription}</p>
          </div>
          {state(platform.status?.modulesReady === true)}
        </div>
        <div className="checked-at">
          {loading
            ? t.refreshing
            : data
              ? `${t.checkedAt} : ${new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'medium' }).format(new Date(data.checkedAt))}`
              : t.connectionRecovery}
        </div>
      </section>
      {platform.session.user?.platformAdmin && <DiagnosticsPanel />}
      <div className="plain-note">
        <h2>{t.preparation}</h2>
        <p>{t.serviceNote}</p>
      </div>
    </>
  );
}
export function NotFoundPage() {
  const { messages: t } = usePreferences();
  return (
    <section className="not-found">
      <span className="not-found-number">404</span>
      <h1>{t.notFoundTitle}</h1>
      <p>{t.notFoundText}</p>
      <Button variant="primary" to="/">
        {t.home}
        <ArrowRight size={16} />
      </Button>
    </section>
  );
}
