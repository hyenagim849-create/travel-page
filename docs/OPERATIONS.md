# WAVE Local 배포 · 운영 가이드

## 1. 처음 한 번만 하는 설정

### ① Firestore(데이터베이스) 켜기
1. [Firebase 콘솔](https://console.firebase.google.com) → `wave-local` 프로젝트
2. 왼쪽 **데이터베이스 및 스토리지 → Firestore Database → 데이터베이스 만들기**
3. 위치: **asia-northeast3 (서울)** → **프로덕션 모드로 시작** → 만들기
4. 위쪽 **규칙(Rules)** 탭 → 저장소의 `firestore.rules` 내용을 전부 붙여넣고 **게시**

> Firestore를 켜기 전에도 사이트는 동작해요. 다만 예약 · 주문이 그 브라우저에만 저장되고, 관리자 페이지는 잠겨 있어요.
> 사이트는 DB 연결 여부를 탭마다 10분간 기억해요. Firestore를 켠 직후에는 **새 탭**으로 사이트를 열어 주세요.

### ② 파일 올리기 (GitHub Desktop 권장)
1. GitHub Desktop에서 `travel-page` 저장소를 Clone
2. 받은 zip을 풀어 **폴더째(assets, images, docs 포함)** 저장소 폴더에 복사 · 덮어쓰기
3. Summary에 `플랫폼 개편` 입력 → **Commit to main** → **Push origin**
4. 1–2분 뒤 https://hyenagim849-create.github.io/travel-page/ 에서 Ctrl+F5

### ③ 관리자 지정
1. 사이트에서 운영자 계정으로 한 번 로그인 (자동으로 `users/{uid}` 문서가 생겨요)
2. Firebase 콘솔 → Firestore → `users` → 내 문서 → `role` 값을 `customer` → **`admin`** 으로 수정
3. 사이트 맨 아래 **관리자** → `admin.html` 접속

### ④ 초기 데이터 올리기
`admin.html#setup` → **비어 있는 컬렉션에 초기 데이터 올리기**
→ 이후 상품 가격 · 재고 · 판매 상태, 숙소 요금, 공지, 매거진, 쿠폰을 관리자 화면에서 수정할 수 있어요.

### ⑤ 제휴사 계정 만들기
1. 제휴사 담당자가 사이트에 가입
2. 관리자 → **회원 관리**에서 역할을 `제휴사`로, 제휴사를 해당 업체로 지정
3. 담당자가 `admin.html`에 들어가면 자기 업체 예약만 보이는 **파트너 센터**가 열려요

## 2. 지금 되는 것 / 연결이 필요한 것

| 기능 | 지금 | 실제 운영에 필요한 것 |
|---|---|---|
| 회원가입 · 로그인 · 비밀번호 찾기 · 탈퇴 | ✅ 작동 | – |
| 예약 10단계 · 주문서 · 장바구니(회원은 계정 저장) | ✅ 작동 (결제는 **테스트 모드**) | – |
| 결제 | ❌ 선택만 저장, 실제 결제 없음 | PG 계약(토스페이먼츠 · 포트원 등), 사업자등록, **Cloud Functions(Blaze 요금제)**에서 결제 승인 · 금액 검증 후 `paymentStatus: paid` 기록 |
| 잔여 수량 · 예약 가능 여부 | ⚠️ 테스트 데이터(날짜별 계산값) + 관리자가 정한 정원 · 마감일 | 제휴사 재고 연동 또는 예약 수 집계(서버) |
| 예약 · 주문 알림 메일/문자 | ❌ 마이페이지에서만 확인 | Firebase Extension *Trigger Email*(Blaze) 또는 문자 발송 서비스 |
| 배송 조회 | ⚠️ 관리자가 입력한 상태 · 송장번호 | 택배사 조회 API |
| 사진 리뷰 · 관리자 사진 업로드 | ❌ | Firebase Storage(Blaze 요금제). 지금은 `images/` 폴더에 올리고 관리자 화면에서 선택 |
| 지도 | ✅ OpenStreetMap(무료, 키 불필요) | – |
| 주소 검색 | ❌ 직접 입력 | 다음(카카오) 우편번호 서비스 |
| 다국어 | ❌ 이번 개편에서 제외 | 번역 데이터 추가 |

## 3. 실제 사업 전 확인할 것 (법률 자문 아님 · 전문가 확인 필요)

- 사업자등록, 통신판매업 신고
- 여행상품 판매 시 관광진흥법에 따른 **여행업 등록** 및 보증보험
- 전자상거래법상 청약철회 · 환불 기준, 소비자분쟁해결기준(공정거래위원회 고시)에 맞춘 **취소 · 환불 규정 재작성** (현재 규정은 예시)
- 개인정보보호법에 맞춘 개인정보처리방침 · 보관 기간 확정, 제휴사 제공 동의 문구 검토
- 제휴사와 수수료 · 정산 주기 · 취소 책임을 정한 계약서
- 실제 사진 · 업체 정보는 사용 허락을 받은 것만 사용

## 4. 새 지역 추가하기 (예: 제주)
1. 관광지 정보를 공식 자료(한국관광공사 · 지자체)로 확인
2. 관리자 → **여행지 · 관광지**에서 장소 등록 (`region: jeju`, 실제 관광지 체크, 확인 날짜 기록)
3. `regions` 문서의 제주 `status`를 `open`으로, `destinations/jeju` 가이드 작성
4. 코스 · 상품 등록 → 메인 · 탐색 · 검색에 자동으로 나타나요

## 5. 비용 · 한도 (Spark 무료 요금제)
- Firestore 하루 읽기 5만 회 · 쓰기 2만 회 · 저장 1GiB
- 페이지 한 번 열 때 콘텐츠 문서를 수십 개 읽어요 → 하루 약 1,000회 방문까지 무료 범위로 예상
- 결제 · 메일 · 사진 업로드를 붙이려면 Blaze(종량제)로 바꿔야 해요

## 6. 파일 구조
```
index.html          메인
explore.html        여행지 · 관광지 · 카페/맛집 목록
destination.html    지역 종합 가이드 (?id=gangneung)
courses.html / course.html   코스 목록 / 상세 (지도 동선)
spot.html           관광지 · 카페거리 · 맛집 거리 상세
stays.html / stay.html / room.html   숙소 목록 / 숙소 상세 / 객실 상세
booking.html / product.html          여행 상품 목록 / 상세
reserve.html / reserve-done.html     예약 10단계 / 예약 완료
magazine.html / article.html         매거진 / 기사
shop.html / item.html / cart.html / checkout.html / order-done.html
search.html         통합 검색
mypage.html         마이페이지 (#bookings #orders #wishlist #reviews #inquiry …)
help.html / policy.html              고객센터 / 약관 · 개인정보 · 환불 규정
admin.html          관리자 · 제휴사 센터
404.html            없는 주소 안내
tour.html / promo.html               스테이 소담 기획전 / 시네마틱 영상 (기존)
assets/css/wave.css 공통 디자인
assets/js/core.js   공통 기능 (헤더 · 로그인 · 저장 · 장바구니 · 찜 · 검색)
assets/js/data.js   기본 콘텐츠 (실제 관광 정보 + 가상 상품, 확인일 2026-12-07)
assets/js/pages/    페이지별 스크립트
firestore.rules     데이터베이스 보안 규칙
docs/               설계서 · 운영 가이드
```
