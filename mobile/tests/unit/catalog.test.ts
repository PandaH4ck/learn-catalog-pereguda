/// <reference types="jest" />
import { parseResources } from '../../src/lib/catalog';

test('відхиляє повторний id у каталозі', () => {
  const duplicate = [
    { id: 11, title: 'Налаштування DNS', minutes: 15 },
    { id: 11, title: 'Основи HTTP', minutes: 20 },
  ];
  expect(() => parseResources(duplicate)).toThrow();
});

test('прибирає крайові пробіли у title', () => {
  const input = [{ id: 12, title: '  Безпека TLS  ', minutes: 30 }];
  expect(parseResources(input)).toEqual([
    { id: 12, title: 'Безпека TLS', minutes: 30 },
  ]);
});
