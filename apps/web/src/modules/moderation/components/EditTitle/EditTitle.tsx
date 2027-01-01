'use client';

import { use } from 'react';

import { getErrorMessage } from 'common/api';

import { useTitle } from '../../api';
import { DeleteTitleSection } from '../DeleteTitleSection';
import { TitleForm } from '../TitleForm';
import { TitleHolders } from '../TitleHolders';

type EditTitleProps = { params: Promise<{ titleId: string }> };

export function EditTitle({ params }: EditTitleProps) {
  const { titleId } = use(params);
  const { data: title, error } = useTitle(titleId);

  if (!title) {
    return error && <p className="text-muted-foreground">{getErrorMessage(error)}</p>;
  }

  return (
    <>
      <TitleForm title={title} />
      <TitleHolders holders={title.holders} titleId={titleId} />
      <DeleteTitleSection holderCount={title.holders.length} titleId={titleId} />
    </>
  );
}
