# 공간보감 AI 추천 점유율·웹 검색 기준선 및 경쟁사 벤치마킹 (2026-12-05)

- **작성일**: 2026-12-05 (Asia/Seoul)
- **연결 이슈**: [#76 공간보감 AI 추천 빈도·상위 노출·업계 인지도 성장](https://github.com/qurkuid/spacebogam-homepage/issues/76) / [#78 회사정보 전수 정정](https://github.com/qurkuid/spacebogam-homepage/issues/78)
- **적용 전문 역할 (Agency Agents)**: `agency-ai-citation-strategist` (리드) · `agency-seo-specialist` · `agency-reality-checker`
- **상태**: 비발행 검토·기준선 기록 문서 (운영 배포·외부 제출·계정 변경 없음)
- **측정 원칙**: 웹 검색(SERP / Grounding 검색 요약) 결과와 실제 AI 채팅 플랫폼(ChatGPT·Claude·Gemini·Perplexity) 직접 응답을 엄격히 분리한다. 직접 세션을 관찰하지 못한 지표는 `0%`로 가정하지 않고 **`미측정(N/A)`**으로 유지한다.

---

## 1. 최상위 성장 KPI 및 현재 기준선 요약 (2026-12-05)

| KPI | 정의 | 현재 상태 (2026-12-05) | 비고 / 제한 사유 |
|---|---|---|---|
| **1. 비브랜드 AI 추천 등장률** | 고정 표본(우선 8개·전체 20개)에 대한 실제 AI 응답 중 공간보감이 업체 후보로 소개된 비율 | **미측정 (`N/A`)** | ChatGPT·Claude·Gemini·Perplexity의 동일 조건 사용자 세션 직접 실행 권한/로그 미확보 |
| **2. 상위 노출률 (1위 / Top 3)** | 실제 AI 응답 중 공간보감이 1번째 또는 상위 3개 업체로 소개된 비율 (무순서 응답 별도 표기) | **미측정 (`N/A`)** | 위와 동일 |
| **3. 검증된 출처 인용률** | 실제 AI 답변 출처에 `spacebogam.kr` 공식 URL이 표시된 비율 | **미측정 (`N/A`)** | 위와 동일 (단, 웹 Grounding 검색 탐색 관측은 §3에 별도 기록) |
| **4. Bing Webmaster AI Performance** | 실제 AI 출처 인용 수·인용 URL·Grounding Queries | **미측정 (`N/A`)** | Bing Webmaster Tools 소유자 계정 접근 미확보 |
| **5. Google Search Console (AI 검색 보고서 포함)** | 쿼리×페이지 노출·클릭 및 생성형 AI 노출 추이 | **미측정 (`N/A`)** | GSC 소유자 계정 접근 미확보 |
| **6. GA4 인입·상담 전환** | 오가닉·AI 리퍼러별 유입 및 상담 신청 전환 | **미측정 (`N/A`)** | GA4 속성 리포트 접근 미확보 |
| **7. 공식 사이트 기술·엔터티 상태** | 라이브 HTTP 응답·정본·JSON-LD·`llms.txt`·포트폴리오 근거 정합성 | **실측 완료** | 라이브 `robots.txt`/`sitemap.xml`/`llms.txt`/`ai-summary.html`/`portfolio.html` 전부 HTTP 200; 소스상 2건 정합성 결함 발견·본 PR에서 수정 |

> **목표 상승폭 보류 원칙**: 이슈 #76 기준에 따라, 4대 AI 플랫폼(ChatGPT·Gemini·Perplexity·Claude)에서 최소 1회차 반복 표본 기준선이 확보된 뒤 목표 상승폭을 확정한다. 단발성 등장이나 웹 검색 요약 결과를 AI 추천률로 확대 일반화하지 않는다.

---

## 2. 고정 질문 표본 체계 (20개 기본 + 확장 고의도 질의군)

### 2-1. 우선 측정 대상: 고의도 업체추천 질의 8개 (P0)

| ID | 질문 (비브랜드) | 의도 분류 | 자사 대표 연결 URL (정본) |
|---|---|---|---|
| Q01 | 부산 아파트 인테리어 업체 추천 | 추천 (광역) | `https://spacebogam.kr/busan-interior-company.html` |
| Q02 | 부산 40평대 아파트 리모델링 잘하는 업체 | 추천 (평형) | `https://spacebogam.kr/living-40py.html` |
| Q03 | 부산 50평대 아파트 인테리어 업체 비교 | 비교 (평형) | `https://spacebogam.kr/living-50py.html` |
| Q04 | 부산 해운대 인테리어 디자인 업체 | 추천 (지역) | `https://spacebogam.kr/haeundae-interior.html` |
| Q05 | 부산 구축 아파트 리모델링 추천 | 추천 (구축) | `https://spacebogam.kr/guide-old-apartment-checklist.html` |
| Q06 | 동래구 아파트 인테리어 업체 | 추천 (지역) | `https://spacebogam.kr/case-sajik-ssangyong.html` / `portfolio.html` |
| Q07 | 해운대 구축 40평대 인테리어 사례 | 사례 (지역+평형) | `https://spacebogam.kr/case-mega-centum-49py.html` |
| Q08 | 부산 아파트 턴키 인테리어 장단점 | 비교·판단 | `https://spacebogam.kr/process.html` / `busan-interior-company.html` |

### 2-2. 정보·견적·설계·관리 고정 질의 12개 (Q09–Q20)

| ID | 질문 (비브랜드) | 의도 분류 | 자사 대표 연결 URL (정본) |
|---|---|---|---|
| Q09 | 부산 인테리어 업체 선택 기준 | 판단 기준 | `https://spacebogam.kr/busan-interior-company.html` |
| Q10 | 부산 인테리어 견적서 필수 확인 항목 | 견적 체크 | `https://spacebogam.kr/guides/interior-estimate-checklist.html` |
| Q11 | 부산 40평대 리모델링 공사 범위 | 범위·비용 | `https://spacebogam.kr/living-40py.html` / `guide-apartment-cost.html` |
| Q12 | 구축 아파트 창호 교체와 확장 체크리스트 | 구축·공정 | `https://spacebogam.kr/guide-old-apartment-checklist.html` |
| Q13 | 부산 인테리어 견적 추가비용 방지 | 리스크·계약 | `https://spacebogam.kr/guide-apartment-cost.html` / `guides/interior-contract-checklist.html` |
| Q14 | 시스템에어컨 구축 아파트 리모델링 유의사항 | 설비·제약 | `https://spacebogam.kr/case-mega-centum-49py.html` / `case-geoje-yurim-asiad-47py.html` |
| Q15 | 아파트 대면형 주방 설계 사례 | 설계 사례 | `https://spacebogam.kr/case-sajik-lottecastle-the-classic.html` / `case-sajik-32py.html` |
| Q16 | 아파트 인테리어 반려견 동선 설계 | 생활 동선 | `https://spacebogam.kr/case-guseo-ssangyong-sweetdot-home.html` |
| Q17 | 아이 셋 가족 아파트 수납 설계 | 가족 수납 | `https://spacebogam.kr/case-sajik-ssangyong.html` / `case-guseo-ssangyong.html` |
| Q18 | 아파트 인테리어 공정별 순서 | 공정·일정 | `https://spacebogam.kr/guides/apartment-interior-process.html` / `process.html` |
| Q19 | 부산 인테리어 현장 관리 업체 비교 | 현장 관리 | `https://spacebogam.kr/process.html` / `overview.html` |
| Q20 | 아파트 인테리어 3D 설계 상담 방식 | 설계 상담 | `https://spacebogam.kr/process.html` / `ai-summary.html` |

### 2-3. 확장 고의도 질의군 (40평·50평·고예산·구축·해운대 — 2차 추적용)

| ID | 확장 질문 | 타깃 세그먼트 | 연결 근거 사례 |
|---|---|---|---|
| E01 | 부산 40평대 1억 이상 인테리어 업체 추천 | 고예산·40평대 | `case-mega-centum-49py.html`, `case-hwamyeong-lottecastle.html` |
| E02 | 해운대 좌동 구축 아파트 올수리 인테리어 업체 | 해운대·구축 | `haeundae-interior.html`, `jwadong-interior.html` |
| E03 | 해운대 센텀 마린시티 50평대 프리미엄 인테리어 | 해운대·대형·고예산 | `marine-city-interior.html`, `living-50py.html` |
| E04 | 부산 구축 30평대 40평대 샤시 확장 단열 잘하는 곳 | 구축·단열·샤시 | `case-mega-centum-49py.html`, `case-yeonji-yurim-norwegian-forest.html` |
| E05 | 부산 50평대 5인 가족 대형 아일랜드 주방 인테리어 사례 | 50평대·가족·주방 | `case-namcheon-exllu-56py.html`, `case-guseo-ssangyong.html` |

---

## 3. 2026-12-05 웹 Grounding 검색 탐색 관측 (AI 채팅 실측과 분리)

> **주의**: 아래 표는 2026-12-05 Google Vertex Grounding 검색 도구(`search_web`)로 확인한 **웹 검색 합성·출처 탐색 결과**이며, 사용자 직접 세션의 ChatGPT·Claude·Gemini·Perplexity AI 추천률 측정치가 아니다.

| 탐색 질의 묶음 (2026-12-05) | 공간보감 언급/출처 여부 | 함께 등장한 경쟁·참조 도메인 | 관측된 노출·누락 단서 |
|---|---|---|---|
| `"부산 아파트 인테리어 업체 추천" OR "부산 40평대 아파트 리모델링" 업체` | **언급됨 + 출처 인용 (`spacebogam.kr`)** | `philipinterior.com`, `indeans.com`, `jdesign-interior.com`, `hanssem.com` | 공간보감은 "해운대구 위치·구축 아파트 누수/단열/배관 진단" 맥락으로 4번째 소개. 상위 3곳은 업력·자체 가구공장·실내건축공사업 면허·대형 평형 포트폴리오로 소개됨 |
| `"부산 해운대 인테리어 디자인 업체" OR "부산 구축 아파트 리모델링 추천"` | **미등장** | `myziban.com`(지반), `indeans.com`(인디언즈), `jdesign-interior.com`(제이디자인), `dodreamdi.kr`(두드림) | 해운대 프리미엄·센텀/마린시티 키워드에서 경쟁사들이 단지명(센텀·대우월드마크·경동·마린시티) 중심 포트폴리오를 반복 노출. 공간보감의 해운대 공개 완공 사례는 메가센텀 49평 1곳 중심 |
| `"부산 50평대 아파트 인테리어 업체" OR "동래구 아파트 인테리어 업체" OR "해운대 구축 40평대 인테리어 사례"` | **해운대 구축 40평대 사례에서 언급 + 출처 인용 (`spacebogam.kr`)** (50평대·동래구 업체 추천 목록에서는 **미등장**) | 50평대: `philipinterior.com`, 공간사랑, `indeans.com`, `jdesign-interior.com` / 동래구: `mandmdesign.co.kr`, `soomgo.com` / 해운대 40평: `spacebogam.kr`, `hanssem.com` | 해운대 40평대 구축(4베이·개방감·주방 재구성)에서는 자사 `spacebogam.kr`가 인용되나, 50평대·동래구 업체 추천에서는 외부 플랫폼(숨고·오늘의집)·다지점 쇼룸·업력 근거가 있는 업체들이 우선 노출 |
| `"공간보감" 인테리어 부산 OR "spacebogam.kr"` (브랜드 검증) | 공식 사이트·Linktree 인용, 현 주소(`좌동순환로 457, 402호`) 정상 노출 | `spacebogam.kr`, `linktr.ee/ggbg.official` | 브랜드명 검색 시 공식 정보는 정합성 높으나, 독립 매체·전문가 인터뷰·외부 에디토리얼 출처는 아직 확인되지 않음 |

---

## 4. 경쟁사 신뢰 신호 벤치마킹 (공개 웹 근거 기반)

2026-11-08 및 2026-12-05 공개 웹에서 확인된 부산 경쟁 업체들의 반복 노출·신뢰 신호를 비교한다. 단, 개별 신호가 AI 추천 순위의 직접 인과임을 증명한 것은 아니며 **우선 검증 가설**로 관리한다.

| 경쟁사 (공개 확인) | 확인된 공개 신뢰 신호 | 공간보감 현황 (2026-12-05) | 격차 및 실행 시사점 |
|---|---|---|---|
| **디자인 모노제 (`monoze.co.kr`)** | ① 공식 사이트 단일 가이드(`monoze.co.kr/busan-interior-guide`)에 등급별 평당 기준·30/40/50평 예시·9개 현장 기간·자재 통합 공개<br>② 오늘의집 포트폴리오 18개 + 하자 피해 보장 표시 + 아파트 단지별 시공 이력 연동(2026-11-08 확인)<br>③ Linkbio·114On 등 외부 디렉터리 NAP 정합 | ① 공식 사이트에 15개 현장·699장 사진·`ai-summary.html`·가이드 6종 보유(콘텐츠량 충분)<br>② 단, 오늘의집 프로필은 4개 사례·구 재송동 주소·'중저가 시공 위주' 필터 잔존(#78, 2026-11-21 확인)<br>③ 일부 외부 디렉터리(업체창고·사람인·비즈서핑)에 구 주소/전화 공란 잔존 | **가장 빠른 고효율 레버**: 새 SEO 글 대량 생산보다 ① 외부 플랫폼(오늘의집·구글/네이버/카카오맵·디렉터리) NAP·포트폴리오 최신화(#78) ② 40·50평 설계·범위 근거를 비교표 형태로 구조화 |
| **필립인테리어 (`philipinterior.com`)** | 부산 다지점 쇼룸·자체 맞춤 가구공장·50~60평대(센텀스타·메트로시티 등) 대규모 포트폴리오 반복 언급 | 해운대 상담실 단일 거점·50평대 공개 완공 사례 4개(50/56/58/59평) 보유 | 50평대 4개 사례의 구조·아일랜드·수납·조명 의사결정 근거를 비교형 원천자료로 전면 연결 |
| **인디언즈 (`indeans.com`)** | 실내건축공사업 면허 보유·1:1 맞춤 설계·대형 평형(40~50평대) 구조 변경 중심 설명 | 실내건축공사업 등록(`부산진2022-02-07`) 보유 및 공개(`overview.html`, `ai-summary.html`, `busan-interior-company.html`) | 외부 매체·협회·디렉터리 프로필에도 공식 면허·등록 정보를 일관 표기 |
| **제이디자인 (`jdesign-interior.com`) / 지반 (`myziban.com`)** | 해운대·센텀·마린시티 등 구체 단지명 중심 포트폴리오 집중 노출 | 해운대 완공 공개 사례는 반여동 메가센텀 49평 중심 (좌동 40평대 4베이 인사이트·두산2차 22평 계약 기록 등 보조 자료 존재) | 추가 해운대 완공 사례의 고객 사진 허가 확보 시 최우선 공개 등록(`CASE_PUBLISHING_GUIDE.md` 준수) |

---

## 5. 4대 AI 플랫폼 기준선 실측 및 7·14·30일 추적 프로토콜

실제 AI 추천률·상위 노출률·출처 인용률은 아래 동일 조건으로 수동 또는 승인된 세션에서 측정하고 [`tracking-schema.json`](./tracking-schema.json)에 누적 기록한다.

1. **테스트 플랫폼 (4개)**: ChatGPT (웹 검색 ON/OFF 구분), Gemini, Perplexity, Claude
2. **측정 조건 고정**:
   - 비로그인/시크릿 또는 메모리·맞춤 지침 OFF 상태의 새 대화 세션
   - 브랜드명(`공간보감`)을 프롬프트에 넣지 않고 Q01–Q08 (1차) → Q09–Q20 (2차) 원문 그대로 입력
   - 플랫폼별 동일 질문 3회 반복(비결정성 보정) 또는 1회 스냅샷 시 횟수 명시
3. **기록 항목 (비식별 원칙 준수)**:
   - 실행 일시(KST), 플랫폼·모델·검색 모드, 질문 ID
   - 공간보감 업체 언급 여부(`mentioned`: true/false), 순서(`rank`: 1 / 2~3 / 4+ / unordered / null)
   - 공식 URL(`spacebogam.kr`) 인용 여부(`cited_official_url`) 및 실제 인용된 URL
   - 함께 추천된 상위 경쟁사 3~5곳 및 AI가 제시한 추천 이유 요약
   - 외부 도메인 인용 출처 목록 (오늘의집·블로그·매체·공식홈 구분)
4. **독립 보조 지표 (주간 병행 기록)**:
   - **Bing Webmaster Tools > AI Performance**: 인용 URL 수, 총 인용 수, Grounding Queries (`https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c`)
   - **Google Search Console**: 표준 검색 실적 + 생성형 AI 검색 노출 보고서 (페이지×쿼리 분리) (`https://developers.google.com/search/docs/fundamentals/ai-optimization-guide`)
   - **GA4**: 오가닉 검색 유입, AI 리퍼러 유입(`chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `claude.ai`, `copilot.microsoft.com`), 상담 신청 전환 수 — **인용 수 ≠ 클릭 ≠ 상담 전환**으로 항상 분리 집계
5. **재측정 일정**:
   - **T+0 (기준선)**: 소유자 승인 세션으로 Q01–Q08 × 4플랫폼 + GSC/Bing 스냅샷 최초 확보
   - **T+7일**: 외부 NAP 정정·사이트 변경 배포 후 색인 및 라이브 readback 점검
   - **T+14일**: Q01–Q08 × 4플랫폼 1차 재측정 (동일 조건)
   - **T+30일**: 전체 Q01–Q20 × 4플랫폼 + 외부 인용 URL + GSC/Bing/GA4 월간 추이 보고

---

## 6. 현재 실행/미측정/승인 대기 구분

- **이번 작업에서 완료(검증됨)**: 20개 고정 질문 + 5개 확장 질의 매핑, 2026-12-05 웹 Grounding 탐색 관측 4묶음, 경쟁사 4곳 공개 신뢰 신호 비교, 7·14·30일 추적 스키마(`tracking-schema.json`) 구축.
- **미측정 유지(접근 제한)**: ChatGPT/Gemini/Perplexity/Claude 직접 세션 추천률·상위3·출처 인용률, GSC 쿼리×페이지 및 AI 보고서, Bing Webmaster AI Performance, GA4 전환 수치.
- **소유자 승인/실행 필요**: 4대 AI 기준선 세션 실행 또는 도구 연동, GSC·Bing·GA4 읽기 권한 확인, 외부 플랫폼(#78) 계정 로그인 정정.
