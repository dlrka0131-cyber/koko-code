// 단계 지도와 규칙 — 레벨(섬) 5개 × 10단계
// 레벨1 처음 섬: 네모 상자가 로봇 부품을 모음(순서) → 레벨2 봄섬: 여행 준비물(보석 줍기)
// → 레벨3 여름섬: 여름 놀이(반복) → 레벨4 가을섬: 곡식을 창고에(반복 안에 여러 블록)
// → 레벨5 겨울섬: 크리스마스 장식으로 집 꾸미기(모두 쓰기 + 고치기). 10단계마다 배를 타고 다음 섬으로.
// 지도 글자: S 출발, F 준비물/선착장(도착 칸), J 보석, G 풀, T 나무, R 바위, W 물, B 다리(세로로 건넘), . 바다
// 나무는 가장자리에만, 출발·준비물·보석 칸 바로 아래 칸에는 두지 않는다(화면에서 가림)
// 각 레벨 1단계는 S가 왼쪽 끝 줄(배가 왼쪽에서 들어옴), 10단계는 F가 오른쪽 끝 줄(배가 오른쪽으로 떠남)
const m = dir => ({ type: 'move', dir });
const U = m('up'), D = m('down'), L = m('left'), R = m('right'), P = { type: 'pick' };
const loop = (n, ...body) => ({ type: 'loop', n, body });

// kind: part 로봇 몸에 붙임 / wear 입음 / barn 창고에 넣음 / house 집에 놓음
export const ISLANDS = [
  { lv: 1, name: '처음 섬', theme: 'grass', kind: 'part', bag: '로봇 부품', learn: '순서대로' },
  { lv: 2, name: '봄섬', theme: 'spring', kind: 'wear', bag: '여행 준비물', learn: '보석 줍기' },
  { lv: 3, name: '여름섬', theme: 'summer', kind: 'wear', bag: '여름 놀이', learn: '반복하기' },
  { lv: 4, name: '가을섬', theme: 'autumn', kind: 'barn', bag: '코코의 창고', learn: '반복 안에 여러 블록' },
  { lv: 5, name: '겨울섬', theme: 'winter', kind: 'house', bag: '코코의 집', learn: '모두 쓰기 · 고치기' },
];

export const CHAPTERS = [
  { lv: 1, name: '한 방향으로', blocks: ['move'] },
  { lv: 1, name: '방향 바꾸기', blocks: ['move'] },
  { lv: 2, name: '보석 줍기', blocks: ['move', 'pick'] },
  { lv: 2, name: '보석 여러 개', blocks: ['move', 'pick'] },
  { lv: 3, name: '반복하기', blocks: ['move', 'pick', 'loop'] },
  { lv: 3, name: '반복 여러 번', blocks: ['move', 'pick', 'loop'] },
  { lv: 4, name: '반복 안에 2개', blocks: ['move', 'pick', 'loop'] },
  { lv: 4, name: '반복 안에 더 많이', blocks: ['move', 'pick', 'loop'] },
  { lv: 5, name: '모두 써 보기', blocks: ['move', 'pick', 'loop'] },
  { lv: 5, name: '고치기', blocks: ['move', 'pick', 'loop'] },
];

export const LEVELS = [
  // ---------- 레벨1 처음 섬: 로봇 부품 (방향 블록만) ----------
  { ch: 0, item: 'legs', name: '다리', say: '다리를 가지러 가요', map: ['TGGGG', 'GSGFG', 'GGGGT'], sol: [R, R] },
  { ch: 0, item: 'head', name: '머리', say: '머리를 가지러 가요', map: ['TGSGG', 'GGGGG', 'GGGGG', 'GGFGT'], sol: [D, D, D] },
  { ch: 0, item: 'eyes', name: '눈', say: '눈을 가지러 가요', map: ['GGGGT', 'TGGGG', 'SGGGF', 'GGGGG'], sol: [R, R, R, R] },
  { ch: 0, item: 'arms', name: '팔', say: '팔을 가지러 가요', map: ['SGGGT', 'GGGGG', 'GGGFG', 'TGGGG'], sol: [R, R, R, D, D] },
  { ch: 0, item: 'antenna', name: '안테나', say: '위로, 왼쪽으로 가요', map: ['TGGGG', 'GFGGG', 'GGGGG', 'GGGGS'], sol: [U, U, L, L, L] },
  { ch: 1, item: 'mouth', name: '입', say: '다리를 건너 입을 가지러 가요', map: ['TGSGG', 'GGGGG', 'WWBWW', 'GGGGG', 'GGFGT'], sol: [D, D, D, D] },
  { ch: 1, item: 'ears', name: '귀', say: '오른쪽, 아래, 다시 오른쪽!', map: ['SGGGGT', 'GGGGGG', 'GGGGGG', 'TGGGGF'], sol: [R, R, R, R, D, D, D, R] },
  { ch: 1, item: 'buttons', name: '가슴 단추', say: '다리가 어디 있는지 찾아요', map: ['GGSGT', 'GGGGG', 'WWWBW', 'GGGGG', 'TGGGF'], sol: [R, D, D, D, D, R] },
  { ch: 1, item: 'battery', name: '배터리', say: '다리를 건너 배터리까지!', map: ['SGGGT', 'GGGGG', 'WWBWW', 'GGGGG', 'TGGGF'], sol: [R, R, D, D, D, D, R, R] },
  { ch: 1, item: 'boat', name: '배', say: '로봇 완성! 배를 타러 가요', map: ['SGGGGT', 'GGGGGG', 'TGGGGF'], sol: [R, R, R, R, D, D, R] },
  // ---------- 레벨2 봄섬: 여행 준비물 (보석 줍기) ----------
  { ch: 2, item: 'hat', name: '모자', say: '보석을 줍고 모자를 가지러 가요', map: ['TGGGGG', 'SGJGFG', 'GGGGGT'], sol: [R, R, P, R, R] },
  { ch: 2, item: 'bag', name: '가방', say: '보석을 줍고 가방을 가지러 가요', map: ['GGSGT', 'GGGGG', 'GGJGG', 'TGGGG', 'GGFGG'], sol: [D, D, P, D, D] },
  { ch: 2, item: 'scarf', name: '목도리', say: '보석 2개를 줍고 목도리까지!', map: ['SJGJG', 'GGGGF', 'TGGGG'], sol: [R, P, R, R, P, R, D] },
  { ch: 2, item: 'boots', name: '장화', say: '보석을 줍고 다리를 건너요', map: ['GSGGT', 'GJGGG', 'WBWWW', 'GGGGG', 'TGFGG'], sol: [D, P, D, D, D, R] },
  { ch: 2, item: 'goggles', name: '고글', say: '아래로, 옆으로 보석을 주워요', map: ['SGGGT', 'JGGGG', 'GGGGG', 'JGGJF', 'GGGGG'], sol: [D, P, D, D, P, R, R, R, P, R] },
  { ch: 3, item: 'map', name: '지도', say: '보석 3개를 줍고 지도까지!', map: ['TGGGGGT', 'SJGJGJF', 'GGGGGGG'], sol: [R, P, R, R, P, R, R, P, R] },
  { ch: 3, item: 'bottle', name: '물병', say: '보석 3개를 줍고 물병까지!', map: ['GSGGT', 'GJGGG', 'GGGGG', 'GJGJF', 'TGGGG'], sol: [D, P, D, D, P, R, R, P, R] },
  { ch: 3, item: 'compass', name: '나침반', say: '보석을 줍고 다리를 건너요', map: ['SGJGT', 'GGGGG', 'WWBWW', 'GGJGG', 'TGGGF'], sol: [R, R, P, D, D, D, P, D, R, R] },
  { ch: 3, item: 'lunch', name: '도시락', say: '보석 3개를 줍고 도시락까지!', map: ['TGGGGT', 'GSJJGG', 'GGGGJG', 'GGGGFG'], sol: [R, P, R, P, R, D, P, D] },
  { ch: 3, item: 'boat', name: '배', say: '보석을 모두 줍고 배를 타러 가요!', map: ['TGGGGGG', 'SJGGJGG', 'GGGGGJF'], sol: [R, P, R, R, R, P, R, D, P, R] },
  // ---------- 레벨3 여름섬: 여름 놀이 (반복하기) ----------
  { ch: 4, item: 'sunhat', name: '여름 모자', say: '반복하기로 여름 모자까지 가요', map: ['TGGGGT', 'SGGGGF', 'GGGGGG'], sol: [loop(5, R)] },
  { ch: 4, item: 'snorkel', name: '물안경', say: '반복하기로 아래로 가요', map: ['GSGT', 'GGGG', 'GGGG', 'GGGG', 'TFGG'], sol: [loop(4, D)] },
  { ch: 4, item: 'lei', name: '꽃목걸이', say: '이번엔 왼쪽으로 반복해요', map: ['TGGGGT', 'FGGGGS', 'GGGGGG'], sol: [loop(5, L)] },
  { ch: 4, item: 'tube', name: '튜브', say: '반복하기 2개로 가요', map: ['SGGGT', 'GGGGG', 'GGGGG', 'TGGFG'], sol: [loop(3, R), loop(3, D)] },
  { ch: 4, item: 'flippers', name: '오리발', say: '다리를 건너 오리발까지!', map: ['GGGGFT', 'BWWWWW', 'GGGGGG', 'SGGGGT'], sol: [loop(3, U), loop(4, R)] },
  { ch: 5, item: 'watergun', name: '물총', say: '쭉 가서 보석을 줍고 내려가요', map: ['TGGGGGG', 'SGGGGGJ', 'GGGGGGF'], sol: [loop(6, R), P, D] },
  { ch: 5, item: 'bucket', name: '모래 양동이', say: '오른쪽 끝 보석을 줍고 내려가요', map: ['SGGGGJ', 'GGGGGG', 'GGGGGG', 'TGGGGF'], sol: [loop(5, R), P, loop(3, D)] },
  { ch: 5, item: 'surfboard', name: '서핑보드', say: '아래 끝 보석을 줍고 옆으로 가요', map: ['SGGGGT', 'GGGGGG', 'GGGGGG', 'JGGGGF'], sol: [loop(3, D), P, loop(5, R)] },
  { ch: 5, item: 'beachball', name: '비치볼', say: '바다를 빙 돌아서 가요', map: ['TGGGGT', 'SGGGGG', 'WWWWWG', 'WWWWWG', 'FGGGGG'], sol: [loop(5, R), loop(3, D), loop(5, L)] },
  { ch: 5, item: 'boat', name: '배', say: '다리를 건너 배를 타러 가요!', map: ['TGGGGGG', 'SGGGGGG', 'WWWWWBW', 'GGGGGGF'], sol: [loop(5, R), loop(2, D), R] },
  // ---------- 레벨4 가을섬: 곡식을 창고에 (반복 안에 여러 블록) ----------
  { ch: 6, item: 'apple', name: '사과', say: '가면서 줍고, 가면서 줍고!', map: ['TGGGGGG', 'SJJJJFG', 'GGGGGGT'], sol: [loop(4, R, P), R] },
  { ch: 6, item: 'persimmon', name: '감', say: '계단처럼 내려가요', map: ['TGGGS', 'GGGGG', 'GGGGG', 'GFGGT'], sol: [loop(3, L, D)] },
  { ch: 6, item: 'chestnut', name: '밤', say: '두 칸 가고 줍기를 반복해요', map: ['TGGGGGGG', 'SGJGJGJF', 'GGGGGGGG'], sol: [loop(3, R, R, P), R] },
  { ch: 6, item: 'rice', name: '벼', say: '내려가며 줍고, 옆으로 가요', map: ['SGGGT', 'JGGGG', 'JGGGG', 'JGGFG'], sol: [loop(3, D, P), loop(3, R)] },
  { ch: 6, item: 'sweetpotato', name: '고구마', say: '계단을 오르며 주워요', map: ['TGGGG', 'GGGJF', 'GGJGG', 'GJGGG', 'SGGGT'], sol: [loop(3, U, R, P), R] },
  { ch: 7, item: 'pumpkin', name: '호박', say: '계단을 내려가며 주워요', map: ['SGGGGT', 'GJGGGG', 'GGJGGG', 'GGGJGG', 'TGGGJF'], sol: [loop(4, R, D, P), R] },
  { ch: 7, item: 'corn', name: '옥수수', say: '반복하기 2개로 주워요', map: ['SJJGT', 'GGJGG', 'GGJGG', 'TGFGG'], sol: [loop(2, R, P), loop(2, D, P), D] },
  { ch: 7, item: 'mushroom', name: '버섯', say: '밭 두 줄을 모두 추수해요', map: ['TGGGGT', 'SJJJJG', 'GJJJJG', 'FGGGGG'], sol: [loop(4, R, P), R, D, loop(4, L, P), L, D] },
  { ch: 7, item: 'songpyeon', name: '송편', say: '두 칸, 한 칸 내려가며 주워요', map: ['SGGGGGT', 'GGJGGGG', 'GGGGJGG', 'GGGGGGJ', 'TGGGGGF'], sol: [loop(3, R, R, D, P), D] },
  { ch: 7, item: 'boat', name: '배', say: '줍고 가기를 반복해서 배까지!', map: ['TGGGGGGT', 'SJGJGJGG', 'GGGGGGGF'], sol: [loop(3, R, P, R), R, D] },
  // ---------- 레벨5 겨울섬: 집 꾸미기 (모두 쓰기 + 고치기) ----------
  { ch: 8, item: 'xtree', name: '트리', say: '두 칸 가서 줍기를 반복해요', map: ['TGGGGGT', 'SGJGJGF', 'GGGGGGG'], sol: [loop(2, R, R, P), R, R] },
  { ch: 8, item: 'tstar', name: '트리 별', say: '다리를 건너 별까지!', map: ['SGGGGT', 'GGGGGG', 'WWBWWW', 'GGGGGG', 'TGGGGF'], sol: [loop(2, R), loop(4, D), loop(3, R)] },
  { ch: 8, item: 'wreath', name: '리스', say: '줍고, 내려가며 줍고!', map: ['TGGGGT', 'SJJJGG', 'GGGGJG', 'GGGGJG', 'TGGGFG'], sol: [loop(3, R, P), R, loop(2, D, P), D] },
  { ch: 8, item: 'stocking', name: '양말', say: '눈 계단을 오르며 주워요', map: ['TGGGJF', 'GGGJGG', 'GGJGGG', 'GJGGGG', 'SGGGGT'], sol: [loop(4, U, R, P), R] },
  { ch: 8, item: 'gift', name: '선물상자', say: '꼬불꼬불 다리를 건너요', map: ['SGGGGT', 'WWWWBW', 'GGGGGG', 'BWWWWW', 'GGGGGF'], sol: [loop(4, R), loop(2, D), loop(4, L), loop(2, D), loop(5, R)] },
  { ch: 9, item: 'candycane', name: '지팡이 사탕', say: '반복 횟수가 틀렸어요. 고쳐 봐요!', map: ['TGGGGT', 'SGGGGF', 'GGGGGG'], sol: [loop(5, R)], bug: [loop(4, R)] },
  { ch: 9, item: 'snowman', name: '눈사람', say: '방향이 틀린 블록을 찾아 고쳐요', map: ['SGGGT', 'GGGGG', 'GGGGG', 'TGGFG'], sol: [loop(3, R), loop(3, D)], bug: [loop(3, R), loop(3, U)] },
  { ch: 9, item: 'lights', name: '반짝이 전구', say: '빠진 블록을 찾아 넣어요', map: ['TGGGGGG', 'SJJJJFG', 'GGGGGGT'], sol: [loop(4, R, P), R], bug: [loop(4, R), R] },
  { ch: 9, item: 'bell', name: '종', say: '필요 없는 블록을 찾아 빼요', map: ['TGGGS', 'GGGGG', 'GGGGG', 'GFGGT'], sol: [loop(3, L, D)], bug: [loop(3, L, D), D] },
  { ch: 9, item: 'boat', name: '배', say: '순서가 바뀌었어요. 고쳐서 배까지!', map: ['TGGGGGGG', 'SGJGJGJF', 'GGGGGGGG'], sol: [loop(3, R, R, P), R], bug: [loop(3, R, P, R), R] },
];

export const countBlocks = prog => prog.reduce((n, b) => n + 1 + (b.type === 'loop' ? countBlocks(b.body) : 0), 0);
LEVELS.forEach((l, i) => {
  l.best = countBlocks(l.sol);
  l.lv = CHAPTERS[l.ch].lv;
  l.no = LEVELS.slice(0, i + 1).filter(k => CHAPTERS[k.ch].lv === l.lv).length; // 레벨 안에서 몇 번째 단계
});
export const starsFor = (lv, used) => used <= lv.best ? 3 : used <= lv.best + 2 ? 2 : 1;
