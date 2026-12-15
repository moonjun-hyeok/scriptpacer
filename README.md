# ScriptPacer — ElevenLabs 요금 계산기 + 보이스오버 대본 페이서

**배포 주소 (GitHub Pages):** https://moonjun-hyeok.github.io/scriptpacer/

영문 SEO용 정적 웹툴 완성본입니다. 서버·빌드 도구 없이 `index.html` 하나로 동작하고, GitHub Pages·Vercel·Cloudflare Pages에 그대로 올릴 수 있습니다(비용 0원).

- 페이지: `index.html`
- 계산 엔진: `calc.js` (요금표·모델표·플랜 추천 알고리즘)
- 화면 연결: `app.js` (실시간 렌더, localStorage, 복사/일시정지 태그 삽입, CTA 설정 1곳)
- 디자인: `styles.css`
- 공유 이미지: `og-image.png` (1200×630)
- SEO: `robots.txt`, `sitemap.xml`, JSON-LD(WebApplication + FAQPage 10문항), `.nojekyll`
- 검증: `tests/smoke.py` (Playwright, 32개 항목 — 전부 통과)

## 지금 바로 보기

1. `index.html`을 브라우저로 열면 바로 동작합니다.
2. 로컬 서버로 확인하려면 이 폴더에서:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

`file://`로 열면 브라우저 정책상 localStorage 저장이 막힐 수 있습니다(계산은 정상 동작). 로컬 서버나 실제 도메인에서는 대본이 자동 저장됩니다.

## 배포 전에 바꿀 것

1. **어필리에이트 링크** — `app.js` 맨 위 `CTA` 객체 한 곳

```js
var CTA = {
  url: 'https://try.elevenlabs.io/35iqrg26cdrz', // PartnerStack 추천 링크
  affiliate: true   // false 로 두면 공식 사이트 + "Not an affiliate link" 배지
};
```

`url`·`affiliate` 두 값이 버튼 링크, `rel`(sponsored nofollow noopener), 배지, 고지문을 모두 정합니다. `index.html`의 링크는 JavaScript가 꺼졌을 때 쓰는 정직한 기본값(공식 사이트)이므로 고치지 않습니다.

2. **도메인** — `https://scriptpacer.app` 를 실제 도메인으로 바꿉니다. 현재 배포본은 이미 GitHub Pages 주소(`https://moonjun-hyeok.github.io/scriptpacer/`)로 바꿔 두었습니다.
   - `index.html`: `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image` (4곳)
   - `sitemap.xml`: `<loc>`
   - `robots.txt`: `Sitemap:` 줄

3. **(선택) 브랜드명** — `ScriptPacer` 를 다른 이름으로 쓰려면 `index.html`/푸터/OG 이미지에서 일괄 치환하고 `og-image.png`를 다시 만들면 됩니다.

## 배포 (서버비 0원)

**GitHub Pages**
1. 새 저장소를 만들고 이 폴더의 파일을 그대로 올립니다(`git init` → `git add .` → `git commit` → `git push`).
2. Settings → Pages → Source: `Deploy from a branch` → Branch: `main` / `/ (root)` → Save.
3. 1~2분 뒤 `https://<아이디>.github.io/<저장소>/` 에서 열립니다.
4. 프로젝트 페이지(하위 경로)로 쓰면 canonical·og:url도 그 경로에 맞추거나, 커스텀 도메인을 붙이는 편이 좋습니다(권장: 커스텀 도메인 + 저장소 루트에 `CNAME` 파일).

**Vercel** — `npx vercel` 실행 후 Framework: Other, Build Command 없음, Output Directory `.` 로 배포. 또는 대시보드에서 폴더를 드래그.

**Cloudflare Pages / Netlify Drop** — 폴더를 그대로 드래그하면 끝. 파일 수가 적고 외부 요청이 0이라 로딩이 매우 빠릅니다.

## 확인한 ElevenLabs 요금·크레딧 기준 (2026-12-13, 공식 페이지)

출처: `elevenlabs.io/pricing`, `elevenlabs.io/pricing/api`, `elevenlabs.io/affiliates`, `elevenlabs.io/affiliate-partner-guide`, `elevenlabs.io/affiliates-terms`, 도움말(일시정지 태그).

| 플랜 | 월 요금 | 월 크레딧 | 연 요금(2개월 무료) |
|---|---|---|---|
| Free | $0 | 10,000 | — |
| Starter | $6 (첫 달 $1) | 30,000 | $60 |
| Creator | $22 (첫 달 $11) | 121,000 | $220 |
| Pro | $99 | 600,000 | $990 |
| Scale | $299 | 1,800,000 | $2,990 |
| Business | $990 | 6,000,000 | $9,900 |
| Enterprise | 별도 협의 | 별도 | — |

- **글자당 크레딧**: 웹앱은 모든 모델 1크레딧/글자. API는 Eleven v4·v3·Multilingual v2 = 1, v4 Turbo·v3 Conversational·Flash·Turbo = 0.5.
- **API 가격**: 1,000글자당 $0.08(v4, v3, Multilingual v2), $0.04(v4 Turbo, v3 Conversational, Flash, Turbo).
- **1회 생성 한도**: 웹앱 10,000자(Eleven v4) / 5,000자(그 외). API 10,000자(v4, Multilingual v2), 5,000자(v3), 40,000자(Flash·Turbo v2.5).
- **롤오버**: 유료 플랜에서 미사용 크레딧 최대 2개월 이월(2배까지, 잔액 3배 상한). Free는 이월 없음, 다운그레이드/해지 시 중단.
- **일시정지 태그**: Multilingual v2·Flash v2/v2.5·Turbo v2 지원, 최대 3초. Eleven v3·v4는 SSML 미지원이라 `[pause]`/`[long pause]` 오디오 태그 사용. 태그도 글자로 과금.
- 첫 달 할인(Starter $1, Creator $11)은 계정당 1회.

> 요금이 바뀌면 **세 곳**을 함께 고쳐야 합니다: `calc.js`의 `PLANS`/`MODELS`, `index.html`의 정적 요금표·모델표, FAQ 문장. UI 계산·표 렌더링은 `calc.js` 값에서 자동으로 나옵니다.

## ElevenLabs 어필리에이트 가입 절차 (조회만, 제출 안 함)

1. `elevenlabs.io/affiliates` → **Join today** → `elevenlabs.io/app/home?affiliate=true` (ElevenLabs 계정 필요, 없으면 가입).
2. 이메일 입력 → **PartnerStack** 가입/로그인(`dash.partnerstack.com`, Google 계정 연동 가능).
3. 신청 정보: 활동 채널 링크(웹사이트·유튜브·뉴스레터·SNS), 다루는 주제/독자, 홍보 계획. 허위 수치 없이 실제 채널로 적는 것이 승인에 유리합니다.
4. 승인 후 대시보드에서 추천 링크 확인·커스텀 링크 생성 → Commissions → Setup Withdrawals 에서 Stripe/PayPal/직접입금 및 세금 서류 설정.

**조건·수수료(공식)**
- 수수료: Starter·Creator·Pro·Scale 결제액의 **22% × 12개월**, Business **11%**, Enterprise 제외.
- 지급: 첫 결제 후 90일이 지나 활성화되고, PartnerStack 지급 주기(매월 1~15일)에 맞춰 지급.
- 자격: 만 18세 이상, 유효한 ElevenLabs 계정, **개인 명의만**(법인·복수 계정 불가), 요청 시 KYC/세금 정보 협조, 링크 근처에 제휴 고지 필수.
- 최소 트래픽·구독자 기준은 공개돼 있지 않고 승인은 ElevenLabs 재량입니다.

**가입 시 준비할 것**: ElevenLabs 로그인 이메일, 채널 URL, 사이트/채널 소개 한두 문장, 정산 계좌(Stripe/PayPal) 및 세금 정보.

## 상표·정책 주의 (페이지에 반영됨)

- ElevenLabs 상표는 **헤더·마스트헤드·사이트 전역 내비게이션에 쓰지 않습니다.** 브랜드는 ScriptPacer, 본문에서만 제품명을 언급합니다.
- 공식 사이트처럼 보이면 안 됩니다(로고·색·레이아웃 모방 금지). 그래서 보라/인디고 계열의 독자 디자인을 썼습니다.
- 어필리에이트 링크에는 **근처에 명확한 제휴 고지**가 필요합니다. CTA 버튼 바로 아래 문장과 푸터 문구로 넣었고, 링크는 `rel="sponsored nofollow noopener"`입니다.
- 문구를 고칠 때 이 세 가지는 유지하세요.

## 검증

```bash
# 이 환경(Chromium 라이브러리가 없는 컨테이너)에서 실행할 때
export LD_LIBRARY_PATH=/workspace/work/tmp/cs/sysroot/usr/lib/x86_64-linux-gnu:/workspace/work/tmp/cs/sysroot/lib/x86_64-linux-gnu
python3 tests/smoke.py
```

일반 PC에서는 `pip install playwright && playwright install chromium` 후 `python3 tests/smoke.py`.

통과 항목(32개): 콘솔/페이지 에러 0 · 글자·단어·읽기 시간 계산 일치 · 모델/모드 전환 시 크레딧 0.5배 · 플랜 추천 5구간(Starter→Creator→Pro→Business→Enterprise) · 커스텀 길이 모드 · WPM 프리셋 · 일시정지 태그 삽입/모델별 분기 · localStorage 복원 · 빈 상태 · 3개 뷰포트 가로 스크롤 없음 · JSON-LD FAQ가 화면 FAQ와 일치.

## 다음 단계 제안

1. 도메인 연결 후 Search Console에 `sitemap.xml` 제출, 1~2주 뒤 색인 확인.
2. 키워드 확장 페이지: "elevenlabs pricing", "elevenlabs credits per character", "ai voiceover cost", "words to minutes", "text to speech cost calculator".
3. 두 번째 무료 툴(단어↔분 변환, 자막 길이 계산기)을 붙여 내부 링크를 만들면 사이트 평가에 도움이 됩니다.
4. 트래픽이 붙으면 Cloudflare Web Analytics 같은 쿠키 없는 카운터만 추가(현재는 외부 요청 0, 쿠키 0).
5. 백링크: Indie Hackers / Product Hunt 런치, 유튜브 설명란, 관련 서브레딧(홍보 규정 확인 후).
