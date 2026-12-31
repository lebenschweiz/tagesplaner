// node --test tests/review.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as review from '../js/review.js';

test('Notizen: ISO-Wochenjahr statt Kalenderjahr des Montags', () => {
  for (const [date, key] of [['2029-01-01','2029-W01'], ['2029-12-31','2030-W01'], ['2030-01-06','2030-W01'], ['2021-01-01','2020-W53']]) {
    assert.equal(review.period('week', date).key, key);
  }
});

test('Vergleich: laufender Monat, kurzer Februar, abgeschlossener Monat', () => {
  for (const [date, today, expected] of [
    ['2029-04-10','2029-04-10','2029-03-10'],
    ['2028-03-30','2028-03-30','2028-02-29'],
    ['2029-04-10','2029-05-01','2029-03-31'],
    ['2029-04-30','2029-04-30','2029-03-31'],
    ['2029-01-01','2029-01-01','2028-12-01']
  ]) {
    const prev = review.comparisonPeriod(review.period('month', date), today);
    assert.equal(prev.to, expected);
  }
});
