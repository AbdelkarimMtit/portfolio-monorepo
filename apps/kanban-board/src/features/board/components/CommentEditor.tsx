import { X } from 'lucide-react';
import { useLocale, useMessages } from '@/shared/i18n';
import { formatMoment } from '@/shared/lib/dates';
import { IconButton } from '@/shared/ui';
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
      <legend className="mb-1.5 font-medium text-muted">{messages.comments}</legend>
      {comments.map((comment) => (
        <div
          key={comment.id}
          className="flex items-start gap-2 rounded-xl bg-ground py-1.5 pr-1 pl-3"
        >
          <p className="min-w-0 flex-1 py-1 break-words whitespace-pre-wrap">
            {comment.text}
            <time dateTime={comment.at} className="mt-0.5 block text-xs text-muted">
              {formatMoment(comment.at, locale)}
            </time>
          </p>
          <IconButton
            icon={X}
            label={messages.deleteItem(comment.text)}
            onClick={() => {
              onChange(comments.filter((other) => other.id !== comment.id));
            }}
          />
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
