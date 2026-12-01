const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const canvasScales = [];

class Element {
  constructor(tag = 'div') {
    this.tag = tag;
    this.children = [];
    this.listeners = {};
    this.attributes = {};
    this.style = {};
    this.className = '';
    this.textContent = '';
    this.value = '';
  }
  appendChild(child) { this.children.push(child); child.parent = this; return child; }
  replaceChildren(...children) { this.children = []; children.forEach(child => this.appendChild(child)); }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
  getAttribute(name) { return this.attributes[name]; }
  addEventListener(name, listener) { this.listeners[name] = listener; }
  click() { this.listeners.click?.({ preventDefault() {} }); }
  input(value) {
    this.value = value;
    for (let node = this; node; node = node.parent) node.listeners.input?.({ target: this });
  }
  change(value) { if (this.type === 'checkbox') this.checked = value; else this.value = value; this.listeners.change?.({}); }
  showModal() { this.open = true; }
  close() { this.open = false; this.listeners.close?.({}); }
  focus() { this.focused = true; }
  matches(selector) {
    return this.tag === 'select' || selector.includes(`input[type="${this.type}"]`);
  }
  getContext() { return { fillRect() {}, translate() {}, scale(x, y) { canvasScales.push([x, y]); }, drawImage() {} }; }
  toBlob(callback, type) { callback(new Blob(['flipped-image'], { type })); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  querySelectorAll(selector) {
    const fieldset = selector.match(/^\[data-question-id="([^"]+)"\]$/);
    const match = node => fieldset ? node.attributes['data-question-id'] === fieldset[1]
      : selector === '[aria-invalid]' ? 'aria-invalid' in node.attributes
      : selector.startsWith('#') ? node.id === selector.slice(1)
      : /^[a-z0-9,]+$/.test(selector) ? selector.split(',').includes(node.tag)
      : selector === '.input-row input' ? node.tag === 'input' && node.parent?.className === 'input-row'
        : node.className.split(' ').includes(selector.slice(1));
    const result = [];
    const visit = node => node.children.forEach(child => { if (match(child)) result.push(child); visit(child); });
    visit(this);
    return result;
  }
}


const root = path.join(__dirname, '../reports/consultation-step-prototype-20260928');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
function storage() { const values = new Map(); return { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }; }
function harness({ session = storage(), fetch, search = '?utm_campaign=grouped_qa', gtag } = {}) {
  const nodes = Object.fromEntries(['stage','next','back','skip','restart','progress-fill','kakao-quick-consultation'].map(id => [id, new Element()]));
  const progress = new Element();
  const context = { document: {
    documentElement: { dataset: {} }, getElementById: id => nodes[id], querySelector: selector => selector === '.progress' ? progress : null,
    createElement: tag => new Element(tag), createTextNode: value => Object.assign(new Element('#text'), { textContent: value }), head: new Element('head')
  }, window: { SB_APT_INDEX: [], SB_APT_DONGS: {qa:['111동']}, scrolls: [], scrollTo(value) { this.scrolls.push(value); }, addEventListener() {} }, location: { search, pathname: '/consultation/', href: 'http://localhost/consultation/?is_test=1' },
    innerWidth: 390, sessionStorage: session, localStorage: storage(), URLSearchParams, Blob, FormData, AbortController,
    setTimeout, clearTimeout, fetch, gtag, crypto: require('node:crypto').webcrypto,
    createImageBitmap: async () => ({ width: 100, height: 80, close() {} }),
    URL: { createObjectURL: file => 'blob:test/' + file.name, revokeObjectURL() {} }
  };
  vm.runInNewContext(read('consultation-questions.js'), context);
  const source = read('flow.js').replace(/\}\)\(\);\s*$/, `window.test = {
    answers: () => answers, current: () => current, index: () => questionIndex, questions: questionList, group: groupQuestions,
    payload: submissionPayload, render, validate: questionError, save: saveDraft,
    plan: openPlanPreview, image: imageForSubmission, dong: renderDong, submit: submitConsultation, pending: () => pendingBody
  };})();`);
  vm.runInNewContext(source, context);
  const api = context.window.test;
  const stage = nodes.stage;
  const all = predicate => { const found = []; const visit = node => { if (predicate(node)) found.push(node); node.children.forEach(visit); }; visit(stage); return found; };
  return { context, nodes, api, all, stage, next: () => nodes.next.click(), title: () => stage.children[1].textContent,
    input: (id, value) => { const field = all(node => node.id === 'answer-' + id)[0]; assert.ok(field, 'input ' + id); field.type === 'select' || field.tag === 'select' ? field.change(value) : field.input(value); },
    button: text => { const button = all(node => node.tag === 'button' && (node.textContent === text || node.children.some(child => child.textContent === text)))[0]; assert.ok(button, text); button.click(); },
    error: () => stage.querySelector('#form-error')?.textContent
  };
}
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise(resolve => setImmediate(resolve)); };
function fillResidential(h, { detail = '' } = {}) {
  assert.equal(h.api.current(), 'contact');
  assert.deepEqual(Array.from(h.api.group(), question => String(question.id)), ['13', '10', '15', '4', '5', 'currentState']);
  h.input('13', '테스트');
  h.input('10', '010-0000-0000');
  h.input('15', '부산광역시 연제구 해맞이로 23');
  h.input('4', '34.5');
  if (detail) h.input('8', detail);
  h.input('currentState', 'vacant');
  h.next();
  assert.equal(h.api.current(), 'planning');
  assert.deepEqual(Array.from(h.api.group(), question => String(question.id)).slice(0, 2), ['21', '12']);
  h.input('21', '5천만~6천만원');
  h.button('거실');
}

async function run() {
  const occupancy = harness({ search: '?is_test=1' });
  const stateOptions = () => occupancy.stage.querySelector('#answer-currentState').children.map(option => option.textContent);
  assert.deepEqual(stateOptions(), ['선택해 주세요', '공실', '세입자 거주중(실측가능)', '세입자 거주중(실측불가)', '현재 거주중']);
  assert.equal(occupancy.stage.querySelector('#answer-measurementAvailableDate'), null);
  occupancy.input('currentState', 'tenant_unmeasurable');
  assert.ok(occupancy.stage.querySelector('#answer-measurementAvailableDate'));
  const measurement = occupancy.api.group().find(question => question.id === 'measurementAvailableDate');
  assert.equal(occupancy.api.validate(measurement), '', 'measurement date can remain undecided');
  occupancy.input('measurementAvailableDate', '2020-01-01');
  assert.match(occupancy.api.validate(measurement), /今日|오늘/);
  occupancy.input('measurementAvailableDate', '2099-01-01');
  assert.equal(occupancy.api.validate(measurement), '');
  assert.match(occupancy.api.payload(null).answers['7'], /세입자 거주중\(실측불가\)/);
  assert.match(occupancy.api.payload(null).answers['7'], /실측 가능 날짜: 2099-01-01/);
  const resumedOccupancy = harness({ session: occupancy.context.sessionStorage, search: '?is_test=1' });
  assert.equal(resumedOccupancy.stage.querySelector('#answer-measurementAvailableDate').value, '2099-01-01');
  occupancy.input('currentState', 'tenant_measurable');
  assert.equal(occupancy.stage.querySelector('#answer-measurementAvailableDate'), null);
  assert.equal(occupancy.api.answers().responses.measurementAvailableDate, undefined);
  assert.doesNotMatch(occupancy.api.payload(null).answers['7'], /실측 가능 날짜/);
  occupancy.input('currentState', 'tenant_unmeasurable');
  occupancy.input('measurementAvailableDate', '2099-01-01');
  occupancy.button('상가·상업공간');
  assert.equal(occupancy.stage.querySelector('#answer-measurementAvailableDate'), null);
  assert.equal(occupancy.api.answers().responses.measurementAvailableDate, undefined);
  assert.deepEqual(stateOptions(), ['선택해 주세요', '공실이에요', '거주·영업 중이에요', '신축·무마감이에요', '기존 인테리어 철거 예정이에요']);
  occupancy.input('currentState', 'shell');
  occupancy.button('주거');
  assert.equal(occupancy.api.answers().responses.currentState, undefined, 'commercial-only state must not leak into residential');
  const trackingEvents = [];
  const tracking = harness({ search: '?is_test=1&site_source_name=instagram&placement=stories', fetch: async (url, options = {}) => {
    if (String(url).includes('/funnel-events')) trackingEvents.push(JSON.parse(options.body));
    return { ok: true, status: 200, json: async () => ({}) };
  }});
  await settle();
  const viewEvent = trackingEvents.find(event => event.eventName === 'lead_form_view');
  assert.equal(viewEvent.utmSource, 'instagram');
  assert.equal(viewEvent.placement, 'stories');
  tracking.next(); await settle();
  assert.ok(tracking.api.current() === 'planning' && !tracking.error());

  const apiMismatch = harness({ fetch: async url => String(url).includes('/questions')
    ? { ok: true, json: async () => ({ questions: [] }) }
    : { ok: true, status: 200, json: async () => ({}) } });
  await settle();
  assert.equal(apiMismatch.api.current(), 'contact');
  assert.ok(apiMismatch.stage.querySelector('#answer-13'), '빈 질문 API 응답이 고정 주거 스키마를 지우지 않는다');

  const mobile = harness();
  assert.equal(mobile.api.current(), 'contact', '주거 상담은 안내 화면 없이 첫 입력 화면에서 시작한다');
  assert.ok(mobile.stage.querySelector('#answer-13').focused, '모바일 첫 입력란 자동 포커스');
  mobile.next();
  assert.match(mobile.error(), /성함/);
  mobile.input('13', '모바일');
  mobile.stage.querySelector('#answer-13').listeners.keydown({ key: 'Enter', preventDefault() {} });
  assert.ok(mobile.stage.querySelector('#answer-10').focused, '모바일 키보드 다음 입력 이동');
  fillResidential(harness(), { detail: '101동 1001호' });

  const restoredFields = harness();
  fillResidential(restoredFields);
  const exposed = new Set(restoredFields.api.group('contact').concat(restoredFields.api.group('planning')).map(q => String(q.id)));
  for (const question of restoredFields.api.questions()) {
    if (question.questionType === 'detailed_address' || question.showIf) continue;
    assert.ok(exposed.has(String(question.id)), '기존 문항 누락: ' + question.question);
  }
  const schedule = restoredFields.api.group().find(q => q.questionType === 'schedule');
  assert.equal(schedule.isRequired, false);
  assert.equal(restoredFields.api.validate(schedule), '', '방문 일정 미정은 제출을 막지 않는다');
  assert.equal(restoredFields.stage.querySelector('.schedule-time'), null, '요일을 고르기 전에는 시간을 표시하지 않는다');
  const monday = restoredFields.stage.querySelector('.schedule-weekday');
  monday.click();
  assert.ok(restoredFields.api.validate(schedule), '요일을 골랐으면 시간대도 선택한다');
  const timeButton = restoredFields.stage.querySelector('.schedule-time');
  timeButton.click();
  assert.equal(timeButton.getAttribute('aria-pressed'), 'true');
  assert.equal(restoredFields.api.validate(schedule), '');
  assert.equal(restoredFields.api.payload(null).answers['18'], '월요일');
  assert.equal(restoredFields.api.payload(null).answers['17'], '오전');
  assert.match(restoredFields.api.payload(null).answers['7'], /월요일 오전/);
  timeButton.click();
  assert.ok(restoredFields.api.validate(schedule), '마지막 시간대를 해제하면 다시 선택한다');
  assert.equal(timeButton.getAttribute('aria-pressed'), 'false');
  monday.click();
  assert.equal(restoredFields.api.validate(schedule), '', '요일을 해제하면 일정 미정으로 돌아간다');
  monday.click();
  restoredFields.stage.querySelector('.schedule-time').click();
  const tuesday = restoredFields.stage.querySelectorAll('.schedule-weekday')[1];
  tuesday.click();
  assert.equal(monday.getAttribute('aria-pressed'), 'false');
  assert.deepEqual(Array.from(restoredFields.api.answers().responses['18']), ['화요일']);
  assert.equal(restoredFields.api.answers().responses.consultationAvailability['월요일'], undefined);
  restoredFields.stage.querySelectorAll('.schedule-time')[1].click();
  assert.equal(restoredFields.api.payload(null).answers['18'], '화요일');
  assert.equal(restoredFields.api.payload(null).answers['17'], '오후');
  tuesday.click();
  for (const id of ['17','38','22','25','26','27','32','33','34']) {
    assert(!exposed.has(id), '제거 문항은 보이지 않는다: ' + id);
    restoredFields.api.answers().responses[id] = '제거할 이전 답변';
  }
  restoredFields.api.answers().responses.pet = true;
  const filtered = restoredFields.api.payload(null);
  for (const id of ['17','38','22','25','26','27','32','33','34']) assert.equal(filtered.answers[id], undefined);
  assert(!filtered.answers['7'].includes('반려동물'));
  assert.ok(exposed.has('31'), '상담 스타일은 일정·연락 아래 유지한다');
  const source = restoredFields.api.group().find(q => String(q.id) === '35');
  assert.ok(source.options.includes('AI 검색') && source.options.includes('기타'));
  restoredFields.button('네, 확장할 계획이에요');
  assert.ok(restoredFields.stage.querySelector('[data-question-id="expansion_spaces"]'));
  restoredFields.button('거실');
  restoredFields.button('네, 설치할 계획이에요');
  assert.ok(restoredFields.stage.querySelector('#answer-system_ac_count'));
  restoredFields.input('system_ac_count', '0');
  assert.ok(restoredFields.api.validate(restoredFields.api.group().find(q => q.id === 'system_ac_count')));
  restoredFields.input('system_ac_count', '3');
  restoredFields.button('네, 교체할 계획이에요');
  restoredFields.input('7', '수납을 충분히 만들어 주세요.');
  const restoredPayload = restoredFields.api.payload(null);
  assert.match(restoredPayload.answers['7'], /시스템에어컨 대수: 3/);
  assert.match(restoredPayload.answers['7'], /샤시 교체: 네, 교체할 계획이에요/);
  restoredFields.button('설치하지 않아요');
  assert.equal(restoredFields.api.answers().responses.system_ac_count, undefined);
  assert.equal(restoredFields.stage.querySelector('#answer-system_ac_count'), null);

  const payloadHarness = harness();
  fillResidential(payloadHarness, { detail: '101동 1001호' });
  assert.deepEqual(Array.from(payloadHarness.api.group().find(question => String(question.id) === '12').options),
    ['전체 리모델링', '현관', '거실', '주방', '공용 욕실', '안방 욕실', '안방', '각 방']);
  payloadHarness.stage.querySelector('.consent').querySelector('input').change(true);
  payloadHarness.nodes.back.click();
  payloadHarness.input('4', '34.5');
  const payload = payloadHarness.api.payload(null);
  assert.equal(payload.type, 'residential');
  assert.equal(payload.filePath, null);
  assert.equal(payload.consent, true);
  assert.equal(payload.marketingAttribution.form_contract, 'residential_two_page_v1');
  assert.equal(payload.answers['8'], '101동 1001호');
  assert.equal(payload.answers['4'], '34.5');
  const area = payloadHarness.api.group().find(q => String(q.id) === '4');
  assert.equal(area.isRequired, true);
  assert.equal(payloadHarness.stage.querySelector('#answer-4').placeholder, '공급평수');
  assert.equal(payloadHarness.stage.querySelector('#answer-4').inputMode, 'decimal');
  assert.equal(payloadHarness.stage.querySelector('#apartment-area'), null);
  assert.equal(payloadHarness.stage.querySelector('#answer-4-confirm'), null);
  for (const value of ['0', 'abc', '9'.repeat(400)]) {
    payloadHarness.input('4', value);
    payloadHarness.next();
    assert.equal(payloadHarness.api.current(), 'contact', 'invalid area must block the next step');
    assert.equal(payloadHarness.stage.querySelector('#answer-4').getAttribute('aria-invalid'), 'true');
  }
  payloadHarness.input('4', '');
  assert.match(payloadHarness.api.validate(area), /공급평형/);
  assert.equal(payloadHarness.api.payload(null).answers['4'], undefined);
  assert.deepEqual(Array.from(payload.answers['12']), ['거실']);
  for (const id of ['13', '10', '15', '21', '12']) assert.ok(payload.answers[id], '필수 답변 저장 ' + id);
  for (const obsolete of ['5', '17', '33', '34']) assert.equal(payload.answers[obsolete], undefined);

  assert.match(payload.answers['7'], /공실 여부·현장 상태: 공실/);
  payloadHarness.api.answers().addressBuildingName = '테스트아파트';
  assert.equal(payloadHarness.api.payload(null).answers['8'], '테스트아파트 101동 1001호');
  assert.equal(payloadHarness.api.payload(null).buildingName, '테스트아파트', 'building name stays separate from private unit');
  payloadHarness.api.answers().responses['8'] = '테스트아파트 101동 1001호';
  assert.equal(payloadHarness.api.payload(null).answers['8'], '테스트아파트 101동 1001호', 'building must not repeat');
  delete payloadHarness.api.answers().addressBuildingName;
  payloadHarness.api.answers().responses['8'] = '';
  payloadHarness.api.answers().apartmentSelected = ['선택아파트', 'qa'];
  assert.equal(payloadHarness.api.payload(null).answers['8'], '선택아파트', 'catalog fallback without unit detail');
  assert.equal(payloadHarness.api.payload(null).buildingName, '선택아파트');

  const undecided = harness();
  undecided.input('13', '미정 고객'); undecided.input('10', '010-1111-2222'); undecided.input('15', '부산광역시 연제구'); undecided.next();
  undecided.input('currentState', 'vacant');
  undecided.next();
  assert.equal(undecided.api.current(), 'contact');
  assert.match(undecided.error(), /공급평형/);
  undecided.input('4', '34');
  undecided.next();
  const budget = undecided.api.group().find(q => String(q.id) === '21');
  assert.equal(budget.isRequired, true);
  assert.ok(undecided.api.validate(budget), 'empty budget blocks submission');
  assert(!budget.options.includes('아직 정하지 않았어요'));
  undecided.api.answers().responses['21'] = '아직 정하지 않았어요';
  assert.match(undecided.api.validate(budget), /예산/);
  undecided.input('21', '5천만~6천만원');
  assert.equal(undecided.api.validate(budget), '');

  undecided.input('21', '4천만원 미만');
  const customLabel = undecided.stage.querySelector('#answer-21-custom-label');
  const customInput = undecided.stage.querySelector('#answer-21-custom');
  assert.equal(customLabel.hidden, false, '4천만원 미만 선택 시 직접 입력 레이블 표시');
  assert.equal(customInput.required, true, '직접 입력 필드는 필수');
  assert.equal(undecided.api.validate(budget), '희망 예산을 직접 입력해 주세요.');
  undecided.input('21-custom', '3,500만원');
  assert.equal(undecided.api.validate(budget), '', '직접 예산 입력 후 유효성 검사 통과');
  assert.equal(undecided.api.answers().responses['21'], '4천만원 미만 (직접 입력: 3,500만원)');
  undecided.input('21', '5천만~6천만원');
  assert.equal(customLabel.hidden, true, '다른 구간 선택 시 직접 입력 숨김');
  assert.equal(customInput.required, false);
  assert.equal(undecided.api.answers().responses['21'], '5천만~6천만원');
  assert.ok(undecided.api.validate(undecided.api.group().find(q => String(q.id) === '12')), '시공장소는 선택해야 한다');
  undecided.button('거실');
  assert.deepEqual(Array.from(undecided.api.answers().responses['12']), ['거실'], '시공장소를 선택할 수 있다');

  const calls = [];
  const funnelEvents = [];
  const mockFetch = async (url, options = {}) => {
    if (String(url).includes('/questions')) return { ok: true, json: async () => ({ questions: [] }) };
    if (String(url).includes('/funnel-events')) { funnelEvents.push(JSON.parse(options.body)); return { ok: true }; }
    calls.push({ url, ...options });
    return { ok: true, status: 200, json: async () => ({ success: true, consultReqId: 999, leadEventId: 'qa-event' }) };
  };
  const submit = harness({ fetch: mockFetch });
  submit.context.window.SB_CONSULTATION.applyKakaoProfile({ name: '카카오 고객', phone: '010-2222-3333' }, 'grant-token');
  assert.equal(submit.stage.querySelector('#answer-13').value, '카카오 고객');
  assert.equal(submit.stage.querySelector('#answer-10').value, '010-2222-3333');
  assert.equal(submit.nodes['kakao-quick-consultation'].hidden, false, '카카오 빠른 신청은 첫 화면에서 표시한다');
  submit.input('13', '직접 입력한 이름');
  submit.context.window.SB_CONSULTATION.applyKakaoProfile({ name: '덮어쓰면 안 됨', phone: '010-9999-9999' }, 'grant-token');
  assert.equal(submit.stage.querySelector('#answer-13').value, '직접 입력한 이름', '카카오 재적용은 입력값을 덮어쓰지 않는다');
  fillResidential(submit);
  submit.stage.querySelector('.consent').querySelector('input').change(true);
  submit.next(); await settle();
  assert.equal(submit.api.current(), 'success', '두 번째 입력 화면에서 바로 접수 완료한다');
  const submittedBody = JSON.parse(calls.find(call => String(call.url).includes('/submit')).body);
  assert.equal(submittedBody.kakaoGrant, 'grant-token');
  assert.equal(calls.filter(call => String(call.url).includes('/submit')).length, 1);
  assert.equal(calls.filter(call => String(call.url).endsWith('/upload')).length, 0, '두 페이지 계약은 도면 업로드를 요구하지 않는다');
  assert.ok(funnelEvents.some(event => event.eventName === 'lead_form_start'));
  assert.ok(funnelEvents.some(event => event.eventName === 'lead_step_complete' && event.ctaLocation === 'contact'));
  assert.ok(funnelEvents.some(event => event.eventName === 'lead_submit_attempt' && event.ctaLocation === 'planning'));

  const session = storage();
  const draft = harness({ session }); fillResidential(draft, { detail: '2층' }); draft.api.save();
  draft.api.answers().responses['18'] = ['화요일', '월요일'];
  draft.api.answers().responses.consultationAvailability = { '화요일': ['오후'], '월요일': ['오전'] };
  draft.api.save();
  const restored = harness({ session });
  assert.equal(restored.api.current(), 'planning');
  assert.deepEqual(Array.from(restored.api.answers().responses['18']), ['화요일']);
  assert.equal(restored.api.payload(null).answers['17'], '오후');
  assert.equal(restored.api.answers().responses['8'], '2층');
  restored.nodes.back.click();
  assert.equal(restored.api.current(), 'contact');
  assert.equal(restored.stage.querySelector('#answer-13').value, '테스트');

  const legacySession = storage();
  legacySession.setItem('spacebogam.consultationDraft.v2', JSON.stringify({
    version: 2, updatedAt: Date.now(), current: 'planning', trail: [{ key: 'contact', index: 0 }],
    answers: { type: '주거 공간', housing: '아파트', responses: { '12': ['전체 수리', '공용욕실', '안방욕실'] } }
  }));
  const legacy = harness({ session: legacySession });
  assert.deepEqual(Array.from(legacy.api.answers().responses['12']), ['전체 리모델링'], '기존 전체 수리 초안을 새 계약값으로 변환한다');
  legacy.api.answers().responses['12'] = ['공용욕실', '안방욕실']; legacy.api.save();
  const legacyBathrooms = harness({ session: legacySession });
  assert.deepEqual(Array.from(legacyBathrooms.api.answers().responses['12']), ['공용 욕실', '안방 욕실']);
  legacyBathrooms.api.answers().responses['12'] = ['거실', '발코니 확장', '샤시 교체', '시스템에어컨', '아직 미정'];
  legacyBathrooms.api.save();
  const filteredWork = harness({ session: legacySession });
  assert.deepEqual(Array.from(filteredWork.api.answers().responses['12']), ['거실'], '이전 초안의 제거 항목도 정리한다');
  assert.deepEqual(Array.from(filteredWork.api.payload(null).answers['12']), ['거실']);


  let attempts = 0;
  const retryBodies = [];
  const retry = harness({ fetch: async (url, options = {}) => {
    if (String(url).includes('/questions')) return { ok: true, json: async () => ({ questions: [] }) };
    if (String(url).includes('/funnel-events')) return { ok: true };
    if (String(url).includes('/submit')) {
      retryBodies.push(options.body);
      if (attempts++ === 0) throw new Error('lost response');
      return { ok: true, status: 200, json: async () => ({ success: true, consultReqId: 1000 }) };
    }
    return { ok: true, status: 200, json: async () => ({}) };
  }});
  fillResidential(retry);
  retry.stage.querySelector('.consent').querySelector('input').change(true);
  retry.next(); await settle();
  assert.equal(retry.api.current(), 'planning');
  assert.match(retry.error(), /중복으로/);
  retry.next(); await settle();
  assert.equal(retry.api.current(), 'success');
  assert.equal(retryBodies[0], retryBodies[1], '불확실한 응답 재시도는 동일 요청 본문을 사용한다');

  const missingId = harness({ fetch: async (url, options = {}) => {
    if (String(url).includes('/questions')) return { ok: true, json: async () => ({ questions: [] }) };
    if (String(url).includes('/funnel-events')) return { ok: true };
    return { ok: true, status: 200, json: async () => ({ success: true }) };
  }});
  fillResidential(missingId);
  missingId.stage.querySelector('.consent').querySelector('input').change(true);
  missingId.next(); await settle();
  assert.equal(missingId.api.current(), 'planning', '유효한 접수번호가 없으면 완료 처리하지 않는다');
  assert.match(missingId.error(), /중복으로/);

  const gaEvents = [];
  const duplicate = harness({ search: '', gtag: (...args) => gaEvents.push(args), fetch: async (url) => {
    if (String(url).includes('/funnel-events')) return { ok: true, status: 200, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ success: true, consultReqId: 1001, leadEventId: 'duplicate-event', duplicate: true }) };
  }});
  fillResidential(duplicate);
  duplicate.stage.querySelector('.consent').querySelector('input').change(true);
  duplicate.next(); await settle();
  assert.equal(duplicate.api.current(), 'success');
  assert.equal(gaEvents.filter(args => args[0] === 'event' && args[1] === 'lead_submit_success').length, 0, '중복 응답은 GA 리드 성공을 다시 전송하지 않는다');

  const successGaEvents = [];
  const liveSuccess = harness({ search: '', gtag: (...args) => successGaEvents.push(args), fetch: async (url) => {
    if (String(url).includes('/funnel-events')) return { ok: true, status: 200, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ success: true, consultReqId: 1002, leadEventId: 'new-event' }) };
  }});
  fillResidential(liveSuccess);
  liveSuccess.stage.querySelector('.consent').querySelector('input').change(true);
  liveSuccess.next(); await settle();
  const leadSuccessEvents = successGaEvents.filter(args => args[0] === 'event' && args[1] === 'lead_submit_success');
  assert.equal(leadSuccessEvents.length, 1);
  assert.equal(leadSuccessEvents[0][2].event_scope, 'submission');
  assert.equal(leadSuccessEvents[0][2].event_id, 'new-event');

  const commercial = harness({ search: '?type=commercial&is_test=1' });
  assert.equal(commercial.api.current(), 'contact');
  for (const [id,value] of Object.entries({13:'테스트',10:'010-0000-0000',15:'부산 연제구 후보지',8:'2층',area:'35',5:'2099-11-01',currentState:'vacant'})) commercial.input(id,value);
  commercial.next();
  assert.equal(commercial.api.current(), 'planning');
  const commercialValues = { name:'테스트', phone:'010-0000-0000', vertical:'shop', address:'부산 연제구 후보지', area:'35', currentState:'vacant', openDate:'2099-11-15', budget:'50_100m', callbackTime:'weekday_pm', requestNote:'브랜드 동선과 진열 효율을 함께 상담하고 싶습니다', previousUse:'의류 매장' };
  const commercialChoices = { leaseStatus:'현장 검토 중', workScope:'전체 공사', permitStatus:'아직 확인 전', drawingStatus:'도면이 없어요', facilityNeeds:'아직 몰라요' };
  for (const [id, value] of Object.entries(commercialValues)) {
    if (['name','phone','address','currentState','area'].includes(id)) continue;
    commercial.input(id, value);
  }
  for (const label of Object.values(commercialChoices)) commercial.button(label);
  const commercialPayload = commercial.api.payload(null);
  assert.equal(commercialPayload.type, 'commercial');
  assert.equal(commercialPayload.marketingAttribution.form_contract, undefined);
  assert.equal(commercialPayload.commercialLead.vertical, 'shop');
  assert.equal(commercialPayload.commercialLead.name, '테스트');
  assert.equal(commercialPayload.commercialLead.constructionDate, '2099-11-01');
  assert.equal(commercialPayload.commercialLead.address, '부산 연제구 후보지 2층');
  commercial.api.answers().addressBuildingName = '테스트상가';
  assert.equal(commercial.api.payload(null).commercialLead.address, '부산 연제구 후보지 테스트상가 2층');
  assert.equal(commercial.api.payload(null).commercialLead.buildingName, '테스트상가');
  commercial.api.answers().responses.budget = 'undecided';
  assert.match(commercial.api.validate(commercial.api.group().find(q => q.id === 'budget')), /예산/);

  console.log('two-page residential consultation: fields, payload, direct submit, draft, retry and commercial preservation passed');
}
run().catch(error => { console.error(error); process.exitCode=1; });
