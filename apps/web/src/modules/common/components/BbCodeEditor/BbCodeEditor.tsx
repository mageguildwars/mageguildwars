'use client';

import { type ChangeEvent, type ComponentProps, type SyntheticEvent, useId, useState } from 'react';

import { BbCodeAudience } from '../BbCodeAudience';
import { BbCodePreview } from '../BbCodePreview';
import { BbCodeToolbar } from '../BbCodeToolbar';
import { Tabs, TabsContent, TabsList, TabsTrigger, Textarea } from '../ui';
import { useAudiencePicker } from './useAudiencePicker';
import { useTextInsertion } from './useTextInsertion';

export type BbCodeEditorProps = Omit<
  ComponentProps<'textarea'>,
  'onKeyDown' | 'onSelect' | 'ref' | 'value'
> & {
  /** False for texts nobody signs, where `[hide]` makes no sense */
  hasAuthor?: boolean;
  /** False when somebody else's text is edited, to which `[misja]` cannot be added */
  isOwnText?: boolean;
  value: string;
};

export function BbCodeEditor({
  hasAuthor = true,
  isOwnText = true,
  onChange,
  value,
  ...props
}: BbCodeEditorProps) {
  const listId = useId();
  const { insert, replace, textareaRef } = useTextInsertion();
  const [cursor, setCursor] = useState<null | number>(null);
  const { activeIndex, audience, handleKeyDown, pick, query, suggestions } = useAudiencePicker({
    cursor,
    onReplace: replace,
    text: value,
  });

  const hasSuggestions = suggestions !== undefined && suggestions.length > 0;

  const trackCursor = ({
    currentTarget: { selectionEnd, selectionStart },
  }: SyntheticEvent<HTMLTextAreaElement>) =>
    setCursor(selectionStart === selectionEnd ? selectionStart : null);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    trackCursor(event);
    onChange?.(event);
  };

  return (
    <Tabs className="gap-0 rounded-lg border" defaultValue="text">
      <div className="border-b p-1.5">
        <TabsList>
          <TabsTrigger value="text">Treść</TabsTrigger>
          <TabsTrigger value="preview">Podgląd</TabsTrigger>
        </TabsList>
      </div>
      {/* Stays mounted so that switching tabs does not lose the undo history */}
      <TabsContent keepMounted value="text">
        <div className="border-b p-1.5">
          <BbCodeToolbar
            focusRef={textareaRef}
            hasAuthor={hasAuthor}
            isOwnText={isOwnText}
            onInsert={insert}
          />
        </div>
        <Textarea
          className="max-h-[70vh] min-h-40 rounded-t-none border-0"
          {...props}
          ref={textareaRef}
          aria-activedescendant={hasSuggestions ? `${listId}-${activeIndex}` : undefined}
          aria-controls={hasSuggestions ? listId : undefined}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onSelect={trackCursor}
          value={value}
        />
        {audience && (
          <BbCodeAudience
            activeIndex={activeIndex}
            ids={audience.ids}
            listId={listId}
            onPick={pick}
            query={query}
            suggestions={suggestions}
          />
        )}
      </TabsContent>
      <TabsContent value="preview">
        <BbCodePreview hasAuthor={hasAuthor} text={value} />
      </TabsContent>
    </Tabs>
  );
}
