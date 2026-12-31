import {
  createStarterBoard,
  createWorkspace,
  useWorkspace,
  type WorkspaceStorage,
} from '@/features/board';
import { usePreferences } from '@/features/preferences';
import { downloadJson } from '@/shared/lib/downloadJson';
import { I18nContext, MESSAGES } from '@/shared/i18n';
import { Button } from '@/shared/ui';
import { StatusScreen } from './StatusScreen';
import { WorkspaceScreen } from './WorkspaceScreen';

export function App({ storage }: { storage: WorkspaceStorage }) {
  const [preferences, changePreferences] = usePreferences();
  const messages = MESSAGES[preferences.locale];
  const result = useWorkspace(storage, () =>
    createWorkspace(
      createStarterBoard(
        { ...messages.templates.basic, ...messages.starter },
        new Date().toISOString(),
      ),
    ),
  );

  function renderScreen() {
    switch (result.status) {
      case 'loading':
        return <StatusScreen title={messages.loading} />;
      case 'failed':
        return (
          <StatusScreen title={messages.loadError} hint={messages.loadErrorHint}>
            <Button tone="primary" onClick={result.retry}>
              {messages.retry}
            </Button>
          </StatusScreen>
        );
      case 'invalid':
        return (
          <StatusScreen title={messages.invalidBoard} hint={messages.invalidBoardHint}>
            <Button
              tone="primary"
              onClick={() => {
                downloadJson(result.stored, 'kanban-unreadable.json');
              }}
            >
              {messages.downloadCopy}
            </Button>
            <Button tone="danger" onClick={result.startAgain}>
              {messages.startAgain}
            </Button>
          </StatusScreen>
        );
      case 'ready':
        return (
          <WorkspaceScreen
            controls={result.controls}
            saveFailed={result.saveFailed}
            preferences={preferences}
            onChangePreferences={changePreferences}
          />
        );
    }
  }

  return <I18nContext value={preferences.locale}>{renderScreen()}</I18nContext>;
}
