#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

grep -Fq 'name="robots" content="noindex,nofollow,noarchive"' index.html
# 디자인 시안 05: 회사소개 → 세 가지 일 → 제품 → 문의
grep -Fq 'id="about"' index.html
grep -Fq 'id="products"' index.html
grep -Fq 'id="lite"' index.html
grep -Fq 'id="development"' index.html
grep -Fq 'id="support"' index.html
grep -Fq '매일 쓰는 물건,' index.html
grep -Fq '판매 준비 중' index.html
grep -Fq '개발 중' index.html
grep -Fq '286-34-01739' index.html
grep -Fq '070-7594-2101' index.html
grep -Fq '평일 09:00~17:00' index.html
if grep -Fq '18:30' index.html; then echo 'Old support hours remain on the homepage.' >&2; exit 1; fi
grep -Fq 'href="/terms.html"' index.html
grep -Fq 'href="/privacy.html"' index.html
# 옛 제품 전용 경로(환불 안내·설치 안내·구매·결제 결과)는 홈 화면에서 연결하지 않는다(옛 제품은 실판매·구매 고객 없음, 2026-12-12).
if grep -En 'href="/?(refund|manual|checkout|payment-success|payment-fail|trial|preview)\.html' index.html; then
  echo 'The homepage must not link to the legacy product purchase, refund or install pages.' >&2
  exit 1
fi
# 현재 이용약관·개인정보처리방침은 계속 연결한다(내용 교체는 확정본이 나온 뒤 별도).
test -s terms.html
test -s privacy.html
# 보관본은 공개 루트에 두지 않는다(원문은 docs/policy-archive-20261212/과 Git 이력에 보관).
if ls ./*-2026-10-07.html >/dev/null 2>&1; then
  echo 'Archived policy copies must not be published from the site root.' >&2
  exit 1
fi
if grep -En 'href="/[a-z-]+-2026-10-07\.html"' ./*.html; then
  echo 'Pages must not link to archived policy copies.' >&2
  exit 1
fi
grep -Eq 'href="/assets/lite/home\.css(\?v=[0-9A-Za-z-]+)?"' index.html
grep -Fq 'src="/assets/lite/home.js"' index.html
grep -Fq 'data-zoom="200"' index.html
grep -Fq 'src="/assets/lite/02-stock.png"' index.html

for img in 02-stock.png 03-entry-preview.png 09-count-dialog.png 07-usage-tab.png; do
  test -s "assets/lite/$img"
done
test -s assets/lite/home.css
test -s assets/lite/home.js
test -f assets/images/brand/ordentory-logo.webp
test "$(tr -d '\r\n' < CNAME)" = ordentory.kr
grep -Fxq 'Disallow: /' robots.txt
# 라이트 링크는 실제 판매 페이지(store.ordentory.kr/lite/)로만 연결한다. 그 밖의 상점 주소(구매·계정 화면)는 열지 않는다.
grep -Fq 'href="https://store.ordentory.kr/lite/"' index.html
if grep -oE 'href="[^"]*store\.ordentory\.kr[^"]*"' index.html | grep -vFx 'href="https://store.ordentory.kr/lite/"'; then
  echo 'The homepage may link only to the Lite sales page on the store domain.' >&2
  exit 1
fi
if grep -Ein 'href="([^"#]*checkout\.html|#(account|checkout|quote|login|signup|mypage))|data-dialog=|<input[[:space:]>]|https://js\.tosspayments\.com' index.html; then
  echo 'The public prelaunch homepage must not expose transactional or simulated account controls.' >&2
  exit 1
fi
if grep -En 'createOrder|purchaseEnabled|initiatePayment|requestPayment|data-member-action|data-quote-|fetch\(' assets/lite/home.js; then
  echo 'The public homepage must not contain storefront simulation or payment code.' >&2
  exit 1
fi
echo 'Public catalogue prelaunch checks passed.'
