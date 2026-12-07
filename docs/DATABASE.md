# WAVE Local 데이터베이스 설계서

- 데이터베이스: **Google Cloud Firestore** (Firebase, 문서형 NoSQL)
- 로그인: **Firebase Authentication** (이메일 · Google)
- 보안: `firestore.rules` (서버에서 권한 검사)
- 작성일: 2026-12-07

## 1. 왜 Firebase(Firestore)인가

| 기준 | Firebase (선택) | Supabase |
|---|---|---|
| 기존 로그인 | 이미 연결됨 → 그대로 사용 | 로그인 연동을 새로 해야 함 |
| 관리 | 콘솔 하나 | 서비스가 하나 더 늘어남 |
| 데이터 형태 | 문서형 — 주문 1건 안에 주문 상품을 함께 저장 | 표(SQL) — 매출 · 정산 집계에 유리 |
| 권한 | Security Rules | Row Level Security |
| 비용 | 무료(Spark) 범위로 과제 · 초기 운영 가능 | 무료 범위 있음 |

매출 · 정산을 SQL로 복잡하게 집계해야 하는 시점(제휴사 수십 곳 이상)이 오면, Firestore → BigQuery 내보내기 또는 Supabase 이전을 검토합니다.

## 2. 요구 엔티티 ↔ 실제 저장 위치

| 요구 엔티티 | Firestore 위치 | 비고 |
|---|---|---|
| Users | `users/{uid}` | 이름, 이메일, **role**(customer·partner·admin), partnerId, 기본 배송지, 마케팅 동의 |
| CartItems | `users/{uid}/private/cart` | `items: [{key, id, opt, qty}]` (비회원은 브라우저에 저장 → 로그인 시 합침) |
| Wishlists | `users/{uid}/private/wish` | `items: [{type, id, at}]` (상품·숙소·장소·코스·기사 모두 찜 가능) |
| (최근 본 상품) | `users/{uid}/private/recent` | 최대 20개 |
| Destinations | `destinations/{id}` + `regions/{id}` | regions: 지역 목록(오픈/오픈 예정), destinations: 지역 종합 가이드 |
| Attractions | `spots/{id}` | 관광지 · 카페거리 · 맛집 거리 · 시장 (cat으로 구분), 좌표, 운영 정보, `real: true` |
| TravelCourses | `courses/{id}` | `plan[day].items[]`가 spots를 id로 참조 |
| Accommodations | `stays/{id}` | 숙소 정보 |
| Rooms | `stays/{id}.rooms[]` | 객실을 숙소 문서 안에 포함(객실 수가 적어 한 번에 읽는 게 효율적). 객실이 많아지면 `stays/{id}/rooms/{roomId}` 하위 컬렉션으로 분리 |
| TravelProducts | `products/{id}` | 패스 · 투어 · 패키지 · 숙박 패키지 · 체험 (type) |
| ProductOptions | `products` 필드 (unit, childRate, capacity, closedDays, soldOut) · `shop/{id}.options[]` | 숍 옵션은 옵션값별 재고(stock)를 가짐 |
| Bookings | `bookings/{autoId}` | 예약번호(no), uid, itemId, partnerId, 날짜, 인원, 예약자, 금액, 상태, 요청, 처리 이력 |
| BookingItems | `bookings` 문서 안 | 현재 1예약 = 1상품. 여러 상품 묶음 예약이 필요해지면 `items[]` 배열로 확장 |
| Payments | `bookings`·`orders`의 `payMethod`, `paymentStatus`, `refund` | PG 연동 시 `payments/{paymentKey}` 컬렉션을 추가해 결제 승인 원본을 서버(Cloud Functions)가 기록 |
| ShopProducts | `shop/{id}` | 가격 · 할인 · 재고 · 옵션 · 규격 |
| Orders | `orders/{autoId}` | 주문번호, uid, 배송지, 금액, 결제 · 배송 상태, 송장 |
| OrderItems | `orders.items[]` | 주문 시점의 상품명 · 옵션 · 단가를 복사해 저장(이후 가격이 바뀌어도 주문 기록 유지) |
| Reviews | `reviews/{autoId}` | `target`("product:oneday-pass" 형식), rating 1–5, text, hidden |
| (상품 Q&A) | `qna/{autoId}` | 숍 상품 질문 · 비밀글 · 관리자 답변 |
| Partners | `partners/{id}` | 업체명, 업종, 소개, 위치, 연락처, 이미지, 예약 가능 시간, **수수료율** |
| PartnerSettlements | (현재) 관리자 화면에서 bookings를 partnerId별로 집계 | 실제 송금이 시작되면 `settlements/{partnerId_YYYYMM}` 문서로 확정 금액을 기록 |
| Inquiries | `inquiries/{autoId}` | 유형, 관련 예약·주문 번호, 내용, 상태(open/answered), 답변 |
| MagazineArticles | `articles/{id}` | 본문은 `[["p","문단"],["h","소제목"],["q","인용"]]` 구조 |
| Notices | `notices/{id}` | pin(필독) |
| Coupons | `coupons/{CODE}` | 정률 · 정액 · 배송비 무료, 최소 금액, 최대 할인, 적용 범위 |
| (사이트 설정) | `meta/site` | 메인 문구, 이달의 추천 여행지 |
| (뉴스레터) | `subscribers/{autoId}` | 이메일 · 신청 경로 |

## 3. 관계도

```mermaid
erDiagram
  USERS ||--o{ BOOKINGS : "uid"
  USERS ||--o{ ORDERS : "uid"
  USERS ||--o{ REVIEWS : "uid"
  USERS ||--o{ INQUIRIES : "uid"
  USERS ||--|| PRIVATE_CART : "users/{uid}/private"
  USERS ||--|| PRIVATE_WISH : "users/{uid}/private"
  USERS }o--o| PARTNERS : "partnerId (제휴사 계정)"
  PARTNERS ||--o{ PRODUCTS : "partner"
  PARTNERS ||--o{ STAYS : "partner"
  PARTNERS ||--o{ BOOKINGS : "partnerId"
  REGIONS ||--o{ SPOTS : "region"
  REGIONS ||--o{ COURSES : "region"
  COURSES }o--o{ SPOTS : "plan.items.spot"
  COURSES }o--o{ PRODUCTS : "products[]"
  STAYS ||--|{ ROOMS : "rooms[] (포함)"
  PRODUCTS ||--o{ BOOKINGS : "itemId"
  ROOMS ||--o{ BOOKINGS : "itemId = stay:room"
  SHOP ||--o{ ORDER_ITEMS : "items[].id"
  ORDERS ||--|{ ORDER_ITEMS : "items[] (포함)"
  COUPONS ||--o{ BOOKINGS : "coupon.code"
  COUPONS ||--o{ ORDERS : "coupon.code"
```

## 4. 상태 값

| 대상 | 필드 | 값 |
|---|---|---|
| 예약 | status | `pending_payment`(결제 대기 · 테스트) → `confirmed`(확정) → `completed`(이용 완료) / `cancelled` / `refunded` |
| 예약 · 주문 | paymentStatus | `test_pending`(테스트 모드 · 실제 결제 없음) → `paid` / `refund_pending` / `refunded` |
| 주문 | status | `pending_payment` → `preparing` → `shipping` → `delivered` / `cancelled` / `returned` |
| 예약 · 주문 | request | `{type: cancel·change·return, reason, at, status: requested·done, reply}` — 고객은 요청만, 처리는 관리자 |

## 5. 데이터 흐름

1. **예약**: 상품 상세 → (날짜 · 인원 · 잔여 확인) → `reserve.html` 10단계 → `bookings` 생성(규칙상 `pending_payment` + `test_pending`만 허용) → 마이페이지 → 관리자/제휴사가 상태 변경 → 고객 화면에 반영
2. **주문**: 장바구니(`private/cart`) → 주문서 → `orders` 생성 → 장바구니에서 주문 상품 삭제 → 관리자가 결제 확인 · 출고 · 송장 등록 → 마이페이지 배송 조회
3. **리뷰**: 로그인 회원 → `reviews` → 상품 카드 평점은 실제 리뷰 평균으로만 계산(예시 평점 없음)
4. **콘텐츠**: `assets/js/data.js`(기본값) → 관리자 '초기 데이터 올리기' → Firestore → 이후 관리자 화면에서 수정한 값이 사이트에 반영

## 6. 권한 (firestore.rules 요약)

| 데이터 | 고객 | 제휴사 | 관리자 |
|---|---|---|---|
| 콘텐츠(상품·숙소·장소·기사…) | 읽기 | 읽기 | 읽기 · 쓰기 |
| 내 프로필 | 읽기 · 수정 (**role 변경 불가**) | 같음 | 전체 · 역할 변경 |
| 예약 | 본인 것 생성 · 읽기 · **요청만** 수정 | 자기 업체 예약 읽기 · 상태/메모 수정 | 전체 |
| 주문 | 본인 것 생성 · 읽기 · 요청만 수정 | - | 전체 |
| 리뷰 · Q&A | 누구나 읽기, 회원 작성, 본인 삭제 | 같음 | 숨김 · 삭제 · 답변 |
| 1:1 문의 | 본인 것 | 본인 것 | 전체 · 답변 |
| 뉴스레터 신청 | 신청만 | 신청만 | 열람 |

## 7. 개인정보 · 결제정보 보호 원칙

- 비밀번호는 Firebase Authentication이 관리하며 사이트 · DB에 저장하지 않아요.
- 카드번호 · 계좌번호 등 결제 정보는 **입력받지 않아요.** PG 연동 시에도 결제창(PG사)에서 처리하고, DB에는 결제 승인 번호와 금액만 저장해요.
- 브라우저(localStorage)에는 비회원 장바구니 · 찜 · 최근 본 상품만 저장해요. Firestore가 연결되지 않은 경우에만 예약 · 주문이 그 브라우저에 임시 저장되고, 화면에 그 사실을 표시해요.
- 금액은 지금 브라우저에서 계산해요. **실제 결제를 붙일 때는 Cloud Functions(서버)에서 금액을 다시 계산 · 검증**해야 해요 (화면 조작으로 금액을 바꾸는 것을 막기 위해).
