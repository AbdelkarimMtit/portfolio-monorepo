import { useState } from 'react';
import { useMessages } from '@/shared/i18n';
import { SelectField } from '@/shared/ui';
import type { CardDraft } from '../model/board';
import { applyCardTemplate } from '../model/cardTemplates';
import { useBoardInfo } from './BoardInfo';

interface CardTemplateSelectProps {
  draft: CardDraft;
  onChange: (draft: CardDraft) => void;
}

/** Fills a new card from a template. A board without templates does not show it. */
export function CardTemplateSelect({ draft, onChange }: CardTemplateSelectProps) {
  const { workflow } = useMessages();
  const { cardTemplates } = useBoardInfo().board;
  const [templateId, setTemplateId] = useState('');
  if (cardTemplates.length === 0) return null;
  return (
    <SelectField
      label={workflow.template}
      value={templateId}
      options={[
        { value: '', label: workflow.noTemplate },
        ...cardTemplates.map(({ id, name }) => ({ value: id, label: name })),
      ]}
      onValueChange={(chosenId) => {
        setTemplateId(chosenId);
        const template = cardTemplates.find(({ id }) => id === chosenId);
        onChange(applyCardTemplate(draft, template));
      }}
    />
  );
}
