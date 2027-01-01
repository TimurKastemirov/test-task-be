import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';

/** Header with the current user's id (temporary, until authentication exists). */
export const USER_ID_HEADER = 'x-user-id';

/** Parses the header value; returns null unless it is a positive integer. */
export function parseUserId(
  value: string | string[] | undefined,
): number | null {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return null;
  }
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

/**
 * Current user's id from the X-User-Id header. Responds 400 if it is missing or invalid.
 * When authentication is added, only this decorator changes.
 */
export const CurrentUserId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): number => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const userId = parseUserId(request.headers[USER_ID_HEADER]);
    if (userId === null) {
      throw new BadRequestException(
        `Header ${USER_ID_HEADER} must be a positive integer`,
      );
    }
    return userId;
  },
);
