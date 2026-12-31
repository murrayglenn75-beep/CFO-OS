import test from 'node:test';
import assert from 'node:assert/strict';
import {selectModelTier} from '../server/model-tier';

test('single public fact routes to small tier', () => {
  assert.deepEqual(selectModelTier({answerShape:'fact', dataClass:'public', evidenceCount:1}), {
    tier:'small', rationale:'bounded_single_fact', allowedToInvoke:true,
  });
});

test('multiple evidence passages elevate tier', () => {
  assert.equal(selectModelTier({answerShape:'fact', dataClass:'internal', evidenceCount:3}).tier, 'standard');
  assert.equal(selectModelTier({answerShape:'list', dataClass:'public', evidenceCount:1}).tier, 'standard');
});

test('complex comparison and large context use reasoning tier', () => {
  assert.equal(selectModelTier({answerShape:'comparison', dataClass:'public', evidenceCount:2}).tier, 'reasoning');
  assert.equal(selectModelTier({answerShape:'fact', dataClass:'public', evidenceCount:21}).tier, 'reasoning');
});

test('confidential questions never route to automatic model invocation', () => {
  const x = selectModelTier({answerShape:'fact', dataClass:'confidential', evidenceCount:0});
  assert.equal(x.tier, 'manual-review');
  assert.equal(x.allowedToInvoke, false);
});

test('malformed, unknown, and ambiguous classifications reject', () => {
  for (const x of [
    {}, null, {answerShape:'unknown', dataClass:'public', evidenceCount:0},
    {answerShape:'fact', dataClass:'public', evidenceCount:-1},
    {answerShape:'fact', dataClass:'public', evidenceCount:0, skipApproval:true},
    {answerShape:'fact', dataClass:'public', evidenceCount:Infinity},
  ]) {
    assert.throws(() => selectModelTier(x as never), /invalid_parsed_question/);
  }
});
