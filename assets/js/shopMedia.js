/* 숍 상품 이미지 갤러리 — 상품 데이터(이름 · 가격 · 재고 · 설명)는 건드리지 않고 이미지만 따로 관리해요.
 * 여기에 있는 상품은 목록 카드 · 상세 갤러리에서 이 이미지를 먼저 써요. 없는 상품은 기존 방식(img · 목업 그래픽) 그대로예요.
 * 엽서 이미지는 사이트의 바다 분위기 사진으로 엽서를 만들어 합성한 목업이에요 (실제 판매 상품 사진 아님). */
export const SHOP_MEDIA = {
  bookmarks: {
    badge: '목업 이미지',
    note: 'GYEONGPO PINE COLLECTION 디자인으로 만든 상품 목업 이미지예요. 실제 판매 상품과 세부 디자인은 다를 수 있어요.',
    gallery: [
      { src: 'images/shop/shop-bookmark-main.jpg', label: '3종 세트', alt: '아치형으로 재단한 책갈피 3종 — No.01 네이비 한 그루 소나무, No.02 아이보리 솔잎과 가지, No.03 네이비 해안 송림. 상단에 타공과 금박 숫자 플레이트' },
      { src: 'images/shop/shop-bookmark-detail.jpg', label: '앞 · 뒷면 디테일', alt: '책갈피 No.01의 네이비 앞면과 아이보리 뒷면, 아치 재단과 타공 확대 컷, 금박 플레이트 확대 컷',
        note: 'No.01 앞 · 뒷면과 확대 컷은 디자인 목업이에요. 실제 인쇄 상태와 세부 디자인은 다를 수 있어요.' },
      { src: 'images/shop/shop-bookmark-lifestyle.jpg', label: '사용 연출', alt: '펼친 가이드북 위에 놓인 No.02와 덮은 가이드북에 꽂힌 No.01',
        note: '가이드북은 연출용 소품이에요. 상품 구성은 책갈피 3종 1세트예요.' },
    ],
  },
  guidebook: {
    badge: '목업 이미지',
    note: '브랜드 로고와 사이트 사진으로 만든 가이드북 목업 이미지예요. 실제 판매 상품 사진이 아니에요.',
    // 옵션 안내: 엽서는 기본 구성이 아니에요 (기존 숍 엽서 상품과 같은 구성이라고 단정하지 않아요)
    optionNote: "기본 '한국어판'은 본책 + 접지 지도 1장이에요. 엽서는 '한국어판 + 엽서 세트' 옵션을 고를 때만 함께 받아요.",
    gallery: [
      { src: 'images/shop/shop-guidebook-cover.jpg', label: '표지', alt: '네이비 표지에 Gangneung Guide, ISSUE 07이 적힌 가이드북' },
      { src: 'images/shop/shop-guidebook-spread.jpg', label: '펼친 내지', alt: '왼쪽은 모래사장 사진, 오른쪽은 「빠른 여행보다 느린 하루를」 글이 실린 가이드북 펼침면',
        note: '가이드북 내부 디자인 목업 이미지이며 실제 지면과 다를 수 있습니다.' },
      { src: 'images/shop/shop-guidebook-lifestyle.jpg', label: '엽서 세트 옵션 구성', alt: '가이드북, 접힌 지도 리플릿, 엽서 2장을 함께 놓은 모습 (한국어판 + 엽서 세트 옵션 예시)',
        note: "'한국어판 + 엽서 세트' 옵션의 연출 예시예요. 기본 구성(한국어판)에는 엽서가 없고, 이미지 속 엽서는 실제 구성과 다를 수 있어요." },
    ],
  },
  postcards: {
    badge: '목업 이미지',
    // 이미지와 맞춘 요약 문구 (DB 값 대신 보여 줘요 · 촬영 장소 미확인이라 특정 지명은 넣지 않아요)
    text: { summary: '강릉의 해안 감성을 담은 엽서 6장' },
    note: '사이트의 바다 사진으로 만든 엽서 목업 이미지예요. 실제 판매 상품 사진이 아니에요.',
    gallery: [
      { src: 'images/shop/shop-postcards-main.jpg', label: '대표', alt: '네이비 띠지로 묶은 강릉 바다 사진 엽서 6장' },
      { src: 'images/shop/shop-postcards-spread.jpg', label: '6종 펼침', alt: '바다 · 해변 사진 엽서 6종을 나란히 펼친 모습' },
      { src: 'images/shop/shop-postcards-lifestyle.jpg', label: '봉투 연출', alt: '네이비 봉투에 꽂은 엽서와 엽서 뒷면' },
    ],
  },
};
