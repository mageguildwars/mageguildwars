import { useRef } from 'react';

import type { Snippet } from '../BbCodeToolbar/snippets';

/** Edits the text through the browser, so the field reports a normal change and Ctrl+Z keeps working */
export const useTextInsertion = () => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const replaceSelection = (textarea: HTMLTextAreaElement, text: string) => {
    textarea.focus();

    // Deprecated, but no other API adds to the undo history of a text field
    if (!document.execCommand('insertText', false, text)) {
      textarea.setRangeText(text, textarea.selectionStart, textarea.selectionEnd, 'end');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const insert = (snippet: Snippet) => {
    const textarea = textareaRef.current;

    if (!textarea) {
      return;
    }

    const { selectionEnd, selectionStart, value } = textarea;
    const { end, start, text } = snippet(value.slice(selectionStart, selectionEnd));

    replaceSelection(textarea, text);
    textarea.setSelectionRange(selectionStart + start, selectionStart + end);
  };

  /** Leaves the cursor after the new text */
  const replace = (start: number, end: number, text: string) => {
    const textarea = textareaRef.current;

    if (textarea) {
      textarea.setSelectionRange(start, end);
      replaceSelection(textarea, text);
    }
  };

  return { insert, replace, textareaRef };
};
