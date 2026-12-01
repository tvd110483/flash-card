export type Card = {
  id: string
  term: string
  definition: string
  hint?: string
}

export type Deck = {
  id: string
  title: string
  description: string
  tag: string
  color: string
  cards: Card[]
}

export const decks: Deck[] = [
  {
    id: 'weekday',
    title: 'Weekday — Thứ trong tuần',
    description: 'Từ vựng thứ trong tuần (NewWords · mJLPT).',
    tag: 'NewWords',
    color: '#1A7A6D',
    cards: [
      {
        id: 'wd1',
        term: '月曜日',
        definition: 'Thứ 2',
        hint: 'げつようび',
      },
      {
        id: 'wd2',
        term: '火曜日',
        definition: 'Thứ 3',
        hint: 'かようび',
      },
      {
        id: 'wd3',
        term: '水曜日',
        definition: 'Thứ 4',
        hint: 'すいようび',
      },
      {
        id: 'wd4',
        term: '木曜日',
        definition: 'Thứ 5',
        hint: 'もくようび',
      },
      {
        id: 'wd5',
        term: '金曜日',
        definition: 'Thứ 6',
        hint: 'きんようび',
      },
      {
        id: 'wd6',
        term: '土曜日',
        definition: 'Thứ 7',
        hint: 'どようび',
      },
      {
        id: 'wd7',
        term: '日曜日',
        definition: 'Chủ nhật',
        hint: 'にちようび',
      },
    ],
  },
  {
    id: 'lesson-24',
    title: 'Lesson 24 — Present Gift Help Guide',
    description: 'Từ vựng Lesson 24: Kanji↔Hiragana và Kanji↔VN (NewWords · mJLPT).',
    tag: 'NewWords',
    color: '#2F5D9F',
    cards: [
      // NA → Hiragana → VN
      { id: 'l24-1', term: 'くれます', definition: 'cho, tặng (tôi)' },

      // Kanji → Hiragana + Kanji → VN
      { id: 'l24-2', term: '直します １', definition: 'なおし' },
      { id: 'l24-3', term: '直します １', definition: 'Trực, sửa, chữa' },

      { id: 'l24-4', term: '連れて行きます', definition: 'つれていく' },
      { id: 'l24-5', term: '連れて行きます', definition: 'Liên Hành, dẫn đi' },

      { id: 'l24-6', term: '連れて来ます ３', definition: 'つれてきる' },
      { id: 'l24-7', term: '連れて来ます ３', definition: 'Liên Lai, dẫn đến' },

      { id: 'l24-8', term: 'を 送ります', definition: 'おくる' },
      { id: 'l24-9', term: 'を 送ります', definition: 'Tống, tiễn' },

      { id: 'l24-10', term: '紹介します', definition: 'しょうかいする' },
      { id: 'l24-11', term: '紹介します', definition: 'Thiệu Giới, introduce.' },

      { id: 'l24-12', term: '案内します', definition: 'あんないする' },
      { id: 'l24-13', term: '案内します', definition: 'Án Nội, guide.' },

      { id: 'l24-14', term: '説明します', definition: 'せつめいする' },
      { id: 'l24-15', term: '説明します', definition: 'Thuyết Minh, explain.' },

      // NA → Hiragana → VN
      { id: 'l24-16', term: 'おじいさん おじいちゃん', definition: 'ông (nội, ngoại)' },
      { id: 'l24-17', term: 'おばあさん おばちゃん', definition: 'bà (nội, ngoại)' },

      { id: 'l24-18', term: '準備', definition: 'じゅんび' },
      { id: 'l24-19', term: '準備', definition: 'Chuẩn Bị' },

      { id: 'l24-20', term: '引っ越します', definition: 'ひっこする' },
      { id: 'l24-21', term: '引っ越します', definition: 'Dẫn Việt, chuyển nhà' },

      { id: 'l24-22', term: 'お菓子', definition: 'おかし' },
      { id: 'l24-23', term: 'お菓子', definition: 'Quả Tử, bánh kẹo' },

      { id: 'l24-24', term: 'ホームステイ', definition: 'homestay' },

      { id: 'l24-25', term: '全部', definition: 'ぜんぶ' },
      { id: 'l24-26', term: '全部', definition: 'Toàn Bộ, all' },

      { id: 'l24-27', term: '自分で', definition: 'じぶんで' },
      { id: 'l24-28', term: '自分で', definition: 'Tự Phân, tự mình' },

      { id: 'l24-29', term: 'ほかに', definition: 'ngoài ra, bên cạnh đó' },
    ],
  },
]
