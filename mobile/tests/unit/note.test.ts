/// <reference types="jest" />
import { validateNote } from '../../src/lib/note';

test('одна літера після trim', () => {
  expect(validateNote(' а ')).toBe('а');
});

test('порожній рядок відхиляється', () => {
  expect(() => validateNote('')).toThrow();
});

test('рядок із пробілів відхиляється', () => {
  expect(() => validateNote('   ')).toThrow();
});

test('рівно 120 символів приймається', () => {
  const valid = 'а'.repeat(120);
  expect(validateNote(valid)).toBe(valid);
});

test('121 символ відхиляється', () => {
  const tooLong = 'а'.repeat(121);
  expect(() => validateNote(tooLong)).toThrow();
});
