import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import {
  addDays,
  formatDay,
  formatMoment,
  formatMonth,
  formatShortDay,
  formatWeekday,
  toIsoDate,
} from './dates';
import { downloadJson } from './downloadJson';
import { useQueryParam } from './useQueryParam';

it('writes a day the way each language does', () => {
  expect(formatDay('2026-05-04', 'en-GB')).toBe('4 May 2026');
  expect(formatDay('2026-05-04', 'de')).toBe('4. Mai 2026');
  expect(formatShortDay('2026-05-04', 'de')).toBe('4. Mai');
  expect(formatMonth('2026-05', 'de')).toBe('Mai 2026');
  expect(formatWeekday('2026-05-04', 'en')).toBe('Mon');
  expect(formatMoment('2026-05-04T10:00:00.000Z', 'en-GB')).toContain('4 May 2026');
});

it('counts days over the end of a month and a leap day', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
});

it('takes the day from the local time', () => {
  expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
});

it('offers a file and frees its address', () => {
  URL.createObjectURL = vi.fn(() => 'blob:file');
  const revoke = vi.fn();
  URL.revokeObjectURL = revoke;
  const names: string[] = [];
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    names.push(this.download);
  });
  downloadJson({ a: 1 }, 'a.json');
  expect(names).toEqual(['a.json']);
  expect(revoke).toHaveBeenCalledWith('blob:file');
});

it('keeps a value in the address', () => {
  const first = renderHook(() => useQueryParam('q'));
  const second = renderHook(() => useQueryParam('q'));
  act(() => {
    first.result.current[1]('due:week');
  });
  expect(second.result.current[0]).toBe('due:week');
  expect(window.location.search).toBe('?q=due%3Aweek');
  act(() => {
    first.result.current[1]('');
  });
  expect(window.location.search).toBe('');
});
