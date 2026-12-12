import { BadRequestException } from '@nestjs/common';

export function toIntId(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const n =
    typeof value === 'number' ? value : Number.parseInt(String(value), 10);
  if (!Number.isInteger(n) || n < 1) {
    return undefined;
  }
  return n;
}

export function parseIntId(value: unknown, fieldName: string): number {
  const id = toIntId(value);
  if (id === undefined) {
    throw new BadRequestException(`${fieldName} must be a positive integer`);
  }
  return id;
}