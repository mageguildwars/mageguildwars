import { BbCodeEditor, type BbCodeEditorProps } from '../BbCodeEditor';
import { FormField, type FormFieldProps } from '../FormField';

type BbCodeFieldProps = FormFieldProps & Omit<BbCodeEditorProps, 'id'>;

export function BbCodeField({ error, hint, label, labelAction, ...props }: BbCodeFieldProps) {
  return (
    <FormField
      error={error}
      hint={hint}
      label={label}
      labelAction={labelAction}
      renderControl={(control) => <BbCodeEditor {...control} {...props} />}
    />
  );
}
