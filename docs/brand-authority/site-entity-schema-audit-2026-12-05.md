# 자사 사이트 식별 엔터티·내부 링크·정본·OG·JSON-LD 정합성 감사 (P2)

- **감사일**: 2026-12-05 (Asia/Seoul)
- **감사 대상**: `origin/main` (`d8ceb3b0`) 전체 260개 HTML 파일, `sitemap.xml`, `robots.txt`, `llms.txt`, `ai-summary.html` + 라이브 `https://spacebogam.kr/` HTTP 점검
- **연결 이슈**: [#76](https://github.com/qurkuid/spacebogam-homepage/issues/76)
- **원칙**: 기존 기술 SEO 자산(`robots.txt`, `sitemap.xml`, `llms.txt`, `ai-summary.html`)을 중복 생성하지 않는다. GSC 쿼리×페이지 데이터 미확보 상태이므로 대표 페이지의 `title`/`H1`/`canonical` 대량 변경을 수행하지 않는다.

---

## 1. 라이브 호스팅 응답 점검 (2026-12-05)

| 엔드포인트 | HTTP 상태 | 응답 크기 (bytes) | 판정 |
|---|---|---|---|
| `https://spacebogam.kr/robots.txt` | `200` | 306 | PASS |
| `https://spacebogam.kr/sitemap.xml` | `200` | 27,786 | PASS |
| `https://spacebogam.kr/llms.txt` | `200` | 6,475 | PASS (단, 아래 `#company-summary` 앵커 결함은 본 PR 배포 승인 후 반영 필요) |
| `https://spacebogam.kr/ai-summary.html` | `200` | 36,286 | PASS |
| `https://spacebogam.kr/portfolio.html` | `200` | 52,354 | PASS |

---

## 2. 저장소 전수 정합성 검사 결과 (260개 HTML · 138개 Sitemap URL)

| 검사 항목 | 결과 | 세부 근거 |
|---|---|---|
| **구 주소 잔존 (`재반로`, `전포대로`)** | **0건 (PASS)** | 전체 추적 HTML 파일 전수 스캔 완료 |
| **전화번호 이원 계약 (`tests/phone-number-contract.test.js`)** | **계약 확인 (유지)** | 표시·JSON-LD `telephone`=`1551-0163`, 웹사이트 클릭 발신 `tel:`/`sms:`=`050713881252`는 `PRODUCT.md`와 테스트 계약으로 의도된 설정. 금지 표기 0건 |
| **정본 URL (`rel="canonical"`) ↔ `og:url` 일치** | **불일치 0건 (PASS)** | 공개 페이지 기준 정본과 OpenGraph URL 완전 일치 (`busan-40pyeong-apartment-remodeling.html`은 `living-40py.html`로 정본 통합 완료) |
| **JSON-LD 구문 유효성** | **오류 0건 (PASS)** | 전체 260개 HTML 내 모든 `application/ld+json` 블록 파싱 성공 |
| **내부 링크·로컬 자산 (`tests/link_check.py`)** | **246페이지 PASS** | 깨진 내부 파일 링크 0건 |
| **사이트맵 로컬 파일 실존** | **138/138 PASS** | 포트폴리오 15개 사례 URL 전부 `sitemap.xml`에 포함 |
| **포트폴리오 ↔ 홈·40/50평·비용가이드 근거 일치** | **15개 현장 / 699장 PASS** | `scripts/qa/brand-evidence-check.mjs` 감사 결과 오류 0건 |
| **`og:url` 미설정 비핵심 페이지 (참고)** | **5건 (보류)** | `commercial/call/index.html`, `customer-account/index.html`, `customer-terms*.html`, `reports/consultation-step-prototype-20260928/index.html` — 광고·고객약관·내부 프로토타입 페이지로 본 PR 스코프 제외 |

---

## 3. 발견된 실결함 2건 및 본 PR 수정 내용

### 결함 1. `llms.txt` 존재하지 않는 홈 앵커 (`/#company-summary`)
- **발견 근거**: `llms.txt` 12행의 `https://spacebogam.kr/#company-summary` 앵커가 `index.html`에 존재하지 않음 (`id="company-summary"` 0건). 홈의 실제 대표 사례 섹션 앵커는 `id="case-carousel-heading"`.
- **수정**: `llms.txt` 링크를 `https://spacebogam.kr/#case-carousel-heading`으로 교정하고 실제 화면 구성(대표 4개 시공사례 + 하단 회사 식별정보)에 맞게 설명 정리.
- **재발 방지**: `scripts/qa/brand-evidence-check.mjs`에 `auditLlmsLinks()` 추가 — `llms.txt` 내 모든 `spacebogam.kr` 파일 경로와 `#id` 앵커 실존을 자동 검사(28개 URL · 5개 프래그먼트 100% PASS).

### 결함 2. `index.html` `#site-navigation` JSON-LD ↔ 실제 헤더 메뉴 불일치
- **발견 근거**: 커밋 `7769c038`에서 상단 메뉴 순서를 변경한 뒤 `index.html`의 `<header class="v8-header">`에는 6개 목적지(`회사소개`, `포트폴리오`, `진행 과정`, `고객 후기`, `Q&A`, `상담 신청`)가 노출되나, `#site-navigation` JSON-LD `ItemList`에는 5개만 등록되어 `tests/seo-content.test.js`가 실패하던 상태.
- **수정**: `#site-navigation` JSON-LD에 `position: 6` (`상담 신청` → `https://spacebogam.kr/consultation/`)을 추가. 가시 텍스트·CTA·폼·가격·추적 ID 변경 0건. `tests/seo-content.test.js` 3/3 PASS 복구.

---

## 4. 기존 열린 Draft PR(#77, #79, #80, #81, #82, #84, #88) 정리 제안

| 기존 PR | 상태 / 본 PR과의 관계 | 권고 |
|---|---|---|
| PR #80, #81, #82 | PR #85 운영 소스 동기화 병합 이후 구버전 기준이라 `origin/main`에 이미 반영·대체됨 | 소유자 확인 후 Close 권고 |
| PR #77 (팩트시트 초안) | 본 PR `docs/brand-authority/editor-factsheets-3-cases.md`로 최신 15개/699장·전후 사진 탭 기준으로 보강 통합 | 본 PR 병합 시 Supersede / Close 가능 |
| PR #79 (Agency Agents 감사) | 본 PR `baseline-and-competitor-audit-2026-12-05.md`·`nap-entity-profile-standard.md`·`site-entity-schema-audit-2026-12-05.md`로 최신화 | 본 PR 병합 시 Supersede / Close 가능 |
| PR #84 (근거 QA 도구 + CI) | 본 PR에 `llms.txt` 앵커 검사 + `seo-content.test.js`까지 확장 통합 | 본 PR 병합 시 Supersede / Close 가능 |
| PR #88 (`llms.txt` 앵커 수정) | 본 PR에 동일 수정 반영 및 자동 검사로 재발 방지 | 본 PR 병합 시 Supersede / Close 가능 |
