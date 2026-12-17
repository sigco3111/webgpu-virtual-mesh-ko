// Korean display copy only. Catalog IDs, world definitions and camera coordinates stay upstream.
const worlds: Record<string, { name: string; short: string; description: string }> = {
  sanctum_canyon: {
    name: '태양 협곡의 성소', short: '태양 협곡',
    description: 'CC0 붉은 바위 협곡 사진측량과 박물관 레이저 스캔 · 2K UV PBR · GTAO · 가상화 그림자 · 입체 햇살',
  },
  rimefrost_fjord: {
    name: '서리 피오르의 성소', short: '서리 피오르',
    description: 'CC0 검은 현무암 해안 절벽과 넵투누스·오케아노스·폭풍 독수리 스캔 · 실시간 오로라 · 빙하 수면',
  },
  emerald_cloister: {
    name: '에메랄드 숲의 회랑', short: '비취빛 회랑',
    description: 'CC0 이끼 낀 바위와 거목, 크메르 앙코르 레이저 스캔 · 비취빛 연못 · 숲 사이로 내려오는 빛',
  },
  spire_archipelago: {
    name: '아우렐리안 첨탑 군도', short: '에게해의 만',
    description: 'CC0 석회암 해안과 나무 부두, 아테나·트리톤·스핑크스·메르쿠리우스 스캔 · 산호빛 석양과 청록색 바다',
  },
  amberwood_forest: {
    name: '앰버우드 고산 대성당', short: '고산 숲',
    description: 'CC0 전나무와 화강암 절벽, 수도원 입구 및 박물관 레이저 스캔 · 낙엽이 깔린 숲과 고산 하늘',
  },
  basalt_citadel: {
    name: '현무암 성채와 칼데라', short: '현무암 성채',
    description: '삼각형 315만 개로 계단식 테라스와 미세한 지층을 조각한 화산암 모델 · 원본 해상도 비교용',
  },
  obsidian_reliquary: {
    name: '흑요석 성유물함', short: '흑요석 모델',
    description: '삼각형 236만 개로 마름모꼴 세공을 새긴 고리형 의식 도구 · 원본 해상도 비교용',
  },
};

export function worldCopy(id: string): (typeof worlds)[string] | undefined {
  return Object.hasOwn(worlds, id) ? worlds[id] : undefined;
}
