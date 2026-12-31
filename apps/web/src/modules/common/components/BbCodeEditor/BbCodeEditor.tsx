'use client';

import type { ComponentProps } from 'react';

import { BbCodePreview } from '../BbCodePreview';
import { BbCodeToolbar } from '../BbCodeToolbar';
import { Tabs, TabsContent, TabsList, TabsTrigger, Textarea } from '../ui';
import { useTextInsertion } from './useTextInsertion';

export type BbCodeEditorProps = Omit<ComponentProps<'textarea'>, 'ref' | 'value'> & {
  /** False for texts nobody signs, where `[hide]` makes no sense */
  hasAuthor?: boolean;
  value: string;
};

export function BbCodeEditor({ hasAuthor = true, value, ...props }: BbCodeEditorProps) {
  const { insert, textareaRef } = useTextInsertion();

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
          <BbCodeToolbar focusRef={textareaRef} hasAuthor={hasAuthor} onInsert={insert} />
        </div>
        <Textarea
          className="max-h-[70vh] min-h-40 rounded-t-none border-0"
          {...props}
          ref={textareaRef}
          value={value}
        />
      </TabsContent>
      <TabsContent value="preview">
        <BbCodePreview hasAuthor={hasAuthor} text={value} />
      </TabsContent>
    </Tabs>
  );
}
