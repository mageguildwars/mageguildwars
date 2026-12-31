import { HttpStatus, Param, ParseUUIDPipe } from '@nestjs/common';

/** A malformed id cannot belong to anything, so it answers like an unknown one */
export const UuidParam = (name: string) =>
  Param(name, new ParseUUIDPipe({ errorHttpStatusCode: HttpStatus.NOT_FOUND }));
