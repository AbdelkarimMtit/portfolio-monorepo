import { useLocale, useMessages } from '@/shared/i18n';
import { formatMoment } from '@/shared/lib/dates';
import type { Activity } from '../model/board';

/** What happened to a card, newest first. */
export function ActivityList({ activity }: { activity: Activity[] }) {
  const messages = useMessages();
  const locale = useLocale();
  return (
    <details>
      <summary className="min-h-8 cursor-pointer font-medium text-muted">
        {messages.activity}
      </summary>
      <ol className="grid gap-1">
        {activity.toReversed().map((entry, index) => (
          <li key={`${entry.at}-${index}`}>
            {entry.type === 'moved'
              ? messages.activityMoved(entry.from, entry.to)
              : messages.activities[entry.type]}{' '}
            <time dateTime={entry.at} className="text-muted">
              {formatMoment(entry.at, locale)}
            </time>
          </li>
        ))}
      </ol>
    </details>
  );
}
