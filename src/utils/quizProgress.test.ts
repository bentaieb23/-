import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIZ_QUESTIONS } from '../data/quiz';
import {
  calculateQuizProgressStats,
  filterQuizQuestions,
  getAvailableSections,
  getQuestionSectionId,
  parseQuizProgress,
  toggleQuestionStatus,
} from './quizProgress';

test('every quiz question maps to a known available section', () => {
  const sections = getAvailableSections(QUIZ_QUESTIONS);
  const sectionIds = new Set(sections.map((s) => s.id));

  assert.ok(sections.length >= 4);
  for (const q of QUIZ_QUESTIONS) {
    const sid = getQuestionSectionId(q.id);
    assert.ok(sectionIds.has(sid), `Question ${q.id} should map to a listed section`);
  }
});

test('toggleQuestionStatus handles marking, switching, and unmarking', () => {
  const initial = {};
  const mastered = toggleQuestionStatus(initial, 'q-1', 'mastered');
  assert.deepEqual(mastered, { 'q-1': 'mastered' });

  const switched = toggleQuestionStatus(mastered, 'q-1', 'review');
  assert.deepEqual(switched, { 'q-1': 'review' });

  const cleared = toggleQuestionStatus(switched, 'q-1', 'review');
  assert.deepEqual(cleared, {});
});

test('filterQuizQuestions filters accurately by section and type', () => {
  const progress = {
    'q-1': 'mastered' as const,
    'q-2': 'review' as const,
    'q-6': 'review' as const,
  };

  const ch2All = filterQuizQuestions(QUIZ_QUESTIONS, progress, 'ch-2', 'all');
  assert.deepEqual(
    ch2All.map((q) => q.id),
    ['q-2', 'q-6', 'q-7'],
  );

  const ch2Review = filterQuizQuestions(QUIZ_QUESTIONS, progress, 'ch-2', 'review');
  assert.deepEqual(
    ch2Review.map((q) => q.id),
    ['q-2', 'q-6'],
  );

  const trapsOnly = filterQuizQuestions(QUIZ_QUESTIONS, progress, 'all', 'فخ امتحاني');
  assert.ok(trapsOnly.length > 0);
  assert.ok(trapsOnly.every((q) => q.difficulty === 'فخ امتحاني'));

  const masteredOnly = filterQuizQuestions(QUIZ_QUESTIONS, progress, 'all', 'mastered');
  assert.deepEqual(
    masteredOnly.map((q) => q.id),
    ['q-1'],
  );

  const unmarkedInCh2 = filterQuizQuestions(QUIZ_QUESTIONS, progress, 'ch-2', 'unmarked');
  assert.deepEqual(
    unmarkedInCh2.map((q) => q.id),
    ['q-7'],
  );
});

test('calculateQuizProgressStats computes counts and percentage correctly', () => {
  const stats = calculateQuizProgressStats(QUIZ_QUESTIONS, {
    'q-1': 'mastered',
    'q-2': 'mastered',
    'q-3': 'mastered',
    'q-4': 'review',
  });

  assert.equal(stats.total, 12);
  assert.equal(stats.masteredCount, 3);
  assert.equal(stats.reviewCount, 1);
  assert.equal(stats.masteredPercent, 25);

  const emptyStats = calculateQuizProgressStats([], {});
  assert.deepEqual(emptyStats, {
    total: 0,
    masteredCount: 0,
    reviewCount: 0,
    masteredPercent: 0,
  });
});

test('parseQuizProgress sanitizes invalid JSON and unexpected values', () => {
  assert.deepEqual(parseQuizProgress(null), {});
  assert.deepEqual(parseQuizProgress('not-json'), {});
  assert.deepEqual(parseQuizProgress('["mastered"]'), {});
  assert.deepEqual(
    parseQuizProgress(
      JSON.stringify({ 'q-1': 'mastered', 'q-2': 'review', 'q-3': 'invalid', 'q-4': 123 }),
    ),
    { 'q-1': 'mastered', 'q-2': 'review' },
  );
});
