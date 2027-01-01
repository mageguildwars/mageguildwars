import { type ChangeEvent, type SubmitEvent, useState } from 'react';

import { type FormSchema, parseForm } from '@mageguildwars/contracts';
import { getApiErrorBody, getErrorMessage } from 'common/api';

type FormOptions<Values, Data> = {
  initialValues: Values;
  onSubmit: (data: Data) => Promise<unknown>;
  schema: FormSchema<Data>;
};

export type FieldProps = {
  error: string | undefined;
  name: string;
  onChange: (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => void;
  value: string;
};

/** Text form validated with a schema from contracts; errors returned by the API land in the same places */
export const useForm = <Values extends Record<string, string>, Data>({
  initialValues,
  onSubmit,
  schema,
}: FormOptions<Values, Data>) => {
  const [values, setValues] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showErrors = (fields: Record<string, string>, message?: string) => {
    const hasVisibleField = Object.keys(fields).some((name) => name in values);

    setFieldErrors(fields);
    setFormError(hasVisibleField ? undefined : message);
  };

  const setValue = (name: keyof Values & string, value: string) =>
    setValues((current) => ({ ...current, [name]: value }));

  const getFieldProps = (name: keyof Values & string): FieldProps => ({
    error: fieldErrors[name],
    name,
    onChange: ({ target }) => setValue(name, target.value),
    value: values[name] ?? '',
  });

  const reset = () => {
    setValues(initialValues);
    showErrors({});
  };

  const submit = async () => {
    const result = parseForm(schema, values);

    if (!result.success) {
      showErrors(result.fields, Object.values(result.fields)[0]);
      return;
    }

    showErrors({});
    setIsSubmitting(true);

    try {
      await onSubmit(result.data);
    } catch (error) {
      showErrors(getApiErrorBody(error)?.fields ?? {}, getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  return { fieldErrors, formError, getFieldProps, handleSubmit, isSubmitting, reset, setValue };
};
