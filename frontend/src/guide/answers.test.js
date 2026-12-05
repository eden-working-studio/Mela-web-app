import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer, answerForIntent, isUrgentQuestion, STARTER_QUESTIONS, URGENT, TOPICS } from './answers.js';

const topic = (q) => TOPICS.find((t) => t.q === q).a;

test('danger words get the emergency answer first', () => {
  assert.deepEqual(answer('he is going to hit me'), URGENT.a);
});

test('common questions find the right answer', () => {
  assert.deepEqual(answer('how do i open the app'), topic('How do I open Mela?'));
  assert.deepEqual(answer('who receives my report?'), topic('Who gets my report?'));
  assert.deepEqual(answer('what is 731'), topic('What is 731?'));
  assert.deepEqual(answer('delete a photo'), topic('How do I delete a file?'));
  assert.deepEqual(answer('someone is coming, how do i hide it fast'), topic('How do I close Mela quickly?'));
  assert.deepEqual(answer('how to exit'), topic('How do I close Mela quickly?'));
  assert.deepEqual(answer('i forgot my pin what can i do'), topic('I forgot my PIN'));
});

test('starter questions answer themselves', () => {
  for (const t of TOPICS) assert.deepEqual(answer(t.q), t.a);
});

test('asking about the emergency PIN is not treated as an emergency', () => {
  assert.deepEqual(answer('What is the emergency PIN?'), topic('What is the emergency PIN?'));
});

test('starter prompts point to the curated answer for their topic', () => {
  for (const starter of STARTER_QUESTIONS) {
    assert.deepEqual(answerForIntent(starter.intent), answer(starter.question));
  }
});

test('unknown questions get the guide fallback', () => {
  assert.match(answer('what is the weather')[0], /guide/);
});

test('the offline fallback uses curated answers for known topics', () => {
  assert.deepEqual(answerForIntent('urgent'), URGENT.a);
  assert.deepEqual(answerForIntent('not-a-topic'), answer('what is the weather'));
  assert.deepEqual(answerForIntent('recoverPin'), topic('I forgot my PIN'));
});

test('known English danger phrases bypass model classification', () => {
  assert.equal(isUrgentQuestion('I am scared and being followed'), true);
  assert.equal(isUrgentQuestion('How do I open Mela?'), false);
});

test('the supplied Amharic questions get Amharic answers without a model', () => {
  const question = 'ሰው ቢመጣብኝ እንዴት መውጣት እችላለሁ';
  assert.equal(isUrgentQuestion(question), false);
  assert.deepEqual(answer(question), answerForIntent('hide', 'am'));
  assert.deepEqual(answer('እንዴት ለኤውላ ማመልከት እችላለሁ'), answerForIntent('reportRecipient', 'am'));
  assert.equal(isUrgentQuestion('የአደጋ ፒን ምንድነው?'), false);
});

test('Afaan Oromoo and Tigrinya questions use matching-language answers', () => {
  assert.deepEqual(answer('Akkamittan Mela bani?', 'am'), answerForIntent('open', 'om'));
  assert.deepEqual(answer('መላ ብኸመይ እከፍት?', 'am'), answerForIntent('open', 'ti'));
  assert.deepEqual(answer('Suuraa fi ragaa kuusuu', 'am'), answerForIntent('save', 'om'));
  assert.deepEqual(answer('ጸብጻበይ ኣብ ስልኪ እንተተዓቂቡ?', 'am'), answerForIntent('reportStatus', 'ti'));
});

test('the Oromo phrases from the screenshot get the correct Oromo topics', () => {
  assert.deepEqual(
    answer('qajeelfamaa koo enyuutu argachuu danda', 'en'),
    answerForIntent('privacy', 'om'),
  );
  assert.deepEqual(
    answer('pin irraanfachu', 'en'),
    answerForIntent('recoverPin', 'om'),
  );
});

test('the supplied Tigrinya questions are detected while the app is set to Afaan Oromoo', () => {
  assert.deepEqual(
    answer('ሪፖርት ከመይ ክንገብር ንኽእል', 'om'),
    answerForIntent('reportRecipient', 'ti'),
  );
  assert.deepEqual(
    answer('መላ ከመይ ክንጥቀሞ ንኽእል', 'om'),
    answerForIntent('overview', 'ti'),
  );
});

test('the question language takes priority over the app language', () => {
  assert.deepEqual(answer('How do I open Mela?', 'am'), topic('How do I open Mela?'));
  assert.deepEqual(answer('አሁን አደጋ ላይ ነኝ'), answerForIntent('urgent', 'am'));
});
