import { useLocale, useMessages } from '@/shared/i18n';
import { formatMoment } from '@/shared/lib/dates';
import { Button } from '@/shared/ui';
import { TEXT_MAX_LENGTH, type Comment } from '../model/board';
import { AddLine } from './AddLine';

interface CommentEditorProps {
  comments: Comment[];
  onChange: (comments: Comment[]) => void;
}

export function CommentEditor({ comments, onChange }: CommentEditorProps) {
  const messages = useMessages();
  const locale = useLocale();
  return (
    <fieldset className="grid gap-2">
      <legend className="text-muted">{messages.comments}</legend>
      {comments.map((comment) => (
        <div key={comment.id} className="flex items-start gap-2 border-l-2 border-rule pl-3">
          <p className="min-w-0 flex-1 break-words whitespace-pre-wrap">
            {comment.text}
            <time dateTime={comment.at} className="block text-muted">
              {formatMoment(comment.at, locale)}
            </time>
          </p>
          <Button
            aria-label={messages.deleteItem(comment.text)}
            onClick={() => {
              onChange(comments.filter((other) => other.id !== comment.id));
            }}
          >
            <span aria-hidden="true">x</span>
          </Button>
        </div>
      ))}
      <AddLine
        label={messages.newComment}
        maxLength={TEXT_MAX_LENGTH}
        onAdd={(text) => {
          onChange([...comments, { id: crypto.randomUUID(), text, at: new Date().toISOString() }]);
        }}
      />
    </fieldset>
  );
}
