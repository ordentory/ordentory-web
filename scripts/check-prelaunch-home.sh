#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

grep -Fq 'name="robots" content="noindex,nofollow,noarchive"' index.html
grep -Fq 'href="#products"' index.html
grep -Fq 'data-screen="lite"' index.html
grep -Fq 'data-screen="development"' index.html
grep -Fq 'data-screen="support"' index.html
grep -Fq '판매 준비 중' index.html
grep -Fq '99,000원' index.html
grep -Fq '부가세 포함' index.html
grep -Fq '286-34-01739' index.html
grep -Fq '070-7594-2101' index.html
grep -Fq 'href="/terms.html"' index.html
grep -Fq 'href="/privacy.html"' index.html
grep -Fq 'href="/refund.html"' index.html
grep -Fq 'href="/manual.html"' index.html
grep -Fq 'href="/assets/lite/home.css"' index.html
grep -Fq 'src="/assets/lite/home.js"' index.html
grep -Fq 'data-zoom="200"' index.html

for img in 02-stock.png 03-entry-preview.png 09-count-dialog.png 07-usage-tab.png; do
  test -s "assets/lite/$img"
  grep -Fq "src=\"/assets/lite/$img\"" index.html
done
test -s assets/lite/home.css
test -s assets/lite/home.js
test -f assets/images/brand/ordentory-logo.webp
test "$(tr -d '\r\n' < CNAME)" = ordentory.kr
grep -Fxq 'Disallow: /' robots.txt
if grep -Ein 'href="([^"#]*checkout\.html|[^"]*store\.ordentory\.kr|#(account|checkout|quote|login|signup|mypage))|data-dialog=|<input[[:space:]>]|https://js\.tosspayments\.com' index.html; then
  echo 'The public prelaunch homepage must not expose transactional or simulated account controls.' >&2
  exit 1
fi
if grep -En 'createOrder|purchaseEnabled|initiatePayment|requestPayment|data-member-action|data-quote-' assets/lite/home.js; then
  echo 'The public homepage must not contain storefront simulation or payment code.' >&2
  exit 1
fi
echo 'Public catalogue prelaunch checks passed.'
