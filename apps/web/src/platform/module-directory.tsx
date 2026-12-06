import { useState } from 'react';
import { Button, Notice, EmptyState } from '@orkobi/sdk-ui';
import type { ModuleSummary } from '@orkobi/contracts';
import { usePreferences } from '../preferences-context';
import { usePlatform } from './context';
import { usePlatformResource } from './hooks';
import { ResourceNotice, TaskForm, PageHeading } from './components';

export function ModulesSection({ compact = false }: { compact?: boolean }) {
  const { locale } = usePreferences(),
    fr = locale === 'fr';
  const { session, post } = usePlatform();
  const [revision, setRevision] = useState(0);
  const org = session.organizations.find((o) => o.id === session.activeOrganizationId);
  const canRead = org?.permissions.includes('modules:read') ?? false;
  const resource = usePlatformResource<{ modules: ModuleSummary[] }>(
    session.user && canRead ? 'modules' : null,
    revision,
  );
  return (
    <section className="platform-panel">
      {compact ? <h2>Applications</h2> : <PageHeading title="Applications" />}
      {!session.user ? (
        <Notice>{fr ? 'Connectez-vous pour accéder au Core.' : 'Sign in to access Core.'}</Notice>
      ) : !org ? (
        <Notice>{fr ? 'Choisissez une organisation.' : 'Choose an organization.'}</Notice>
      ) : !canRead ? (
        <Notice tone="error">
          {fr
            ? 'Vous ne disposez pas du droit de consulter les applications.'
            : 'You cannot view applications.'}
        </Notice>
      ) : (
        <>
          <ResourceNotice
            loading={resource.loading}
            error={resource.error}
            onRetry={() => setRevision((v) => v + 1)}
          />
          {!resource.loading && !resource.error && resource.data?.modules.length === 0 && (
            <EmptyState
              title={fr ? 'Aucune application installée' : 'No applications installed'}
              description={
                fr
                  ? 'Le Core est prêt. Les applications seront ajoutées ultérieurement sous forme de packages indépendants.'
                  : 'Core is ready. Applications will be added later as independent packages.'
              }
            />
          )}
          {(resource.data?.modules ?? []).slice(0, compact ? 4 : undefined).map((module) => (
            <article key={module.id}>
              <h3>{module.name}</h3>
              <p>{module.description}</p>
              <p>{module.active ? (fr ? 'Activée' : 'Active') : fr ? 'Désactivée' : 'Inactive'}</p>
              {module.active && (
                <Button to={`/plugins/${module.id}`} variant="secondary">
                  {fr ? 'Ouvrir' : 'Open'}
                </Button>
              )}
              {org.permissions.includes('modules:write') && (
                <TaskForm
                  onSave={async () => {
                    await post(
                      `modules/${module.id}/${module.active ? 'deactivate' : 'activate'}`,
                      {},
                    );
                    setRevision((v) => v + 1);
                  }}
                  submit={
                    module.active ? (fr ? 'Désactiver' : 'Deactivate') : fr ? 'Activer' : 'Activate'
                  }
                  disabled={
                    !module.enabled ||
                    module.missingCapabilities.length > 0 ||
                    module.unsatisfiedDependencies.length > 0
                  }
                >
                  <></>
                </TaskForm>
              )}
            </article>
          ))}
        </>
      )}
    </section>
  );
}
