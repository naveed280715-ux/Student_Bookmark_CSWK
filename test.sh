#!/usr/bin/env bash
# Smoke tests for the Student Resource Hub.
# Usage: bash test.sh http://localhost:8000
# Needs the app running (php -S localhost:8000 -t app). Uses curl only.

BASE="${1:-http://localhost:8000}"
API="$BASE/api.php"
PASS=0
FAIL=0

# check "description" expected_status actual_status [text_that_must_appear] [body]
check() {
  if [ "$2" = "$3" ] && { [ -z "$4" ] || grep -qF -- "$4" <<<"$5"; }; then
    echo "PASS  $1"; PASS=$((PASS + 1))
  else
    echo "FAIL  $1 (expected $2, got $3)"; echo "      $5"; FAIL=$((FAIL + 1))
  fi
}

# Send a request; prints the body, then the status code on the last line.
request() { curl -s -w '\n%{http_code}' "$@"; }
body()    { sed '$d' <<<"$1"; }
status()  { tail -n1 <<<"$1"; }

# 1. Home page loads
R=$(request "$BASE/")
check "home page loads" 200 "$(status "$R")" "Student Resource Hub" "$(body "$R")"

# 2. API lists resources
R=$(request "$API")
check "GET lists resources" 200 "$(status "$R")" '"success":true' "$(body "$R")"

# 3. Adding a valid resource works (unique URL so the test can run again)
URL="https://example.com/test-$$-$RANDOM"
R=$(request -X POST -H 'Content-Type: application/json' \
  -d "{\"title\":\"Test resource\",\"url\":\"$URL\",\"category\":\"Other\",\"description\":\"Added by test.sh\"}" "$API")
check "POST adds a valid resource" 201 "$(status "$R")" '"success":true' "$(body "$R")"
NEW_ID=$(body "$R" | grep -o '"id":[0-9]*' | head -n1 | cut -d: -f2)

# 4. The same URL again is rejected
R=$(request -X POST -H 'Content-Type: application/json' \
  -d "{\"title\":\"Test resource\",\"url\":\"$URL\",\"category\":\"Other\"}" "$API")
check "POST rejects a duplicate URL" 409 "$(status "$R")"

# 5. Invalid input is rejected
R=$(request -X POST -H 'Content-Type: application/json' \
  -d '{"title":"Hi","url":"javascript:alert(1)","category":"Nope"}' "$API")
check "POST rejects invalid input" 422 "$(status "$R")"

# 6. Broken JSON is rejected
R=$(request -X POST -H 'Content-Type: application/json' -d 'not json' "$API")
check "POST rejects broken JSON" 400 "$(status "$R")"

# 7. Delete the test resource (cleans up after itself)
R=$(request -X DELETE "$API?id=$NEW_ID")
check "DELETE removes the test resource" 200 "$(status "$R")"

# 8. Deleting something that doesn't exist
R=$(request -X DELETE "$API?id=999999")
check "DELETE unknown id gives 404" 404 "$(status "$R")"

# 9. Unsupported method
R=$(request -X PUT "$API")
check "PUT is not allowed" 405 "$(status "$R")"

echo
echo "$PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]
