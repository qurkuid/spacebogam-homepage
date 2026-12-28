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
  addEventListener(name, listener) {
    const earlier = this.listeners[name];
    this.listeners[name] = earlier ? event => { earlier(event); listener(event); } : listener;
  }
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


const root = path.join(__dirname, '../../reports/consultation-step-prototype-20260928');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
function storage() { const values = new Map(); return { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }; }
function harness({ session = storage(), local = storage(), fetch, search = '?utm_campaign=grouped_qa', gtag } = {}) {
  const nodes = Object.fromEntries(['stage','next','back','skip','restart','progress-fill','kakao-quick-consultation'].map(id => [id, new Element()]));
  const progress = new Element();
  const context = { document: {
    documentElement: { dataset: {} }, getElementById: id => nodes[id], querySelector: selector => selector === '.progress' ? progress : null,
    createElement: tag => new Element(tag), createTextNode: value => Object.assign(new Element('#text'), { textContent: value }), head: new Element('head')
  }, window: { SB_APT_INDEX: [], SB_APT_DONGS: {qa:['111동']}, scrolls: [], scrollTo(value) { this.scrolls.push(value); }, addEventListener() {} }, location: { search, pathname: '/consultation/', href: 'http://localhost/consultation/' + search },
    innerWidth: 390, sessionStorage: session, localStorage: local, URLSearchParams, Blob, FormData, AbortController,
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

function fillCommercial(commercial) {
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
}

module.exports = { harness, storage, fillResidential, fillCommercial, settle, Element };
