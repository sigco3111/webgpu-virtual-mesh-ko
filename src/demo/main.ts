// Modified in the Korean localization fork: demo copy, keyboard labels and data host configuration.
import {
  getStaticBasePath,
  setStaticBasePath,
  VirtualMeshRenderer,
  type CameraPose,
  type VgmCatalogEntry,
  type VisMode,
} from '../engine/index.ts';
import { buildAmberwoodScene } from '../world/amberwood-scene.ts';
import { buildArchipelagoScene } from '../world/archipelago-scene.ts';
import { buildSanctumOfTheSunCanyonScene } from '../world/canyon-scene.ts';
import { buildEmeraldCloisterScene } from '../world/cloister-scene.ts';
import { buildRimefrostFjordScene } from '../world/fjord-scene.ts';
import { worldCopy } from './ko.ts';

interface CameraPreset {
  name: string;
  pose?: CameraPose;
  canyonBookmarkId?: string;
}

const SHOWCASE_WORLD_IDS = new Set([
  'sanctum_canyon',
  'rimefrost_fjord',
  'emerald_cloister',
  'spire_archipelago',
  'amberwood_forest',
]);

const ASSET_PRESETS: Record<string, CameraPreset[]> = {
  sanctum_canyon: [
    { name: '햇빛 드는 성소', canyonBookmarkId: 'sanctum' },
    { name: '조각상 확대', canyonBookmarkId: 'statue_closeup' },
    { name: '협곡 입구', canyonBookmarkId: 'canyon_gate' },
    { name: '열주 회랑', canyonBookmarkId: 'sentinel_colonnade' },
    { name: '절벽 성소', canyonBookmarkId: 'cliff_sanctuary' },
    { name: '태양 계곡', canyonBookmarkId: 'valley_aerial' },
  ],
  rimefrost_fjord: [
    { name: '오로라 피오르', canyonBookmarkId: 'fjord_sanctum' },
    { name: '넵투누스 확대', canyonBookmarkId: 'neptune_macro' },
    { name: '티탄 해협', canyonBookmarkId: 'titan_channel' },
    { name: '폭풍 독수리', canyonBookmarkId: 'eagle_crag' },
    { name: '빙하 아치', canyonBookmarkId: 'sea_arch' },
    { name: '극지 전경', canyonBookmarkId: 'arctic_aerial' },
  ],
  emerald_cloister: [
    { name: '수면에 비친 회랑', canyonBookmarkId: 'cloister_pool' },
    { name: '타프롬 확대', canyonBookmarkId: 'ta_prohm_macro' },
    { name: '표범의 은신처', canyonBookmarkId: 'panther_lair' },
    { name: '나무뿌리 문', canyonBookmarkId: 'root_archway' },
    { name: '안쪽 성소', canyonBookmarkId: 'inner_sanctum' },
    { name: '숲 위 전경', canyonBookmarkId: 'canopy_aerial' },
  ],
  spire_archipelago: [
    { name: '아우렐리안 만', canyonBookmarkId: 'archipelago_harbor' },
    { name: '아테나 확대', canyonBookmarkId: 'athena_macro' },
    { name: '트리톤 해협', canyonBookmarkId: 'triton_strait' },
    { name: '스핑크스 부두', canyonBookmarkId: 'sphinx_pier' },
    { name: '메르쿠리우스 아치', canyonBookmarkId: 'mercury_arch' },
    { name: '에게해 전경', canyonBookmarkId: 'aegean_aerial' },
  ],
  amberwood_forest: [
    { name: '대성당 중앙 통로', canyonBookmarkId: 'amberwood_nave' },
    { name: '제단 장식 확대', canyonBookmarkId: 'retable_macro' },
    { name: '사냥개 숲터', canyonBookmarkId: 'greyhounds_glade' },
    { name: '수도원 입구', canyonBookmarkId: 'abbey_portal' },
    { name: '높은 성소', canyonBookmarkId: 'high_sanctuary' },
    { name: '고산 전경', canyonBookmarkId: 'alpine_aerial' },
  ],
  basalt_citadel: [
    {
      name: '전체 보기',
      pose: { distance: 11.8, azimuth: 0.72, elevation: 0.26, target: [0, 1.45, 0] },
    },
    {
      name: '첨탑 가까이',
      pose: { distance: 4.5, azimuth: 0.58, elevation: 0.22, target: [0.0, 3.85, 0.0] },
    },
    {
      name: '테라스 옆면',
      pose: { distance: 6.2, azimuth: 2.15, elevation: 0.16, target: [-0.6, 1.4, 0.4] },
    },
    {
      name: '미세 부조',
      pose: { distance: 2.5, azimuth: -0.78, elevation: 0.24, target: [-2.2, 1.05, 2.1] },
    },
  ],
  obsidian_reliquary: [
    {
      name: '전체 보기',
      pose: { distance: 10.6, azimuth: 0.65, elevation: 0.50, target: [0, 0.0, 0] },
    },
    {
      name: '세공 무늬 확대',
      pose: { distance: 2.6, azimuth: 0.65, elevation: 0.24, target: [2.45, 0.05, 2.2] },
    },
    {
      name: '아치의 가림 효과',
      pose: { distance: 7.4, azimuth: 1.45, elevation: 0.12, target: [0.0, 0.0, 0.0] },
    },
    {
      name: '땋은 장식',
      pose: { distance: 4.4, azimuth: -1.15, elevation: 0.58, target: [-2.1, 0.15, 1.6] },
    },
  ],
};

function fmtCount(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(Math.round(n));
}

function fmtBytes(b: number): string {
  if (b >= 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  if (b >= 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${Math.round(b)} B`;
}

// Accurate PSNR + MAE + Interior Crack calculation for live interactive Full-Fidelity Comparison
function computeQuickDiffMetrics(
  virt: Uint8Array,
  ref: Uint8Array,
  width: number,
  height: number
): { psnr: number; mae: number; interiorCrackPx: number } {
  let mseSum = 0;
  let absSum = 0;
  let interiorCrackPx = 0;
  const nPx = width * height;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const dr = virt[i] - ref[i];
      const dg = virt[i + 1] - ref[i + 1];
      const db = virt[i + 2] - ref[i + 2];
      mseSum += dr * dr + dg * dg + db * db;
      absSum += Math.abs(dr) + Math.abs(dg) + Math.abs(db);
      if (ref[i + 3] > 127 && virt[i + 3] <= 127 && x > 0 && x + 1 < width && y > 0 && y + 1 < height) {
        let allNbrInRef = true;
        for (let dy = -1; dy <= 1 && allNbrInRef; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (ref[((y + dy) * width + (x + dx)) * 4 + 3] <= 127) {
              allNbrInRef = false;
              break;
            }
          }
        }
        if (allNbrInRef) interiorCrackPx++;
      }
    }
  }
  const mse = mseSum / Math.max(1, nPx * 3);
  const psnr = mse <= 1e-9 ? 99.0 : 10 * Math.log10((255 * 255) / mse);
  const mae = absSum / Math.max(1, nPx * 3);
  return { psnr, mae, interiorCrackPx };
}

async function bootstrap() {
  const canvas = document.getElementById('gpu-canvas') as HTMLCanvasElement;
  const errorBanner = document.getElementById('error-banner') as HTMLDivElement;

  // Point only the demo at the original project's packed, CORS-enabled data.
  // A same-origin packed set remains available for offline and upstream-style builds.
  setStaticBasePath(import.meta.env.VITE_VGM_STATIC_BASE
    || new URL('./static-assets/', document.baseURI).href);
  const renderer = new VirtualMeshRenderer(canvas);

  // Layout marker for CSS: `desk` whenever the phone layout's media query does not match (styles.css scopes the
  // desktop collapse controls to it, because the phone sheets reuse the same panels).
  const phoneLayout = window.matchMedia('(max-width: 860px), ((max-height: 540px) and (pointer: coarse))');
  const syncLayoutClass = () => document.body.classList.toggle('desk', !phoneLayout.matches);
  syncLayoutClass();
  phoneLayout.addEventListener('change', syncLayoutClass);

  // Desktop collapse toggles: one per panel, each remembered across visits (benchmark runs always start expanded).
  type HudPanel = 'telemetry' | 'film' | 'lenses' | 'views';
  const HUD_PREFS_KEY = 'vgm-hud-collapsed';
  const hudCollapsed: Partial<Record<HudPanel, boolean>> = {};
  if (new URLSearchParams(window.location.search).get('bench') !== '1') {
    try {
      Object.assign(hudCollapsed, JSON.parse(window.localStorage.getItem(HUD_PREFS_KEY) ?? '{}'));
    } catch {
      // no storage, or not ours: start expanded
    }
  }
  const wireHudCollapse = (panel: HudPanel, btnId: string, hostId: string, what: string) => {
    const btn = document.getElementById(btnId) as HTMLButtonElement;
    const host = document.getElementById(hostId) as HTMLElement;
    const apply = (collapsed: boolean) => {
      host.classList.toggle('hud-collapsed', collapsed);
      btn.textContent = collapsed ? '+' : '−';
      btn.title = `${what} ${collapsed ? '펼치기' : '접기'}`;
      btn.setAttribute('aria-label', btn.title);
      btn.setAttribute('aria-expanded', String(!collapsed));
    };
    apply(hudCollapsed[panel] === true);
    btn.addEventListener('click', () => {
      const collapsed = !host.classList.contains('hud-collapsed');
      apply(collapsed);
      hudCollapsed[panel] = collapsed;
      try {
        window.localStorage.setItem(HUD_PREFS_KEY, JSON.stringify(hudCollapsed));
      } catch {
        // the choice still holds for this visit
      }
      btn.blur(); // keep Space (auto-orbit) and the fly keys away from the button
    });
  };
  wireHudCollapse('telemetry', 'btn-hud-collapse', 'hud-top-left', '성능 지표');
  wireHudCollapse('film', 'btn-film-collapse', 'film-card', '영상 링크');
  wireHudCollapse('lenses', 'btn-vis-collapse', 'hud-bottom-left', '엑스레이 모드');
  wireHudCollapse('views', 'btn-views-collapse', 'canyon-hud', '시점 목록');

  const showError = (msg: string) => {
    errorBanner.textContent = msg;
    // The demo cannot run here, so offer the film, which shows it running.
    const film = document.createElement('a');
    film.href = 'https://webgpu-virtual-mesh-explainer.neuralcolumn.com/';
    film.target = '_blank';
    film.rel = 'noopener';
    film.className = 'error-film-link';
    film.textContent = '대신 영문 해설 영상 보기 (23분)\u00a0↗';
    errorBanner.append(film);
    errorBanner.classList.remove('hidden');
  };

  try {
    await renderer.init();
  } catch (err) {
    showError(`WebGPU를 시작하지 못했습니다: ${err instanceof Error ? err.message : String(err)}`);
    return;
  }

  // Register demo showcase multi-asset scenes with the generic virtualized mesh engine
  renderer.registerSceneFactory('sanctum_canyon', buildSanctumOfTheSunCanyonScene);
  renderer.registerSceneFactory('rimefrost_fjord', buildRimefrostFjordScene);
  renderer.registerSceneFactory('emerald_cloister', buildEmeraldCloisterScene);
  renderer.registerSceneFactory('spire_archipelago', buildArchipelagoScene);
  renderer.registerSceneFactory('amberwood_forest', buildAmberwoodScene);

  const gpuBadge = document.getElementById('gpu-badge') as HTMLSpanElement;
  gpuBadge.textContent =
    renderer.adapterVendor !== 'unknown'
      ? `WebGPU · ${renderer.adapterVendor.toUpperCase()} ${renderer.adapterArch} · 정적 VGS1`
      : 'WebGPU · 정적 VGS1';

  const urlParams = new URLSearchParams(window.location.search);
  const benchMode = urlParams.get('bench') === '1';

  const resizeCanvas = () => {
    const dpr = benchMode ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Zero-server static asset catalog (`/static-assets/catalog.json`)
  let catalog: VgmCatalogEntry[] = [];
  try {
    const staticResp = await fetch(`${getStaticBasePath()}/catalog.json`);
    if (staticResp.ok) catalog = await staticResp.json();
  } catch {
    // handled below
  }
  if (catalog.length === 0) {
    showError('VGS1 데이터를 찾지 못했습니다. 연결을 확인하세요. 로컬 데이터는 npm run pack:static으로 만들 수 있습니다.');
    return;
  }

  // UI elements
  const selAsset = document.getElementById('sel-asset') as HTMLSelectElement;
  const assetSubtitle = document.getElementById('asset-subtitle') as HTMLParagraphElement;
  const presetsWrap = document.getElementById('camera-presets') as HTMLDivElement;
  const orbitBtnWrap = document.getElementById('orbit-btn-wrap') as HTMLDivElement;
  const visPills = document.getElementById('vis-pills') as HTMLDivElement;
  const btnVis0 = document.getElementById('btn-vis-0') as HTMLButtonElement;
  const lodLegend = document.getElementById('lod-legend') as HTMLDivElement;
  const hintLine = document.getElementById('hint-line') as HTMLDivElement;
  const rngThresh = document.getElementById('rng-thresh') as HTMLInputElement;
  const valThresh = document.getElementById('val-thresh') as HTMLSpanElement;
  const rngBudget = document.getElementById('rng-budget') as HTMLInputElement;
  const valBudget = document.getElementById('val-budget') as HTMLSpanElement;
  const chkFreeze = document.getElementById('chk-freeze') as HTMLInputElement;
  const chkFrustum = document.getElementById('chk-frustum') as HTMLInputElement;
  const chkBackface = document.getElementById('chk-backface') as HTMLInputElement;
  const chkHiz = document.getElementById('chk-hiz') as HTMLInputElement;
  const selThrottle = document.getElementById('sel-throttle') as HTMLSelectElement;
  const btnOrbit = document.getElementById('btn-orbit') as HTMLButtonElement;
  const btnFlush = document.getElementById('btn-flush') as HTMLButtonElement;
  const btnCompare = document.getElementById('btn-compare') as HTMLButtonElement;
  const btnCollapse = document.getElementById('btn-collapse') as HTMLButtonElement;
  const controlPanel = document.getElementById('control-panel') as HTMLElement;
  const panelHeader = controlPanel.querySelector('.panel-header') as HTMLDivElement;
  const panelBody = document.getElementById('panel-body') as HTMLDivElement;

  // Showcase World Cinema HUD & Freeze Banner elements
  const canyonHud = document.getElementById('canyon-hud') as HTMLDivElement;
  const canyonBadge = document.getElementById('canyon-badge') as HTMLSpanElement;
  const canyonBookmarks = document.getElementById('canyon-bookmarks') as HTMLDivElement;
  const btnCanyonTour = document.getElementById('btn-canyon-tour') as HTMLButtonElement;
  const btnCanyonFreeze = document.getElementById('btn-canyon-freeze') as HTMLButtonElement;
  const freezeBanner = document.getElementById('freeze-banner') as HTMLDivElement;
  const freezeCopy = document.getElementById('freeze-copy') as HTMLDivElement;
  const btnResumeDrive = document.getElementById('btn-resume-drive') as HTMLButtonElement;

  // Comparison overlay elements
  const compareOverlay = document.getElementById('compare-overlay') as HTMLDivElement;
  const compareRefCanvas = document.getElementById('compare-ref-canvas') as HTMLCanvasElement;
  const compareDivider = document.getElementById('compare-divider') as HTMLDivElement;
  const compareMetricsPill = document.getElementById('compare-metrics-pill') as HTMLDivElement;

  // Mobile compact HUD & single-sheet drawer controls (active <= 860px / coarse landscape)
  const mBtnStats = document.getElementById('m-btn-stats') as HTMLButtonElement;
  const mCompactStats = document.getElementById('m-compact-stats') as HTMLSpanElement;
  const hudCompactStats = document.getElementById('hud-compact-stats') as HTMLSpanElement;
  const btnHudClean = document.getElementById('btn-hud-clean') as HTMLButtonElement;
  const mBtnClean = document.getElementById('m-btn-clean') as HTMLButtonElement;
  const mBtnWorlds = document.getElementById('m-btn-worlds') as HTMLButtonElement;
  const mBtnRestore = document.getElementById('m-btn-restore') as HTMLButtonElement;
  const mBtnTour = document.getElementById('m-btn-tour') as HTMLButtonElement;
  const mBtnViews = document.getElementById('m-btn-views') as HTMLButtonElement;
  const mBtnXray = document.getElementById('m-btn-xray') as HTMLButtonElement;
  const mBtnCut = document.getElementById('m-btn-cut') as HTMLButtonElement;

  type MobileSheet = 'none' | 'stats' | 'views' | 'xray' | 'worlds';
  let activeMobileSheet: MobileSheet = 'none';
  let cleanHud = false;

  const isMobileLayout = () => phoneLayout.matches;

  const setMobileSheet = (sheet: MobileSheet) => {
    activeMobileSheet = sheet;
    document.body.classList.toggle('m-sheet-stats', sheet === 'stats');
    document.body.classList.toggle('m-sheet-views', sheet === 'views');
    document.body.classList.toggle('m-sheet-xray', sheet === 'xray');
    document.body.classList.toggle('m-sheet-worlds', sheet === 'worlds');
    mBtnStats.classList.toggle('active', sheet === 'stats');
    mBtnViews.classList.toggle('active', sheet === 'views');
    mBtnXray.classList.toggle('active', sheet === 'xray' || renderer.settings.visMode !== 0);
    mBtnWorlds.classList.toggle('active', sheet === 'worlds');
    if (sheet === 'worlds') {
      panelBody.classList.remove('hidden');
      btnCollapse.textContent = '×';
    } else if (isMobileLayout()) {
      btnCollapse.textContent = '+';
    }
  };

  // Every overlay hidden, on either layout: the phone's eye button, the desktop's eye button, or H
  const setCleanHud = (clean: boolean) => {
    cleanHud = clean;
    if (clean) setMobileSheet('none');
    document.body.classList.toggle('m-clean-hud', clean);
    mBtnRestore.classList.toggle('hidden', !clean);
  };

  const VIS_SHORT_LABELS = ['엑스레이', '모자이크', 'LOD', '외곽선', '레이더', '법선'];

  let compareActive = false;
  let splitRatio = 0.5;
  let autoOrbit = false;
  let currentAssetEntry: VgmCatalogEntry = catalog[0];
  let preFreezeVisMode: VisMode = 0;

  const setPanelCollapsed = (collapsed: boolean) => {
    panelBody.classList.toggle('hidden', collapsed);
    btnCollapse.textContent = collapsed ? '+' : '−';
  };

  const setVisMode = (mode: VisMode) => {
    renderer.settings.visMode = mode;
    for (const btn of visPills.querySelectorAll('button')) {
      btn.classList.toggle('active', Number(btn.dataset.vis) === mode);
    }
    lodLegend.classList.toggle('hidden', mode !== 2);
    mBtnXray.textContent = `${VIS_SHORT_LABELS[mode] ?? '엑스레이'} ▴`;
    mBtnXray.classList.toggle('active', activeMobileSheet === 'xray' || mode !== 0);
  };

  const populateCanyonBookmarks = () => {
    canyonBookmarks.innerHTML = '';
    const scene = renderer.sceneRenderer?.scene;
    if (!scene) return;
    const id = currentAssetEntry.id;
    const copy = worldCopy(id);
    canyonBadge.textContent = copy?.name ?? scene.badgeTitle;
    for (const [index, bm] of scene.bookmarks.entries()) {
      const b = document.createElement('button');
      b.dataset.bm = bm.id;
      const preset = ASSET_PRESETS[id]?.find((p) => p.canyonBookmarkId === bm.id);
      b.textContent = preset ? `${index + 1} · ${preset.name}` : bm.label;
      canyonBookmarks.appendChild(b);
    }
  };

  const syncCanyonBookmarkButtons = () => {
    const activeBm = renderer.sceneRenderer?.activeBookmarkId ?? '';
    const tourOn = Boolean(renderer.sceneRenderer?.tourActive);
    for (const btn of canyonBookmarks.querySelectorAll('button[data-bm]')) {
      btn.classList.toggle('active', !tourOn && (btn as HTMLButtonElement).dataset.bm === activeBm);
    }
    btnCanyonTour.classList.toggle('active', tourOn);
    btnCanyonTour.textContent = tourOn ? '❚❚ 투어 일시정지' : '▶ 안내 투어';
    if (renderer.isSceneMode) {
      mBtnTour.classList.toggle('active', tourOn);
      mBtnTour.textContent = tourOn ? '❚❚ 투어' : '▶ 투어';
    } else {
      mBtnTour.classList.toggle('active', autoOrbit);
      mBtnTour.textContent = autoOrbit ? '❚❚ 회전' : '⟳ 회전';
    }
  };

  const syncFreezeUi = (frozen: boolean) => {
    chkFreeze.checked = frozen;
    btnCanyonFreeze.classList.toggle('active', frozen);
    btnCanyonFreeze.textContent = frozen
      ? '▶ 세계 시점으로 돌아가기 (F)'
      : '⚡ 시점 고정 및 가시 범위 확인 (F)';
    mBtnCut.classList.toggle('active', frozen);
    mBtnCut.textContent = frozen ? '▶ 재개' : '⚡ 고정';
    const worldTitle = worldCopy(currentAssetEntry.id)?.name ?? '가상 세계';
    freezeCopy.innerHTML = `<strong>${worldTitle} · 시점 고정</strong> · 청록색 시야 범위 바깥은 <b>GPU에서 실시간으로 제외됩니다</b>. 드래그해 둘러보세요.`;
    btnResumeDrive.textContent = '시점 고정 해제 (F)';
    freezeBanner.classList.toggle('hidden', !(frozen && renderer.isSceneMode));
    syncCanyonBookmarkButtons();
  };

  const toggleFreezeAndFlyUp = (forceState?: boolean) => {
    const next = forceState !== undefined ? forceState : !renderer.settings.freezeLodCamera;
    if (renderer.isSceneMode) {
      if (next) {
        preFreezeVisMode = renderer.settings.visMode;
        renderer.triggerFreezeAndFlyUp(true);
        if (preFreezeVisMode === 0) {
          setVisMode(1);
        }
      } else {
        renderer.triggerFreezeAndFlyUp(false);
        setVisMode(preFreezeVisMode);
      }
    } else {
      renderer.setFreezeLodCamera(next);
    }
    syncFreezeUi(renderer.settings.freezeLodCamera);
  };

  const closeCompare = () => {
    compareActive = false;
    compareOverlay.classList.add('hidden');
    btnCompare.classList.remove('active');
    btnCompare.textContent = '원본 해상도와 비교';
    renderer.releaseGroundTruthReference();
  };

  for (const item of catalog) {
    const opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = `${worldCopy(item.id)?.name ?? item.title} (${fmtCount(item.sourceTriangleCount)}개 삼각형)`;
    selAsset.appendChild(opt);
  }

  const populatePresets = (assetId: string, entry: VgmCatalogEntry) => {
    presetsWrap.innerHTML = '';
    const presets = ASSET_PRESETS[assetId] ?? [{ name: '전체 보기', pose: entry.defaultCamera }];
    for (const p of presets) {
      const b = document.createElement('button');
      b.textContent = p.name;
      b.addEventListener('click', () => {
        if (compareActive) closeCompare();
        if (renderer.settings.freezeLodCamera) toggleFreezeAndFlyUp(false);
        autoOrbit = false;
        btnOrbit.classList.remove('active');
        if (p.canyonBookmarkId && renderer.sceneRenderer) {
          renderer.sceneRenderer.applyBookmark(p.canyonBookmarkId, renderer.camera, false);
          syncCanyonBookmarkButtons();
        } else if (p.pose) {
          renderer.camera.animateToPose(p.pose);
        }
        if (isMobileLayout()) setMobileSheet('none');
      });
      presetsWrap.appendChild(b);
    }
  };

  const selectAsset = async (assetId: string, explicitPose?: CameraPose) => {
    if (compareActive) closeCompare();
    const entry = catalog.find((c) => c.id === assetId) ?? catalog[0];
    currentAssetEntry = entry;
    selAsset.value = entry.id;
    assetSubtitle.textContent = worldCopy(entry.id)?.description ?? entry.subtitle;
    populatePresets(entry.id, entry);

    // Choose balanced pool budgets per showcase (56 MB for 100M+ tri multi-asset worlds, 24 MB studio)
    const isShowcaseWorld = SHOWCASE_WORLD_IDS.has(entry.id);
    if (!benchMode) {
      const targetMB = isShowcaseWorld ? 56 : 24;
      renderer.settings.memoryBudgetMB = targetMB;
      rngBudget.value = String(targetMB);
      valBudget.textContent = `${targetMB} MB`;
    }

    const defaultPose =
      explicitPose ??
      (isShowcaseWorld
        ? undefined
        : ASSET_PRESETS[entry.id]?.[0]?.pose ?? entry.defaultCamera);
    await renderer.loadAsset(entry.id, defaultPose);

    const isScene = renderer.isSceneMode;
    if (isScene) {
      populateCanyonBookmarks();
    }
    canyonHud.classList.toggle('hidden', !isScene);
    orbitBtnWrap.classList.toggle('hidden', isScene);
    btnCompare.classList.toggle('hidden', isScene);
    controlPanel.classList.toggle('full-height', !isScene);
    btnVis0.textContent = isScene
      ? `1 · ${worldCopy(entry.id)?.short ?? '가상 세계'}`
      : '1 · 스튜디오 PBR';
    hintLine.innerHTML = isScene
      ? '드래그: 회전 · <code>W A S D</code> + <code>Q E</code>: 비행 · <code>Shift</code> 3배 가속 · <code>F</code> 시점 고정 · <code>1–6</code> 엑스레이 · <code>H</code> 표시 전환 · <code>R</code> 첫 시점'
      : '드래그: 회전 · Shift+드래그 또는 오른쪽 드래그: 평행 이동 · 스크롤: 확대·축소 · <code>F</code> LOD 고정 · <code>Space</code> 자동 회전 · <code>H</code> 표시 전환 · <code>R</code> 첫 시점';

    // Keep hero showcases clean and full-bleed on load; open Inspector automatically on studio sculpts (desktop only)
    if (!benchMode) {
      setPanelCollapsed(isScene || isMobileLayout());
    }
    mBtnViews.classList.toggle('hidden', !isScene);
    if (isMobileLayout()) setMobileSheet('none');
    syncFreezeUi(false);
    syncCanyonBookmarkButtons();
  };

  const initialAsset = urlParams.get('asset') || catalog[0].id;
  try {
    await selectAsset(initialAsset);
  } catch (err) {
    console.error('Initial world load error:', err);
    showError('세계를 불러오지 못했습니다. 네트워크 연결을 확인하고 새로고침하세요.');
    return;
  }

  // Wire UI controls
  selAsset.addEventListener('change', () => {
    if (isMobileLayout()) setMobileSheet('none');
    void selectAsset(selAsset.value);
  });

  visPills.addEventListener('click', (ev) => {
    const target = (ev.target as HTMLElement).closest('button');
    if (!target) return;
    setVisMode(Number(target.dataset.vis) as VisMode);
    if (isMobileLayout()) setMobileSheet('none');
  });

  canyonBookmarks.addEventListener('click', (ev) => {
    const btn = (ev.target as HTMLElement).closest('button[data-bm]') as HTMLButtonElement | null;
    if (!btn || !renderer.sceneRenderer) return;
    if (renderer.settings.freezeLodCamera) toggleFreezeAndFlyUp(false);
    renderer.sceneRenderer.applyBookmark(btn.dataset.bm!, renderer.camera, false);
    syncCanyonBookmarkButtons();
    if (isMobileLayout()) setMobileSheet('none');
  });

  // Wire mobile compact top & bottom dock buttons
  mBtnStats.addEventListener('click', () => {
    setMobileSheet(activeMobileSheet === 'stats' ? 'none' : 'stats');
  });
  mBtnWorlds.addEventListener('click', () => {
    setMobileSheet(activeMobileSheet === 'worlds' ? 'none' : 'worlds');
  });
  mBtnClean.addEventListener('click', () => {
    setCleanHud(!cleanHud);
  });
  mBtnRestore.addEventListener('click', () => {
    setCleanHud(false);
  });
  btnHudClean.addEventListener('click', (ev) => {
    ev.stopPropagation(); // it sits in the inspector's header, which toggles the inspector on click
    setCleanHud(true);
  });
  mBtnTour.addEventListener('click', () => {
    if (renderer.isSceneMode && renderer.sceneRenderer) {
      if (renderer.settings.freezeLodCamera) toggleFreezeAndFlyUp(false);
      renderer.sceneRenderer.tourActive = !renderer.sceneRenderer.tourActive;
      if (!renderer.sceneRenderer.tourActive) renderer.camera.clearDirectLookAt();
      syncCanyonBookmarkButtons();
    } else {
      autoOrbit = !autoOrbit;
      btnOrbit.classList.toggle('active', autoOrbit);
      if (autoOrbit && compareActive) closeCompare();
      syncCanyonBookmarkButtons();
    }
  });
  mBtnViews.addEventListener('click', () => {
    setMobileSheet(activeMobileSheet === 'views' ? 'none' : 'views');
  });
  mBtnXray.addEventListener('click', () => {
    setMobileSheet(activeMobileSheet === 'xray' ? 'none' : 'xray');
  });
  mBtnCut.addEventListener('click', () => {
    if (isMobileLayout()) setMobileSheet('none');
    toggleFreezeAndFlyUp();
  });

  btnCanyonTour.addEventListener('click', () => {
    if (!renderer.sceneRenderer) return;
    if (renderer.settings.freezeLodCamera) toggleFreezeAndFlyUp(false);
    renderer.sceneRenderer.tourActive = !renderer.sceneRenderer.tourActive;
    if (!renderer.sceneRenderer.tourActive) {
      renderer.camera.clearDirectLookAt();
    }
    syncCanyonBookmarkButtons();
  });

  btnCanyonFreeze.addEventListener('click', () => {
    toggleFreezeAndFlyUp();
  });

  btnResumeDrive.addEventListener('click', () => {
    toggleFreezeAndFlyUp(false);
  });

  rngThresh.addEventListener('input', () => {
    const v = Number(rngThresh.value);
    renderer.settings.errorThresholdPx = v;
    valThresh.textContent = `${v.toFixed(2)} px`;
  });

  rngBudget.addEventListener('input', () => {
    valBudget.textContent = `${Number(rngBudget.value)} MB`;
  });
  rngBudget.addEventListener('change', () => {
    renderer.rebuildPool(Number(rngBudget.value));
  });

  chkFreeze.addEventListener('change', () => {
    toggleFreezeAndFlyUp(chkFreeze.checked);
  });
  chkFrustum.addEventListener('change', () => {
    renderer.settings.enableFrustumCulling = chkFrustum.checked;
  });
  chkBackface.addEventListener('change', () => {
    renderer.settings.enableBackfaceCulling = chkBackface.checked;
  });
  chkHiz.addEventListener('change', () => {
    renderer.settings.enableOcclusionCulling = chkHiz.checked;
    renderer.invalidateHiZ();
  });

  selThrottle.addEventListener('change', () => {
    if (selThrottle.value === '4g') {
      renderer.settings.netSim = { delayMs: 35, kbps: 25000 };
    } else if (selThrottle.value === '3g') {
      renderer.settings.netSim = { delayMs: 120, kbps: 3000 };
    } else {
      renderer.settings.netSim = { delayMs: 0, kbps: 0 };
    }
  });

  btnOrbit.addEventListener('click', () => {
    autoOrbit = !autoOrbit;
    btnOrbit.classList.toggle('active', autoOrbit);
    if (autoOrbit && compareActive) closeCompare();
  });

  btnFlush.addEventListener('click', () => {
    if (renderer.isSceneMode && renderer.sceneRenderer) {
      renderer.sceneRenderer.resetPoolsToRoot();
    } else {
      renderer.streaming?.resetCountersAndAbort();
      renderer.pool?.resetToRootOnly();
    }
  });

  panelHeader.addEventListener('click', () => {
    if (isMobileLayout()) {
      setMobileSheet('none');
    } else {
      setPanelCollapsed(!panelBody.classList.contains('hidden'));
    }
  });

  btnCompare.addEventListener('click', async () => {
    if (compareActive) {
      closeCompare();
      return;
    }
    autoOrbit = false;
    btnOrbit.classList.remove('active');
    btnCompare.textContent = '원본 해상도로 그리는 중…';
    btnCompare.disabled = true;
    try {
      const w = canvas.width;
      const h = canvas.height;
      const virt = await renderer.captureOffscreenFrame(w, h, false);
      const ref = await renderer.captureOffscreenFrame(w, h, true);
      const diff = computeQuickDiffMetrics(virt.rgba, ref.rgba, w, h);

      compareRefCanvas.width = w;
      compareRefCanvas.height = h;
      const ctx2d = compareRefCanvas.getContext('2d')!;
      const rgbaCopy = new Uint8ClampedArray(ref.rgba.byteLength);
      rgbaCopy.set(ref.rgba);
      const imgData = new ImageData(rgbaCopy, w, h);
      ctx2d.putImageData(imgData, 0, 0);

      splitRatio = 0.5;
      compareRefCanvas.style.clipPath = `inset(0 0 0 ${splitRatio * 100}%)`;
      compareDivider.style.left = `${splitRatio * 100}%`;
      compareMetricsPill.textContent =
        `PSNR ${diff.psnr.toFixed(2)} dB · MAE ${diff.mae.toFixed(2)}/255 · 내부 틈 ${diff.interiorCrackPx} px · ` +
        `가상화 ${fmtCount(virt.gpuStats.visibleTriangles)} / 원본 ${fmtCount(ref.gpuStats.visibleTriangles)}개 삼각형`;

      compareOverlay.classList.remove('hidden');
      compareActive = true;
      btnCompare.classList.add('active');
      btnCompare.textContent = '비교 모드 닫기';
    } catch (err) {
      console.error('Compare error:', err);
      btnCompare.textContent = '비교 실패 (다시 시도)';
    } finally {
      btnCompare.disabled = false;
    }
  });

  // Draggable split-screen divider
  let draggingDivider = false;
  compareDivider.addEventListener('pointerdown', (ev) => {
    draggingDivider = true;
    compareDivider.setPointerCapture(ev.pointerId);
    ev.stopPropagation();
  });
  window.addEventListener('pointermove', (ev) => {
    if (!draggingDivider) return;
    splitRatio = Math.max(0.05, Math.min(0.95, ev.clientX / window.innerWidth));
    compareRefCanvas.style.clipPath = `inset(0 0 0 ${splitRatio * 100}%)`;
    compareDivider.style.left = `${splitRatio * 100}%`;
  });
  window.addEventListener('pointerup', () => {
    draggingDivider = false;
  });

  // Mouse, Wheel & Multi-Touch Orbit / Pan / Pinch-to-Zoom interactions
  // (1-finger drag = orbit, 2-finger pinch = zoom + pan; tapping canvas auto-closes open mobile sheets!)
  let dragMode: 'none' | 'orbit' | 'pan' = 'none';
  let lastX = 0;
  let lastY = 0;
  const activePointers = new Map<number, { x: number; y: number }>();
  let lastPinchDist = 0;
  let lastPinchMidX = 0;
  let lastPinchMidY = 0;

  const stopAutoMotion = () => {
    if (compareActive) closeCompare();
    autoOrbit = false;
    btnOrbit.classList.remove('active');
    if (renderer.isSceneMode && renderer.sceneRenderer && renderer.sceneRenderer.tourActive) {
      renderer.sceneRenderer.tourActive = false;
      renderer.camera.clearDirectLookAt();
    }
    syncCanyonBookmarkButtons();
  };

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (ev) => {
    if (activeMobileSheet !== 'none') {
      setMobileSheet('none');
    }
    stopAutoMotion();
    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    canvas.setPointerCapture(ev.pointerId);

    if (activePointers.size === 1) {
      dragMode = ev.button === 2 || ev.shiftKey ? 'pan' : 'orbit';
      lastX = ev.clientX;
      lastY = ev.clientY;
    } else if (activePointers.size === 2) {
      dragMode = 'none';
      const [p1, p2] = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      lastPinchMidX = (p1.x + p2.x) * 0.5;
      lastPinchMidY = (p1.y + p2.y) * 0.5;
    }
  });
  canvas.addEventListener('pointermove', (ev) => {
    if (!activePointers.has(ev.pointerId)) return;
    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    if (activePointers.size === 2) {
      const [p1, p2] = Array.from(activePointers.values());
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const midX = (p1.x + p2.x) * 0.5;
      const midY = (p1.y + p2.y) * 0.5;
      if (lastPinchDist > 8 && dist > 8) {
        const ratio = Math.max(0.75, Math.min(1.33, lastPinchDist / dist));
        renderer.camera.zoomFactor(ratio);
      }
      renderer.camera.panDelta(midX - lastPinchMidX, midY - lastPinchMidY);
      lastPinchDist = dist;
      lastPinchMidX = midX;
      lastPinchMidY = midY;
      return;
    }

    if (dragMode === 'none') return;
    const dx = ev.clientX - lastX;
    const dy = ev.clientY - lastY;
    lastX = ev.clientX;
    lastY = ev.clientY;
    if (dragMode === 'orbit') {
      renderer.camera.orbitDelta(-dx * 0.0062, dy * 0.0052);
    } else {
      renderer.camera.panDelta(dx, dy);
    }
  });
  const releasePointer = (ev: PointerEvent) => {
    activePointers.delete(ev.pointerId);
    if (activePointers.size === 1) {
      const [rem] = Array.from(activePointers.values());
      lastX = rem.x;
      lastY = rem.y;
      dragMode = 'orbit';
    } else if (activePointers.size === 0) {
      dragMode = 'none';
    }
  };
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener(
    'wheel',
    (ev) => {
      ev.preventDefault();
      if (compareActive) closeCompare();
      if (renderer.isSceneMode && renderer.sceneRenderer && renderer.sceneRenderer.tourActive) {
        renderer.sceneRenderer.tourActive = false;
        renderer.camera.clearDirectLookAt();
        syncCanyonBookmarkButtons();
      }
      const factor = Math.exp(ev.deltaY * 0.0012);
      renderer.camera.zoomFactor(factor);
    },
    { passive: false }
  );

  // Keyboard controls: Fast WASD/QE free-fly + Shift turbo + X-Ray lenses 1-6 + F Freeze Cut!
  const updateFreeFlyInput = (code: string, down: boolean): boolean => {
    switch (code) {
      case 'KeyW':
      case 'ArrowUp':
        renderer.setFreeFlyInputs({ fwd: down });
        return true;
      case 'KeyS':
      case 'ArrowDown':
        renderer.setFreeFlyInputs({ back: down });
        return true;
      case 'KeyA':
      case 'ArrowLeft':
        renderer.setFreeFlyInputs({ left: down });
        return true;
      case 'KeyD':
      case 'ArrowRight':
        renderer.setFreeFlyInputs({ right: down });
        return true;
      case 'KeyE':
        renderer.setFreeFlyInputs({ up: down });
        return true;
      case 'KeyQ':
        renderer.setFreeFlyInputs({ down: down });
        return true;
      case 'ShiftLeft':
      case 'ShiftRight':
        renderer.setFreeFlyInputs({ fast: down });
        return true;
      default:
        return false;
    }
  };

  window.addEventListener('keydown', (ev) => {
    if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLSelectElement) return;

    if (renderer.isSceneMode && updateFreeFlyInput(ev.code, true)) {
      ev.preventDefault();
      if (renderer.sceneRenderer?.tourActive) {
        renderer.sceneRenderer.tourActive = false;
        renderer.camera.clearDirectLookAt();
        syncCanyonBookmarkButtons();
      }
      return;
    }

    if (ev.key >= '1' && ev.key <= '6') {
      setVisMode((Number(ev.key) - 1) as VisMode);
    } else if (ev.code === 'KeyF') {
      toggleFreezeAndFlyUp();
    } else if ((ev.code === 'KeyH') && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      setCleanHud(!cleanHud);
    } else if (ev.key === ' ') {
      ev.preventDefault();
      autoOrbit = !autoOrbit;
      btnOrbit.classList.toggle('active', autoOrbit);
    } else if (ev.code === 'KeyR') {
      if (renderer.isSceneMode && renderer.sceneRenderer) {
        const firstBm = renderer.sceneRenderer.scene.bookmarks[0]?.id;
        if (firstBm) {
          renderer.sceneRenderer.applyBookmark(firstBm, renderer.camera, false);
          syncCanyonBookmarkButtons();
        }
      } else {
        const pose = ASSET_PRESETS[currentAssetEntry.id]?.[0]?.pose ?? currentAssetEntry.defaultCamera;
        renderer.camera.animateToPose(pose);
      }
    }
  });

  window.addEventListener('keyup', (ev) => {
    if (renderer.isSceneMode) {
      updateFreeFlyInput(ev.code, false);
    }
  });

  window.addEventListener('blur', () => {
    renderer.setFreeFlyInputs({
      fwd: false,
      back: false,
      left: false,
      right: false,
      up: false,
      down: false,
      fast: false,
    });
  });

  // Live HUD update loop (throttled DOM updates to ~15 Hz so DOM never impacts frame time!)
  const elTris = document.getElementById('m-tris') as HTMLDivElement;
  const elTrisSub = document.getElementById('m-tris-sub') as HTMLDivElement;
  const barTris = document.getElementById('bar-tris') as HTMLDivElement;
  const elVram = document.getElementById('m-vram') as HTMLDivElement;
  const elVramSub = document.getElementById('m-vram-sub') as HTMLDivElement;
  const barVram = document.getElementById('bar-vram') as HTMLDivElement;
  const elGpu = document.getElementById('m-gpu') as HTMLDivElement;
  const elGpuSub = document.getElementById('m-gpu-sub') as HTMLDivElement;
  const elStream = document.getElementById('m-stream') as HTMLDivElement;
  const elStreamSub = document.getElementById('m-stream-sub') as HTMLDivElement;

  let lastHudUpdate = 0;
  let lastRafTime = performance.now();

  const tick = (now: number) => {
    const dt = (now - lastRafTime) * 0.001;
    lastRafTime = now;

    if (autoOrbit && !benchMode) {
      renderer.camera.orbitDelta(dt * 0.28, 0);
    }

    if (!benchMode) {
      renderer.renderFrame(false);
    }

    if (now - lastHudUpdate > 75) {
      lastHudUpdate = now;
      const t = renderer.getTelemetry();
      if (t) {
        const triPct = (t.gpuStats.visibleTriangles / Math.max(1, t.sourceTriangles)) * 100;
        const skippedPct = Math.max(0, 100 - triPct);
        elTris.textContent = `${fmtCount(t.gpuStats.visibleTriangles)} / ${fmtCount(t.sourceTriangles)}`;
        elTrisSub.textContent = renderer.isSceneMode
          ? `${skippedPct.toFixed(2)}% 실시간 제외 · 메시릿 ${fmtCount(t.gpuStats.visibleClusters)}개`
          : `${triPct.toFixed(1)}% · ${fmtCount(t.gpuStats.visibleClusters)}개 클러스터 · Hi-Z 제외 ${fmtCount(t.gpuStats.occludedCulled)}개`;
        barTris.style.width = `${Math.min(100, triPct * (renderer.isSceneMode ? 40 : 3))}%`;

        const poolPct = (t.pool.residentPages / Math.max(1, t.pool.maxSlots)) * 100;
        const fullUncompMB = (t.sourceTriangles * 36) / (1024 * 1024);
        elVram.textContent = `${fmtBytes(t.pool.residentGeometryBytes)} / ${fmtBytes(t.pool.poolAllocatedBytes)}`;
        elVramSub.textContent = renderer.isSceneMode
          ? `비압축 약 ${(fullUncompMB / 1024).toFixed(1)} GB · 제거 ${t.pool.totalEvictions}회`
          : `${t.pool.residentPages}/${t.pool.totalPages} 페이지 · 제거 ${t.pool.totalEvictions}회`;
        barVram.style.width = `${Math.min(100, poolPct)}%`;

        const gpuStr = t.gpuTiming.supported
          ? `${t.gpuTiming.totalGpuMs.toFixed(2)} ms GPU`
          : `${t.frameTimeMs.toFixed(1)} ms`;
        elGpu.textContent = `${gpuStr} · ${Math.round(t.fps)} FPS`;
        elGpuSub.textContent = t.gpuTiming.supported
          ? renderer.isSceneMode
            ? `컬링 ${t.gpuTiming.cullMs.toFixed(2)} ms · GTAO ${t.gpuTiming.hizMs.toFixed(2)} ms · 그리기 ${t.gpuTiming.renderMs.toFixed(2)} ms`
            : `컬링 ${t.gpuTiming.cullMs.toFixed(2)} ms · 그리기 ${t.gpuTiming.renderMs.toFixed(2)} ms · CPU ${t.cpuEncodeMs.toFixed(2)}ms`
          : `CPU 인코딩 ${t.cpuEncodeMs.toFixed(2)} ms · 오류 ${t.validationErrorCount}건`;

        const status = t.streaming.isConverged
          ? '전송 완료'
          : `전송 중 ${t.streaming.inFlightPages}개`;
        const wireRatio =
          t.streaming.totalWireBytes > 0
            ? Math.max(1.0, t.streaming.totalNetworkBytes / t.streaming.totalWireBytes)
            : 1.0;
        elStream.textContent = `${fmtBytes(t.streaming.totalWireBytes)} · ${status}`;
        elStreamSub.textContent = renderer.isSceneMode
          ? `전체 ${fmtBytes(currentAssetEntry.fileSizeBytes)} · 전송량 ${wireRatio.toFixed(1)}배 · 드롭 ${t.streaming.droppedPages}개 · 오류 ${t.validationErrorCount}건`
          : `전체 ${fmtBytes(currentAssetEntry.fileSizeBytes)} · CPU→GPU ${fmtBytes(t.steadyStateBytesPerFrame)}/프레임 · 오류 ${t.validationErrorCount}건`;
        mCompactStats.textContent = `${fmtCount(t.gpuStats.visibleTriangles)}/${fmtCount(t.sourceTriangles)} · ${Math.round(t.fps)} FPS`;
        hudCompactStats.textContent = mCompactStats.textContent;
      }
    }

    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // Expose deterministic automation API for Playwright benchmark & visual QA harness
  (window as unknown as Record<string, unknown>).__vgmBench = {
    renderer,
    catalog,
    presets: ASSET_PRESETS,
    async loadAsset(assetId: string, pose?: CameraPose) {
      await selectAsset(assetId, pose);
      if (pose) renderer.camera.setPoseImmediate(pose);
    },
    setCamera(pose: CameraPose) {
      renderer.camera.setPoseImmediate(pose);
      renderer.invalidateHiZ();
    },
    setCanyonBookmark(bookmarkId: string) {
      if (renderer.sceneRenderer) {
        if (renderer.settings.freezeLodCamera) toggleFreezeAndFlyUp(false);
        renderer.sceneRenderer.applyBookmark(bookmarkId, renderer.camera, true);
        syncCanyonBookmarkButtons();
      }
    },
    setSceneBookmark(bookmarkId: string) {
      if (renderer.sceneRenderer) {
        if (renderer.settings.freezeLodCamera) toggleFreezeAndFlyUp(false);
        renderer.sceneRenderer.applyBookmark(bookmarkId, renderer.camera, true);
        syncCanyonBookmarkButtons();
      }
    },
    setCanyonLookAt(eye: [number, number, number], target: [number, number, number], fovYDeg = 48) {
      if (renderer.sceneRenderer) {
        renderer.sceneRenderer.setDirectCamera(renderer.camera, eye, target, fovYDeg);
        syncCanyonBookmarkButtons();
      }
    },
    setSceneLookAt(eye: [number, number, number], target: [number, number, number], fovYDeg = 48) {
      if (renderer.sceneRenderer) {
        renderer.sceneRenderer.setDirectCamera(renderer.camera, eye, target, fovYDeg);
        syncCanyonBookmarkButtons();
      }
    },
    triggerFreezeAndFlyUp(enable: boolean) {
      toggleFreezeAndFlyUp(enable);
    },
    setVisMode(mode: VisMode) {
      setVisMode(mode);
    },
    setSettings(partial: Partial<typeof renderer.settings>) {
      if (partial.memoryBudgetMB !== undefined && partial.memoryBudgetMB !== renderer.settings.memoryBudgetMB) {
        renderer.rebuildPool(partial.memoryBudgetMB);
      }
      Object.assign(renderer.settings, partial);
    },
    resetPoolToRoot() {
      renderer.streaming?.resetCountersAndAbort();
      renderer.pool?.resetToRootOnly();
      renderer.feedback?.clearLatest();
      renderer.invalidateHiZ();
    },
    stepFrame() {
      renderer.renderFrame(true);
    },
    async streamUntilConverged(maxFrames = 260, maxWaitMs = 15000) {
      const start = performance.now();
      const startFrameIdx = renderer.getTelemetry()?.frameIndex ?? 0;
      let frames = 0;
      let steadyZeroReqStreak = 0;
      while (frames < maxFrames && performance.now() - start < maxWaitMs) {
        renderer.renderFrame(true);
        frames++;
        await new Promise((r) => setTimeout(r, 8));
        if (renderer.isSceneMode && renderer.sceneRenderer) {
          if (frames > 14 && renderer.sceneRenderer.isAllConverged()) {
            steadyZeroReqStreak++;
            if (steadyZeroReqStreak >= 4) break;
          } else {
            steadyZeroReqStreak = 0;
          }
          continue;
        }
        const fb = renderer.feedback?.getLatest();
        const t = renderer.getTelemetry();
        const idealConverged =
          fb &&
          fb.frameIndex > startFrameIdx + 2 &&
          t &&
          t.streaming.isConverged &&
          fb.stats.fallbackClusters === 0 &&
          fb.stats.requestedPages === 0;
        const budgetConverged =
          fb &&
          fb.frameIndex > startFrameIdx + 6 &&
          t &&
          t.streaming.isConverged &&
          t.pool.residentPages >= t.pool.maxSlots - 2;
        if (idealConverged || budgetConverged) {
          steadyZeroReqStreak++;
          if (steadyZeroReqStreak >= 4) break;
        } else {
          steadyZeroReqStreak = 0;
        }
      }
      return {
        elapsedMs: performance.now() - start,
        frames,
        converged: steadyZeroReqStreak >= 4,
        telemetry: renderer.getTelemetry(),
      };
    },
    async measureSteadyState(numFrames = 45) {
      const frameTimes: number[] = [];
      const cpuTimes: number[] = [];
      const uploadBytes: number[] = [];
      for (let i = 0; i < numFrames; i++) {
        const t0 = performance.now();
        renderer.renderFrame(true);
        const tCpu = performance.now() - t0;
        cpuTimes.push(tCpu);
        const tel = renderer.getTelemetry();
        if (tel) uploadBytes.push(tel.cpuToGpuBytesThisFrame);
        await renderer.device.queue.onSubmittedWorkDone();
        frameTimes.push(performance.now() - t0);
      }
      return {
        frameTimes,
        cpuTimes,
        uploadBytes,
        telemetry: renderer.getTelemetry(),
      };
    },
    async captureFrame(width: number, height: number, referenceMode: boolean) {
      const res = await renderer.captureOffscreenFrame(width, height, referenceMode);
      let bin = '';
      const chunk = 0x8000;
      for (let i = 0; i < res.rgba.length; i += chunk) {
        bin += String.fromCharCode(...res.rgba.subarray(i, i + chunk));
      }
      return {
        width,
        height,
        rgbaBase64: btoa(bin),
        gpuStats: res.gpuStats,
        cullMs: res.cullMs,
        hizMs: res.hizMs,
        renderMs: res.renderMs,
      };
    },
    releaseReference() {
      renderer.releaseGroundTruthReference();
    },
    getTelemetry() {
      return renderer.getTelemetry();
    },
    getValidationErrors() {
      return [...renderer.validationErrors];
    },
  };
}

void bootstrap();
