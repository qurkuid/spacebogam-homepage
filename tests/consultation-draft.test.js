const test = require('node:test');
const assert = require('node:assert/strict');
const { harness, storage, fillResidential } = require('./helpers/consultation-two-page');
const key = 'spacebogam.consultationDraft.v2';

test('reload restores typing and previously saved fields only from session storage', () => {
  const session = storage(), local = storage();
  const app = harness({ session, local });
  app.input('13', 'QA draft');
  const reload = harness({ session, local });
  assert.equal(reload.stage.querySelector('#answer-13').value, 'QA draft');
  reload.input('10', '01000000000');
  const restored = harness({ session, local });
  assert.equal(restored.stage.querySelector('#answer-10').value, '01000000000');
  assert.equal(restored.stage.querySelector('#answer-13').value, 'QA draft');
  assert.equal(local.getItem(key), null);
});

test('restart clears prior input and assigns a fresh attempt', () => {
  const session = storage(), app = harness({ session });
  fillResidential(app);
  const previous = JSON.parse(session.getItem(key));
  app.nodes.restart.click();
  assert.equal(app.api.current(), 'contact');
  const next = JSON.parse(session.getItem(key));
  assert.notEqual(next.eventIds.lead_submit_success, previous.eventIds.lead_submit_success);
  assert.equal(next.answers.responses['13'], undefined);
  assert.equal(next.answers.responses['4'], undefined);
});

test('expired draft is discarded', () => {
  const session = storage(), app = harness({ session });
  fillResidential(app);
  const draft = JSON.parse(session.getItem(key));
  draft.updatedAt = Date.now() - 3 * 60 * 60 * 1000;
  session.setItem(key, JSON.stringify(draft));
  const reload = harness({ session });
  assert.equal(reload.api.current(), 'contact');
  assert.equal(reload.api.answers().responses['13'], undefined);
});

test('malformed or incompatible draft is discarded', () => {
  for (const value of ['{invalid', JSON.stringify({ version: 0 }),
    JSON.stringify({ version: 2, updatedAt: Date.now(), answers: { responses: {13: 'stale'} }, current: 'unknown' })]) {
    const session = storage();
    session.setItem(key, value);
    const app = harness({ session });
    assert.equal(app.api.current(), 'contact');
    assert.equal(app.api.answers().responses['13'], undefined);
    assert.notEqual(session.getItem(key), value);
  }
});

test('pending request restores the planning page and locks editing without resubmitting', () => {
  const session = storage(), app = harness({ session });
  fillResidential(app);
  const draft = JSON.parse(session.getItem(key));
  draft.pendingBody = JSON.stringify({ eventId: 'QA-SAME-ID' });
  draft.answers.consent = true;
  session.setItem(key, JSON.stringify(draft));
  const posted = [];
  const reload = harness({ session, fetch: async url => { posted.push(url); return { ok: true }; } });
  assert.equal(reload.api.current(), 'planning');
  assert.equal(reload.nodes.back.disabled, true);
  assert.equal(reload.nodes.restart.disabled, true);
  assert.equal(reload.nodes.next.disabled, false);
  assert.match(reload.nodes.next.textContent, /다시 확인/);
  assert.equal(JSON.parse(session.getItem(key)).pendingBody, draft.pendingBody);
  assert.equal(posted.some(url => url.endsWith('/submit')), false);
});

test('blocked storage still permits residential intake', () => {
  const deny = () => { throw Error('blocked'); };
  const blocked = { getItem: deny, setItem: deny, removeItem: deny };
  const app = harness({ session: blocked, local: blocked });
  fillResidential(app);
  assert.equal(app.api.current(), 'planning');
});
