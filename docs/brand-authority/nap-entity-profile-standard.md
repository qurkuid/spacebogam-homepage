# 공간보감 공식 회사 프로필 정본 및 외부 채널 불일치 검수표 (P0)

- **작성·검수일**: 2026-12-05 (Asia/Seoul)
- **연결 이슈**: [#76 AI 추천 빈도·상위 노출·업계 인지도 성장](https://github.com/qurkuid/spacebogam-homepage/issues/76) · [#78 회사정보 전수 정정](https://github.com/qurkuid/spacebogam-homepage/issues/78)
- **원칙**: 외부 계정 로그인·프로필 수정·제3자 정정 요청 발송은 **소유자 승인 및 본인 인증 후**에만 진행한다. 이 문서는 공개 데이터 기준 정본 정리와 불일치 목록화까지만 수행한다.

---

## 1. 공식 회사 프로필 정본 (Single Source of Truth)

아래 항목은 2026-12-05 기준 `spacebogam.kr` 공개 페이지(`index.html`, `overview.html`, `ai-summary.html`, `busan-interior-company.html`, `portfolio.html`, `contact.html`)에서 교차 확인한 공식 표기다.

| 항목 | 공식 정본 표기 | 1차 출처 (확인일: 2026-12-05) |
|---|---|---|
| **브랜드명** | 공간보감 | `https://spacebogam.kr/` |
| **사업자 상호** | 공간보감 인테리어 디자인 | `https://spacebogam.kr/ai-summary.html`, `overview.html` |
| **대표자 / 사업 형태** | 백창석 / 개인사업자 | `https://spacebogam.kr/ai-summary.html`, `overview.html` |
| **사업자등록번호** | `625-43-01028` | `https://spacebogam.kr/ai-summary.html`, `overview.html` |
| **실내건축공사업 등록번호** | `부산진2022-02-07` | `https://spacebogam.kr/ai-summary.html`, `overview.html` |
| **사업장 소재지 (정본)** | 부산광역시 해운대구 좌동순환로 457, 402호 | `https://spacebogam.kr/`, `contact.html` |
| **대표 전화번호 (표시용 정본)** | `1551-0163` | `https://spacebogam.kr/`, JSON-LD `telephone`, `PRODUCT.md` |
| **내부 웹 전화·문자 추적 계약** | 화면 표기·JSON-LD는 `1551-0163` 고정 / 웹사이트 클릭 발신(`tel:`/`sms:`)은 추적 안심번호 `050713881252` 단일 사용 | `tests/phone-number-contract.test.js`, `PRODUCT.md` (의도된 이원 계약 — 임의 변경 금지) |
| **공식 홈페이지** | `https://spacebogam.kr/` | `https://spacebogam.kr/` |
| **포트폴리오 URL** | `https://spacebogam.kr/portfolio.html` (공개 15개 현장 · 완성 사진 699장) | `https://spacebogam.kr/portfolio.html` |
| **시공·상담 이야기 URL** | `https://spacebogam.kr/insights/` | `https://spacebogam.kr/insights/` |
| **AI 회사·근거 요약 URL** | `https://spacebogam.kr/ai-summary.html` | `https://spacebogam.kr/ai-summary.html` |
| **공식 상담 접수 URL** | `https://spacebogam.kr/consultation/` | `https://spacebogam.kr/consultation/` |
| **공개 시공 지역** | 부산 해운대구, 동래구, 연제구, 북구, 금정구, 남구, 수영구, 부산진구 (부산 전역 아파트 리모델링·상업공간 상담) | `https://spacebogam.kr/ai-summary.html`, `portfolio.html` |
| **공식 SNS / 채널** | 네이버 블로그 `https://blog.naver.com/baek1985` · 인스타그램 `https://instagram.com/ggbg.official` · 네이버 플레이스 `https://naver.me/FgiFOmQt` · Linktree `https://linktr.ee/ggbg.official` | `index.html` JSON-LD `sameAs`, `ai-summary.html` |

> **검증 범위 고지**: 사업자등록번호·실내건축공사업 등록번호는 공식 홈페이지 표기를 그대로 옮긴 것이며, 본 문서 작성 시점에 행정기관(국세청·건설산업지식정보시스템) 별도 실시간 조회는 수행하지 않았다. 외부 매체/협회 제출 시 최신 등록증 사본과 대조한다.

---

## 2. 채널별 NAP·프로필 일치 여부 감사 결과

| 채널 | URL / 위치 | 상태 | 확인된 불일치·미확인 내용 | 필요한 승인·조치 |
|---|---|---|---|---|
| **공식 홈페이지** | `https://spacebogam.kr/` | **일치 (정상)** | 현 주소(`좌동순환로 457, 402호`), 표시번호(`1551-0163`), JSON-LD·사이트맵·구주소 0건 확인 (2026-12-05 전수 스캔) | 유지 (본 PR에서 `llms.txt` 앵커·`index.html` 네비 JSON-LD 보강 제안) |
| **INTM 환불정책** | `https://intm.kr/refund-policy` | **일치 (정상)** | 제9조에 `좌동순환로 457, 402호` / `1551-0163` 정상 반영 확인 (2026-11-10 ~ 2026-11-21 readback) | 검색엔진 구 스니펫 재색인 추이만 관찰 |
| **오늘의집 전문가 프로필** | `https://ohou.se/experts/myhome/21115636` | **불일치 (P0 최우선)** | ① 검색 스냅샷에 옛 재송동 주소(`재반로30번가길 46`) 잔존<br>② 포트폴리오 4개(경쟁사 모노제 18개 대비 큰 격차)<br>③ '중저가 시공 위주' 필터 문구와 40~50평대 실제 시공 포지셔닝 불일치 가능성<br>④ 비로그인 상태에서 최신 본문 직접 열람 제한(HTTP 403/로그인 필요) | **소유자 승인 + 파트너 로그인(`https://partner.ohou.se/signin`) 필요**: 주소·소개·대표 40/50평 포트폴리오(허가 확인본) 갱신 및 책임보장 자격 확인 |
| **Google 비즈니스 프로필 (Google 지도)** | Google 지도 `공간보감 인테리어 디자인` | **부분 불일치 (P0)** | 주소(`좌동순환로 457 백송오피스텔 402호`)는 최신이나, 공개 전화번호가 구 안심번호 형식(`+82 50-71388-1252`)으로 표기(2026-11-08 확인) | **소유주 인증 후 결정 필요**: Google 지도 공개번호를 `1551-0163`으로 통일할지, 콜트래킹 목적으로 안심번호 유지할지 소유자 확정 후 반영 |
| **네이버 플레이스** | `https://naver.me/FgiFOmQt` | **관리자 화면 미확인 (P0)** | 공식 사이트에서 링크 연결됨. 단, 현재 저장소/비로그인 자동 수집으로 최신 주소·전화·소개·포트폴리오 링크·카테고리 전수 readback 미완료 | **소유자 스마트플레이스 직접 확인**: 정본 주소·전화·홈페이지(`https://spacebogam.kr/`)·시공사례 링크·대표 키워드 일치 여부 점검 |
| **카카오맵** | 카카오맵 `공간보감 인테리어 디자인` | **관리자 화면 미확인 (P0)** | 2026-12-05 웹 검색 요약에는 현 주소 연계 확인되나 카카오맵 원본 장소 페이지 직접 readback 미완료 | **소유자 카카오맵 매장관리 직접 확인**: 주소·전화·홈페이지 링크 일치 여부 점검 |
| **사람인 기업정보** | `saramin.co.kr` 공간보감 인테리어 디자인 | **불일치 (P1)** | 2023-04-28 마지막 업데이트, 구 부산진구 전포대로 주소 잔존(#78 확인) | **기업회원 로그인 수정 필요**: 현 주소·대표 홈페이지·사업 분야 갱신 |
| **업체창고 (Udanax)** | `https://place.udanax.org/p/2263880/...` | **불일치 (P2)** | 구 재송동 주소(`재반로30번가길 46 401호`) 및 구 안심번호 노출 지속(2026-11-21 확인). 수정 경로(`insert.php?id=2263880`)는 외부 403 | **소유자 승인 후 정정 요청**: 외부 폼/이메일로 정정 요청 발송 후 공개 반영 readback |
| **비즈서핑** | `https://bizsurfing.com/n/617522646/...` | **부분 누락 (P2)** | 현 주소(`좌동순환로 457 402호`)는 일치하나 전화번호 공란. 공식 정정 폼(`https://bizsurfing.com/owner?p=n617522646`)은 개인정보 동의·회신 연락처 요구 | **소유자 승인 후 정정 제출**: `1551-0163` 및 공식 URL 추가 요청 |
| **외부 블로그·추천글 / 구 YouTube** | 티스토리(`mqnek.tistory.com/327`), `bbmt24.com`, 구 YouTube 등 (#78) | **불일치 (P2)** | 구 재송동/전포대로 주소 잔존 | 게시자 정정 요청(소유자 승인 필요). 검색엔진 임의 삭제 불가 |

---

## 3. 소유자 검토용 표준 프로필 복붙 문안 (승인 후 외부 채널 적용용)

> 외부 계정(네이버 플레이스·Google 비즈니스 프로필·카카오맵·오늘의집·사람인·협회/디렉터리)에 일관되게 입력할 수 있도록 공식 사이트 근거만으로 작성한 초안입니다. **승인 전 외부 계정에 반영하지 않습니다.**

- **업체명(정본)**: 공간보감 인테리어 디자인 (약칭: 공간보감)
- **주소**: 부산광역시 해운대구 좌동순환로 457, 402호
- **대표전화**: 1551-0163
- **공식 홈페이지**: https://spacebogam.kr/
- **포트폴리오**: https://spacebogam.kr/portfolio.html
- **한 줄 소개 (약 85자)**: 부산 해운대 기반 아파트 인테리어·리모델링 전문 스튜디오. 현장 실측·도면·3D 설계·공정별 견적과 직접 현장관리로 생활 동선에 맞춘 주거 공간을 완성합니다.
- **전문 분야 태그(근거 기반)**: 부산 아파트 인테리어, 구축 아파트 리모델링, 30~50평대 주거 설계, 실측·3D 모델링, 직접 현장관리, 실내건축공사업 등록(`부산진2022-02-07`)
