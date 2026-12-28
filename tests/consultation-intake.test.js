const test = require('node:test');
const assert = require('node:assert/strict');
const { harness, storage, fillResidential, fillCommercial, settle, Element } = require('./helpers/consultation-two-page');

function mount(search = '', sessionQa = false) {
  const ads = [], events = [], requests = [], timers = new Map();
  const script = new Element('script');
  let mode = 'success', timerId = 0;
  const session = storage();
  if (sessionQa) session.setItem('spacebogam_funnel_is_test', 'true');
  const h = harness({ search, session, gtag: (...args) => events.push(args),
    fetch: (url, options = {}) => {
      if (!url.endsWith('/api/consultation/submit')) return Promise.resolve({ ok: true });
      requests.push(JSON.parse(options.body));
      if (mode === 'pending') return new Promise((resolve, reject) =>
        options.signal.addEventListener('abort', () => reject(Object.assign(new Error('mock timeout'), { name: 'AbortError' }))));
      return Promise.resolve({ ok: mode === 'success', status: mode === 'success' ? 201 : 500,
        json: async () => mode === 'success' ? { success: true, consultReqId: 888 }
          : { success: false, error: 'must not leak private server text' } });
    }
  });
  h.context.window.wcs = { trans: value => ads.push(['naver', value]) };
  h.context.fbq = (...args) => ads.push(['meta', ...args]);
  const query = h.context.document.querySelector;
  h.context.document.querySelector = sel => sel.includes('script[') ? script : query(sel);
  h.context.setTimeout = (fn, delay) => { const id = ++timerId; timers.set(id, { fn, delay }); return id; };
  h.context.clearTimeout = id => timers.delete(id);
  if (search.includes('commercial')) fillCommercial(h);
  else fillResidential(h);
  h.stage.querySelector('.consent').querySelector('input').change(true);
  return { ...h, ads, events, requests, timers, script, setMode: value => { mode = value; } };
}

test('residential and commercial submit once with consent and no personal answers in analytics', async () => {
  for (const type of ['residential', 'commercial']) {
    const h = mount('?type=' + type);
    h.next(); h.next(); await settle();
    assert.equal(h.requests.length, 1, h.error());
    const [data] = h.requests;
    assert.equal(data.type, type);
    if (type === 'residential') {
      assert.equal(data.consent, true);
      assert.equal(data.answers['4'], '34.5');
      assert.equal(data.commercialLead, undefined);
    } else {
      assert.equal(data.commercialLead.consent, true);
      assert.equal(data.commercialLead.area, '35');
    }
    assert.equal(h.api.current(), 'success');
    assert.equal(h.ads.filter(e => e[0] === 'naver').length, 1);
    assert.equal(h.context.window.wcs_add.wa, 's_7702568df18');
    assert.equal(h.ads.filter(e => e[0] === 'meta' && e[2] === 'Lead').length, 0, 'no browser Lead without optional consent');
    assert.equal(h.events.filter(e => e[1] === 'lead_submit_success').length, 1);
    assert.ok(h.events.some(e => e[1] === 'consult_step_complete_contact'));
    assert.ok(h.events.every(e => /^[a-z][a-z0-9_]*$/.test(e[1])));
    assert.doesNotMatch(JSON.stringify(h.events), /테스트|010-?0000-?0000/);
  }
});

test('query and persisted QA sessions exclude Naver, Meta and GA conversions', async () => {
  for (const [query, session] of [['?is_test=true', false], ['', true]]) {
    const h = mount(query, session);
    h.next(); await settle();
    assert.equal(h.api.current(), 'success');
    assert.equal(h.ads.length, 0);
    assert.equal(h.events.filter(e => e[1] === 'lead_submit_success').length, 0);
    assert.equal(h.requests[0].marketingAttribution.is_test, 'true');
  }
});

test('response failure and timeout retain identical submission for a safe retry', async () => {
  for (const mode of ['server', 'pending']) {
    const h = mount();
    h.nodes['consultation-help'] = { href: 'https://example.com/support' };
    h.setMode(mode); h.next(); await settle();
    if (mode === 'pending') {
      assert.equal(h.nodes.next.disabled, true);
      const timeout = [...h.timers.values()].find(t => t.delay === 30000);
      assert.ok(timeout);
      timeout.fn(); await settle();
    }
    assert.equal(h.nodes.next.disabled, false);
    assert.equal(h.nodes.back.disabled, true);
    assert.match(h.nodes.next.textContent, /결과 다시 확인/);
    assert.doesNotMatch(h.error(), /private server/);
    const help = h.stage.querySelector('#form-error').querySelector('a');
    assert.equal(help.href, 'https://example.com/support');
    assert.equal(help.rel, 'noopener noreferrer');
    h.setMode('success'); h.next(); await settle();
    assert.equal(h.requests.length, 2);
    assert.deepEqual(h.requests[0], h.requests[1]);
    assert.equal(h.api.current(), 'success');
    assert.equal(h.events.filter(e => e[1] === 'consult_submit_failure').length, 1);
  }
});

test('late Naver SDK sends once using the existing script', async () => {
  const h = mount();
  delete h.context.window.wcs;
  h.next(); await settle();
  assert.equal(h.ads.some(e => e[0] === 'naver'), false);
  h.context.window.wcs = { trans: value => h.ads.push(['naver', value]) };
  h.script.listeners.load();
  assert.equal(h.ads.filter(e => e[0] === 'naver').length, 1);
  assert.equal(h.context.window.wcs_add.wa, 's_7702568df18');
});
