import { BookmarkCheck, BookmarkPlus } from 'lucide-react';
import { useState } from 'react';
import { useMessages } from '@/shared/i18n';
import { Button } from '@/shared/ui';

interface SaveTemplateButtonProps {
  label: string;
  disabled?: boolean;
  onSave: () => void;
}

/** Says itself that it worked, since the messages of the app are behind the dialog. */
export function SaveTemplateButton({ label, disabled, onSave }: SaveTemplateButtonProps) {
  const { workflow } = useMessages();
  const [isSaved, setIsSaved] = useState(false);
  const Icon = isSaved ? BookmarkCheck : BookmarkPlus;
  return (
    <Button
      disabled={disabled}
      onClick={() => {
        if (isSaved) return;
        onSave();
        setIsSaved(true);
      }}
    >
      <Icon aria-hidden="true" className="size-4" />
      <span role="status">{isSaved ? workflow.savedAsTemplate : label}</span>
    </Button>
  );
}
