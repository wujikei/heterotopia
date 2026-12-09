import { motherVoiceEventId, spokenVoiceFor } from './motherVoice';
import { unlockEverything } from './unlock';
import { setVoiceLanguage, setVoicePack, voicePack, voicePackOf } from './voicePack';
import { activateLanguage, getLanguage, loadLanguage, localizeChoice, localizePage, t, tr, useLocale } from './i18n';
import { AudioButton } from './components/AudioButton';
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronRight, CircleHelp, Feather, Pause, Play, SkipForward, X } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { sound } from './audio';
import { setArtQuality } from './assets';
import { Atmosphere, BoatMark, BoneMark, SceneArt } from './components/Atmosphere';
import { Modal } from './components/Modal';
import { ActorLayer } from './components/ActorLayer';
import { UpdateNotice } from './components/UpdateNotice';
import { EndingQuote } from './components/EndingQuote';
import { InkBacklog, InkBell, InkBookmark, InkBrush, InkClosedEye, InkDrop, InkFigure, InkFlow, InkFrame, InkLamp, InkMenu, InkMore, InkMountain, InkPath, InkReturn, InkScroll, InkWind } from './components/InkIcons';
import { asset, BACKGROUNDS, endingsForCampaign } from './data/world';
import { campaignOf, modernFinal, MODERN_PHOTO_ART, MODERN_SHUTTER_BEAT, restoreModernState } from './modern';
import { actorForBeat, portraitCandidatesForActor } from './actors';
import { overseasArt } from './overseasArt';
import type { OverseasOpeningIdentity } from './overseasIdentity';
import { relicForBeat } from './data/relics';
import type { RelicId } from './data/relics';
import { locationForBeat } from './scenePresentation';
import { presentChapterTitle, presentSceneTitle } from './editorial';
import { cgForBeat } from './data/cgs';
import { MODERN_BLACKOUTS } from './data/modernStaging';
import { prefetchOrdered, preloadImage } from './preload';
import { afterFirstScreen } from './idle';
import { warmReadingFonts } from './fonts';
import { isSceneReady, isStoryReady, loadSceneStory, loadStory } from './story';
import { advance, campaignScenes, canReturn, choose, compileScene, completeEnding, continueEnding, currentBeat, hasKunlun, hasRoyal, newGame, newProfile, recordProgress, restoreEditorialBookmark, revisitScene, SCENES, sceneById } from './engine';
import { DEFAULT_SETTINGS, exportSave, loadAutosave, loadCampaign, loadProfile, loadSettings, loadSlots, persist as store, validState } from './storage';
import { scoreFrame } from './score';
import { replayHistory } from './reading';
import { autoDelayFor } from './autoReading';
import type { Campaign, GameState, Profile, SaveSlot, Settings } from './types';
import './styles/reading-audio.css';
import './styles/modern.css';

const Backlog = lazy(() => import('./components/Backlog').then(module => ({ default: module.Backlog })));
const MusicRoom = lazy(() => import('./components/MusicRoom').then(module => ({ default: module.MusicRoom })));
const AboutView = lazy(() => import('./components/Library').then(module => ({ default: module.AboutView })));
const ChaptersView = lazy(() => import('./components/Library').then(module => ({ default: module.ChaptersView })));
const CharactersView = lazy(() => import('./components/Library').then(module => ({ default: module.CharactersView })));
const GalleryView = lazy(() => import('./components/Library').then(module => ({ default: module.GalleryView })));
const JournalView = lazy(() => import('./components/Library').then(module => ({ default: module.JournalView })));
const SaveView = lazy(() => import('./components/Library').then(module => ({ default: module.SaveView })));
const SettingsView = lazy(() => import('./components/Library').then(module => ({ default: module.SettingsView })));
const OverseasOpening = lazy(() => import('./components/OverseasOpening'));

type ModalName = 'chapters' | 'characters' | 'gallery' | 'journal' | 'settings' | 'saves' | 'history' | 'menu' | 'about' | 'music' | 'overseas-opening';
type Intro = { chapter: string; title: string; subtitle: string };
function openingIntro(state: GameState, profile: Profile): Intro {
  const scene = sceneById(state.sceneId);
  const chapterTitle = presentChapterTitle(scene);
  const [chapter, ...title] = chapterTitle.split(' ');
  const opening = currentBeat(state, profile);
  return { chapter: title.length ? chapter : '终章', title: title.join(' ') || chapterTitle,
    subtitle: locationForBeat(scene, opening) };
}

const LIBRARY: { name: ModalName; text: string; note: string; icon: typeof InkPath }[] = [
  { name: 'chapters', text: '行迹', note: '走过的水路', icon: InkPath },
  { name: 'characters', text: '人物志', note: '记住的名字', icon: InkFigure },
  { name: 'gallery', text: '浮生绘卷', note: '沿途的山河', icon: InkMountain },
  { name: 'journal', text: '旅人手记', note: '河水记得的', icon: InkBrush },
];
const CHOICE_NUMERALS: Record<Settings['language'], string[]> = {
  zh: ['壹', '贰', '叁', '肆', '伍', '陆'],
  en: ['1', '2', '3', '4', '5', '6'],
  ja: ['壱', '弐', '参', '四', '五', '六'],
  de: ['1', '2', '3', '4', '5', '6'],
};
const ENDING_NUMERALS: Record<string, string> = { I: '一', II: '二', III: '三', IV: '四', V: '五', VI: '六' };

function useTypewriter(id: string | undefined, text: string, speed: number, paused: boolean) {
  const key = `${id ?? ''}\u0000${text}`;
  const [progress, setProgress] = useState({ key: '', count: 0 });
  const completed = useRef(false);
  const count = paused ? 0 : speed === 0 ? text.length : progress.key === key ? progress.count : 0;
  useEffect(() => {
    completed.current = speed === 0;
    setProgress({ key, count: !paused && speed === 0 ? text.length : 0 });
    if (paused || !text || speed === 0) return;
    let frame = 0;
    const start = performance.now();
    const tick = () => {
      if (completed.current) return;
      const next = Math.min(text.length, Math.floor((performance.now() - start) * speed / 1000));
      setProgress(previous => previous.key === key && previous.count === next ? previous : { key, count: next });
      if (next < text.length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [key, text, speed, paused]);
  const reveal = () => { completed.current = true; setProgress({ key, count: text.length }); };
  return { count, done: !paused && count >= text.length, reveal };
}

function IconButton({ label, children, onClick, className = '', active = false, audioControl = false }: { label: string; children: ReactNode; onClick: () => void; className?: string; active?: boolean; audioControl?: boolean }) {
  useLocale();
  const Button = audioControl ? AudioButton : 'button';
  return <Button className={`icon-button ${className} ${active ? 'active' : ''}`} onClick={onClick} aria-label={tr(label)} title={tr(label)}>{tr(children)}</Button>;
}

export default function App() {
  const [campaign, setCampaign] = useState(loadCampaign);
  const selectCampaign = (next: Campaign) => {
    store('campaign', next);
    if (campaign === 'original') {
      const url = new URL(location.href);
      url.searchParams.delete('edition');
      if (url.protocol === 'file:') { location.replace(url.href); return; }
      history.replaceState(history.state, '', url.href);
    }
    setCampaign(next);
  };
  return <CampaignApp key={campaign} campaign={campaign} onCampaign={selectCampaign} />;
}

function CampaignApp({ campaign, onCampaign }: { campaign: Campaign; onCampaign: (campaign: Campaign) => void }) {
  const persist = useCallback((key: string, value: unknown) => store(key, value, campaign), [campaign]);
  const ENDINGS = endingsForCampaign(campaign);
  const openingSceneId = campaignScenes(campaign)[0].id;
  const language = useLocale();
  const [profile, setProfile] = useState<Profile>(() => loadProfile(campaign));
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const audioState = useSyncExternalStore(sound.subscribe, sound.getSnapshot);
  const [game, setGame] = useState<GameState | null>(() => loadAutosave(campaign));
  const [slots, setSlots] = useState<(SaveSlot | null)[]>(() => loadSlots(campaign));
  const [screen, setScreen] = useState<'home' | 'play'>('home');
  const [storyReady, setStoryReady] = useState(isStoryReady(campaign));
  const [loadingReading, setLoadingReading] = useState(false);
  const [readingError, setReadingError] = useState(false);
  const readingLoad = useRef(false);
  const [modalPath, setModalPath] = useState<ModalName[]>([]);
  const modal = modalPath.at(-1) ?? null;
  const modalParent = modalPath.at(-2);
  const [saveMode, setSaveMode] = useState<'save' | 'load'>('save');
  const [journalRelic, setJournalRelic] = useState<RelicId | undefined>();
  const [auto, setAuto] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [holdingSkip, setHoldingSkip] = useState(false);
  const isSkipping = skipping || holdingSkip;
  const skipPool = useRef(new Set<string>());
  const [hidden, setHidden] = useState(false);
  const [photoVisible, setPhotoVisible] = useState(false);
  const [intro, setIntro] = useState<Intro | null>(null);
  const [toast, setToast] = useState('');
  const [toastKey, setToastKey] = useState(0);
  const toastParameters = useRef<unknown[]>([]);
  const [fullscreen, setFullscreen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [confirmHome, setConfirmHome] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [stamped, setStamped] = useState<string | null>(null);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [showReadingHint, setShowReadingHint] = useState(() => {
    try { return localStorage.getItem('heterotopia.v1.readingHint') !== 'true'; } catch { return true; }
  });
  const previousScene = useRef('');
  const audioJump = useRef(false);
  const readingRef = useRef<HTMLDivElement>(null);
  const dialogueScroll = useRef<HTMLDivElement>(null);
  const [scrollingText, setScrollingText] = useState(false);
  const modalOpener = useRef<HTMLElement | null>(null);
  const nextAllowedAt = useRef(0);
  const entryPointerGuardAt = useRef(0);
  const entryPointerPos = useRef<{ x: number; y: number } | null>(null);
  const choiceTimer = useRef(0);
  const stampTimer = useRef(0);
  const choiceRequest = useRef(0);
  const toastTimer = useRef<number>(0);
  const currentProfile = useRef(profile); currentProfile.current = profile;
  const currentGame = useRef(game); currentGame.current = game;
  const currentSettings = useRef(settings); currentSettings.current = settings;
  const [languagePending, setLanguagePending] = useState<Settings['language'] | null>(null);
  const [languageError, setLanguageError] = useState(false);
  const languageRequest = useRef(0);

  const switchLanguage = useCallback(async (next: Settings['language']) => {
    const request = ++languageRequest.current;
    setLanguagePending(next); setLanguageError(false);
    try {
      await loadLanguage(next);
      if (request !== languageRequest.current) return;
      activateLanguage(next);
      const updated = { ...currentSettings.current, language: next };
      currentSettings.current = updated;
      persist('settings', updated); setSettings(updated);
    } catch {
      if (request === languageRequest.current) {
        setLanguageError(true);
        const fallback = { ...currentSettings.current, language: getLanguage() };
        currentSettings.current = fallback;
        persist('settings', fallback); setSettings(fallback);
      }
    } finally {
      if (request === languageRequest.current) setLanguagePending(null);
    }
  }, []);
  useEffect(() => {
    if (currentSettings.current.language !== getLanguage()) void switchLanguage(currentSettings.current.language);
    return () => { ++languageRequest.current; };
  }, [switchLanguage]);

  const notify = useCallback((message: string, ...parameters: unknown[]) => {
    toastParameters.current = parameters;
    clearTimeout(toastTimer.current); setToast(message); setToastKey(v => v + 1);
    toastTimer.current = window.setTimeout(() => setToast(''), 2400);
  }, []);
  // Local edition shortcut: Ctrl/⌘+Shift+U fills the notebook — every chapter,
  // every face, every print and every ending, in all three campaigns at once.
  useEffect(() => {
    const unlockOnShortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || !event.shiftKey || event.key.toLowerCase() !== 'u') return;
      event.preventDefault();
      void unlockEverything().then(written => {
        setProfile(loadProfile(campaign));
        notify(written ? '已全部解锁' : '解锁未能写入存储');
      });
    };
    window.addEventListener('keydown', unlockOnShortcut);
    return () => window.removeEventListener('keydown', unlockOnShortcut);
  }, [campaign, notify]);
  const stopSkipping = useCallback(() => { setSkipping(false); setHoldingSkip(false); }, []);  const clearChoiceTimers = useCallback(() => {
    ++choiceRequest.current;
    clearTimeout(choiceTimer.current); choiceTimer.current = 0;
    clearTimeout(stampTimer.current); stampTimer.current = 0;
  }, []);
  const closeModal = useCallback(() => {
    if (document.querySelector('[role="dialog"]')) sound.click('close');
    setModalPath([]);
  }, []);
  const backModal = useCallback(() => { sound.click('close'); setModalPath(path => path.slice(0, -1)); }, []);
  const changeSettings = useCallback((next: Settings) => {
    if (next.language !== currentSettings.current.language || next.language !== getLanguage()) {
      void switchLanguage(next.language);
      next = { ...next, language: currentSettings.current.language };
    }
    const wasMuted = currentSettings.current.muted;
    currentSettings.current = next;
    // Commit the gesture before a reload can interrupt React's passive effects.
    persist('settings', next);
    sound.update(next); setSettings(next);
    // Resume synchronously inside this setting gesture, then acknowledge it.
    if (wasMuted && !next.muted) void sound.unlock(next).then(() => sound.click('toggle'));
  }, [switchLanguage]);

  const scene = game ? sceneById(game.sceneId) : SCENES[0];
  const beats = useMemo(() => screen === 'play' && game ? compileScene(game.sceneId, profile, game) : [], [screen, game, profile]);
  const beat = beats.find(item => item.id === game?.beatId) ?? beats[0] ?? null;
  setVoiceLanguage(settings.language);
  setVoicePack(voicePackOf(game?.choices));
  const motherVoice = spokenVoiceFor(beat);
  const motherEvent = motherVoice && beat ? motherVoiceEventId(beat.id) : undefined;
  const motherSpeaking = !!motherEvent && audioState.dialogue === motherEvent;
  const voicePending = !!motherEvent && audioState.dialoguePending === motherEvent;
  const voiceBusy = motherSpeaking || voicePending;
  const text = beat?.kind === 'text' ? localizePage(beat.id, beat.text) : '';
  const typing = useTypewriter(screen === 'play' ? `${beat?.id}:${language}` : undefined, screen === 'play' ? text : '', isSkipping ? 0 : settings.textSpeed, !!intro);
  const background = screen === 'home' ? campaign === 'overseas' ? 'modern-sunset' : 'hero' : beat?.background ?? 'hero';
  const cg = screen === 'play' && beat ? cgForBeat(beat, scene.id) : undefined;
  const tone = campaign === 'overseas' ? game?.overseasIdentity?.tone : undefined;
  const viewPhoto = beat?.kind === 'text' && cg?.file === MODERN_PHOTO_ART && photoVisible && !intro;
  const blackout = beat !== null && (beat.blackout === true || MODERN_BLACKOUTS.has(beat.id));
  const relic = screen === 'play' && beat?.kind === 'text' ? relicForBeat(beat.id) : undefined;

  useLayoutEffect(() => {
    const region = dialogueScroll.current;
    const copy = region?.firstElementChild;
    if (!region || !copy) return;
    region.scrollTop = 0;
    const measure = () => setScrollingText(region.scrollHeight > region.clientHeight + 1);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(region); resize.observe(copy);
    return () => resize.disconnect();
  }, [screen, beat?.id, text]);

  useLayoutEffect(() => setArtQuality(settings.lightweight), [settings.lightweight]);

  useEffect(() => {
    if (storyReady || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    if (screen === 'home') {
      const target = game?.sceneId ?? openingSceneId;
      if (!isSceneReady(campaign, target)) return afterFirstScreen(() => {
        void loadSceneStory(campaign, target).then(() => setStoryReady(isStoryReady(campaign))).catch(() => {});
      });
    } else if (campaign === 'shenci' && !intro) {
      return afterFirstScreen(() => { void loadStory(campaign).then(() => setStoryReady(true)).catch(() => {}); });
    }
  }, [screen, storyReady, campaign, game?.sceneId, intro, openingSceneId]);

  useEffect(() => {
    persist('settings', settings); sound.update(settings);
    document.documentElement.style.setProperty('--dialogue-size', `${settings.fontSize}px`);
    document.documentElement.classList.toggle('reduced-motion', settings.reducedMotion);
  }, [settings]);

  useEffect(() => {
    const discontinuous = audioJump.current;
    audioJump.current = false;
    const frame = scoreFrame(screen === 'home' ? '' : scene.id, screen === 'home' ? null : beat);
    // The shutter joins the visible photo. A bookmark or skip still consumes
    // the event immediately, even when the art is still loading.
    if (!discontinuous && !isSkipping && beat?.id === MODERN_SHUTTER_BEAT && !photoVisible) {
      frame.events = frame.events.filter(event => event.id !== MODERN_SHUTTER_BEAT);
    }
    sound.direct(frame, {
      discontinuous, suppressEffects: discontinuous || isSkipping,
      blocked: !!modal || !!intro, dimmed: !!modal && modal !== 'music', skipping: isSkipping,
    });
  }, [screen, scene.id, beat, modal, intro, isSkipping, photoVisible]);

  useEffect(() => {
    if (beat?.id !== 'modern-o-5-7:15:0' && beat?.id !== 'modern-o-5-7:16:0') return;
    void preloadImage(asset(overseasArt(MODERN_PHOTO_ART, tone)), 'high').catch(() => {});
  }, [beat?.id, tone, settings.lightweight]);

  useEffect(() => {
    const activate = (event?: Event) => {
      // Audio controls own this gesture: a capture-phase unlock can rerender a
      // blocked 'enable' into 'mute' before the same pointer/Space click arrives.
      if (event?.target instanceof Element && event.target.closest('[data-audio-control]')) return;
      if (!currentSettings.current.muted && !sound.getSnapshot().unlocked) void sound.unlock(currentSettings.current);
    };
    activate();
    document.addEventListener('pointerdown', activate, true);
    document.addEventListener('keydown', activate, true);
    return () => {
      document.removeEventListener('pointerdown', activate, true);
      document.removeEventListener('keydown', activate, true);
    };
  }, []);

  useEffect(() => {
    if (screen !== 'play' || !game) return;
    setProfile(previous => {
      let next = recordProgress(game, previous);
      if (currentBeat(game, next).kind === 'ending') next = completeEnding(game, next);
      persist('profile', next);
      return next;
    });
    if (!persist('autosave', game)) notify('浏览器存储空间不足，请在设置中导出存档。');
  }, [game, screen, notify]);

  useEffect(() => {
    if (screen !== 'play' || !game) return;
    const old = previousScene.current;
    if (old === game.sceneId) return;
    previousScene.current = game.sceneId;
    const sameChapter = old && sceneById(old).chapter === scene.chapter;
    if (!sameChapter && !(game.sceneId === '1-12' && game.cycle > 1)) {
      setIntro(openingIntro(game, currentProfile.current));
    }
  }, [game?.sceneId, screen, game?.cycle, scene.chapter, scene.title, campaign]);

  useEffect(() => {
    if (screen !== 'play' || !game) return;
    const current = compileScene(game.sceneId, currentProfile.current, game);
    const sceneList = campaignScenes(campaign);
    const next = scene.script ? scene.next ? sceneById(scene.next) : undefined : sceneList[sceneList.findIndex(item => item.id === game.sceneId) + 1];
    const upcoming = next && isSceneReady(campaign, next.id) ? compileScene(next.id, currentProfile.current, game) : [];
    const position = Math.max(0, current.findIndex(item => item.id === game.beatId));
    const urgentArt = cgForBeat(current[position], scene.id);
    const activeActor = settings.showSprites && !urgentArt ? actorForBeat(current[position], scene, current) : undefined;
    const urgent = [preloadImage(asset(overseasArt(urgentArt?.file ?? current[position].background, tone)), 'high')];
    if (activeActor) urgent.push(preloadImage(asset(portraitCandidatesForActor(activeActor, tone)[0]), 'high'));
    let cancelled = false;
    let stopQueue: (() => void) | undefined;
    // Reading order matters more than category: the next three beats are what
    // the reader can reach in a second, so their backdrop and face go first,
    // then the scene's remaining looks, then the scene after this one.
    const near: string[] = [];
    const far: string[] = [];
    const queued = new Set<string>();
    const schedule = (list: string[], url: string) => {
      if (queued.has(url)) return;
      queued.add(url);
      list.push(url);
    };
    for (const [items, location, from] of [[current, scene, position], [upcoming, next, 0]] as const) {
      if (!location) continue;
      items.slice(from).forEach((item, offset) => {
        const list = offset < 3 ? near : far;
        const art = cgForBeat(item, location.id);
        schedule(list, asset(overseasArt(art?.file ?? item.background, tone)));
        const actor = settings.showSprites && !art ? actorForBeat(item, location, items) : undefined;
        if (actor) schedule(list, asset(portraitCandidatesForActor(actor, tone)[0]));
      });
    }
    // Fetch the rest in reading order without competing with the visible scene.
    void Promise.allSettled(urgent).then(() => {
      if (cancelled) return;
      stopQueue = prefetchOrdered([...near, ...far], 4);
    });
    return () => { cancelled = true; stopQueue?.(); };
  }, [game?.sceneId, game?.cycle, screen, scene, settings.lightweight, settings.showSprites, campaign, tone, storyReady]);

  // Warm the next spoken lines while the current one is still on screen.
  useEffect(() => {
    if (screen !== 'play' || !beat || !beats.length) return;
    const position = Math.max(0, beats.findIndex(item => item.id === beat.id));
    const lines = beats.slice(position, position + 3)
      .map(item => spokenVoiceFor(item)?.file)
      .filter((file): file is string => !!file);
    sound.warmDialogue(lines);
  }, [beat?.id, beats, screen, settings.muted, settings.voiceEnabled]);

  useEffect(() => {
    if (!intro) return;
    const timer = setTimeout(() => setIntro(null), settings.reducedMotion ? 850 : 2300);
    return () => clearTimeout(timer);
  }, [intro, settings.reducedMotion]);

  const followingScene = beat && beat.id === beats.at(-1)?.id ? scene.next : undefined;
  const advanceReading = useCallback(() => {
    const state = currentGame.current;
    if (!state || readingLoad.current) return;
    const advanceOnce = () => setGame(previous => previous === state ? advance(previous, currentProfile.current) : previous);
    if (!followingScene || isSceneReady(campaign, followingScene)) {
      advanceOnce();
      return;
    }
    readingLoad.current = true; setLoadingReading(true);
    void loadSceneStory(campaign, followingScene).then(() => {
      setStoryReady(isStoryReady(campaign));
      if (readingRef.current) advanceOnce();
    }).catch(() => {
      setAuto(false); stopSkipping();
      notify('旅途未能载入，请检查网络后刷新重试。');
    }).finally(() => {
      readingLoad.current = false; setLoadingReading(false);
    });
  }, [campaign, followingScene, notify, stopSkipping]);

  const next = useCallback((pointer?: { x: number; y: number } | null) => {
    if (modal || screen !== 'play' || !game || !beat || readingLoad.current) return;
    const now = performance.now();
    if (now < nextAllowedAt.current) return;
    if (pointer && typing.done) {
      const nearEntry = entryPointerPos.current && Math.hypot(pointer.x - entryPointerPos.current.x, pointer.y - entryPointerPos.current.y) < 56;
      if (nearEntry && now < entryPointerGuardAt.current) return;
    }
    if (intro) { nextAllowedAt.current = now + 180; setIntro(null); return; }
    if (hidden) { nextAllowedAt.current = now + 180; setHidden(false); sound.click('toggle'); return; }
    if (beat.kind !== 'text') return;
    nextAllowedAt.current = now + 180;
    if (!typing.done) { typing.reveal(); return; }
    sound.click('page');
    advanceReading();
  }, [modal, screen, game, beat, intro, hidden, typing, advanceReading]);

  useEffect(() => {
    if ((!auto && !isSkipping) || modal || intro || hidden || loadingReading || !pageVisible || screen !== 'play' || !beat || beat.kind !== 'text') return;
    if (isSkipping && !skipPool.current.has(beat.id)) { stopSkipping(); notify('已到达未读的故事。'); return; }
    if (!typing.done && !isSkipping) return;
    if (!isSkipping && voiceBusy) return;
    const delay = isSkipping ? 90 : autoDelayFor(text, settings.autoDelay, beat.id, language);
    const timer = setTimeout(advanceReading, delay);
    return () => clearTimeout(timer);
  }, [auto, isSkipping, modal, intro, hidden, loadingReading, pageVisible, screen, beat, typing.done, settings.autoDelay, text, language, notify, stopSkipping, advanceReading, voiceBusy]);

  useEffect(() => {
    if (screen === 'play' && beat?.kind === 'choice' && !modal && !intro) sound.prepareUi('stamp');
  }, [screen, beat?.id, beat?.kind, modal, intro]);

  const openModal = useCallback((name: ModalName, options?: { keepAuto?: boolean }) => {
    if (name === 'journal') setJournalRelic(undefined);
    if (name === 'saves' && !isStoryReady(campaign)) void loadStory(campaign).then(() => setStoryReady(true)).catch(() => {});
    if (!document.querySelector('[role="dialog"]')) modalOpener.current = document.activeElement as HTMLElement | null;
    setModalPath(path => path.at(-1) === name ? path : [...path, name]);
    entryPointerGuardAt.current = 0; entryPointerPos.current = null; setHidden(false); if (!options?.keepAuto) setAuto(false); stopSkipping();
    clearChoiceTimers(); setStamped(null);
    clearTimeout(toastTimer.current); setToast(''); sound.click('open');
  }, [campaign, clearChoiceTimers, stopSkipping]);
  const openSaves = useCallback((mode: 'save' | 'load') => { setSaveMode(mode); openModal('saves'); }, [openModal]);

  const toggleFullscreen = useCallback(async () => {
    sound.click('toggle');
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else notify('可使用浏览器的全屏功能进入沉浸阅读。');
    } catch { notify('可按浏览器全屏快捷键进入沉浸阅读。'); }
  }, [notify]);

  useEffect(() => {
    const change = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);

  useEffect(() => { setConfirmHome(false); setConfirmRestart(false); }, [modal]);
  useEffect(() => {
    setStamped(null);
    return clearChoiceTimers;
  }, [beat?.id, screen, modal, intro, clearChoiceTimers]);
  useEffect(() => {
    const visibility = () => {
      setPageVisible(!document.hidden);
      // Background timers can be delayed until focus returns. Never play an
      // old stamp then; the already chosen route may still finish silently.
      if (document.hidden) { clearTimeout(stampTimer.current); stampTimer.current = 0; }
    };
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const prepareReading = async (sceneId: string, stateForReading: () => GameState): Promise<GameState | null> => {
    if (readingLoad.current) return null;
    readingLoad.current = true; setLoadingReading(true); setReadingError(false);
    try {
      await loadSceneStory(campaign, sceneId);
      setStoryReady(isStoryReady(campaign));
      const state = restoreEditorialBookmark(stateForReading(), currentProfile.current);
      const location = sceneById(state.sceneId);
      const items = compileScene(state.sceneId, currentProfile.current, state);
      const position = Math.max(0, items.findIndex(item => item.id === state.beatId));
      const currentCG = cgForBeat(items[position], location.id);
      const actor = settings.showSprites && !currentCG ? actorForBeat(items[position], location, items) : undefined;
      const tone = state.overseasIdentity?.tone;
      const critical = [preloadImage(asset(overseasArt(currentCG?.file ?? items[position].background, tone)), 'high')];
      if (actor) critical.push(preloadImage(asset(portraitCandidatesForActor(actor, tone)[0]), 'high'));
      let timer = 0;
      // Keep a stalled image from blocking the story; loading failures stay retryable.
      await Promise.race([Promise.allSettled(critical), new Promise(resolve => { timer = window.setTimeout(resolve, 4000); })]);
      clearTimeout(timer);
      warmReadingFonts();
      return state;
    } catch { setReadingError(true); notify('旅途未能载入，请检查网络后刷新重试。'); return null; }
    finally { readingLoad.current = false; setLoadingReading(false); }
  };

  const start = async (identity?: OverseasOpeningIdentity) => {
    setConfirmRestart(false);
    void sound.unlock(settings); sound.click('bell');
    const state = await prepareReading(openingSceneId, () => newGame(currentProfile.current, identity));
    if (!state) return;
    entryPointerGuardAt.current = performance.now() + 260;
    previousScene.current = state.sceneId; setIntro(openingIntro(state, currentProfile.current));
    setGame(state); setScreen('play'); closeModal(); setAuto(false); stopSkipping(); setHidden(false);
  };

  const requestStart = () => {
    if (campaign === 'overseas') {
      void sound.unlock(settings);
      openModal('overseas-opening');
    } else void start();
  };

  const resume = async (state = game) => {
    if (!state) return;
    void sound.unlock(settings);
    const restored = await prepareReading(state.sceneId, () => restoreModernState(state));
    if (!restored) return;
    audioJump.current = true;
    entryPointerGuardAt.current = performance.now() + 260;
    previousScene.current = restored.sceneId;
    setGame(restored); setScreen('play'); closeModal(); setIntro(null); setAuto(false); stopSkipping(); setHidden(false);
  };

  const toHome = () => { setScreen('home'); closeModal(); setAuto(false); stopSkipping(); setHidden(false); setIntro(null); };

  const toggleMute = () => {
    if (!settings.muted && audioState.needsGesture) { void sound.unlock(settings); return; }
    const next = { ...settings, muted: !settings.muted };
    changeSettings(next);
  };

  const handleChoice = (key: string) => {
    const state = currentGame.current;
    if (!state) return;
    setAuto(value => value && currentSettings.current.autoAfterChoice); stopSkipping();
    const updated = choose(state, currentProfile.current, key);
    setGame(updated);
  };

  // 朱印落下之后再翻页；减弱动态时立即选择。
  const pickChoice = (key: string) => {
    if (stamped || choiceTimer.current || beat?.kind !== 'choice' || !beat.choices.some(choice => choice.key === key && !choice.disabled)) return;
    void sound.unlock(settings);
    if (settings.reducedMotion) { sound.click('stamp'); handleChoice(key); return; }
    setStamped(key);
    const selectedBeat = beat.id;
    const request = ++choiceRequest.current;
    choiceTimer.current = window.setTimeout(() => {
      choiceTimer.current = 0;
      if (request === choiceRequest.current && currentGame.current?.beatId === selectedBeat) handleChoice(key);
    }, 640);
  };

  const stampAtContact = (key: string, animation: string) => {
    if (animation !== 'stamp-down' || stamped !== key || stampTimer.current || !choiceTimer.current) return;
    // Start from the rendered animation so a slow frame cannot move the sound
    // ahead of the seal. The 20ms audio lead lands near the 300ms contact.
    const request = choiceRequest.current, selectedBeat = currentGame.current?.beatId;
    stampTimer.current = window.setTimeout(() => {
      stampTimer.current = 0;
      if (request === choiceRequest.current && currentGame.current?.beatId === selectedBeat) sound.click('stamp');
    }, 280);
  };

  const toggleSkip = () => {
    sound.click('toggle');
    if (isSkipping) stopSkipping();
    else { skipPool.current = new Set(profile.read); setAuto(false); setSkipping(true); }
  };
  const toggleAuto = () => { sound.click('toggle'); setAuto(value => !value); stopSkipping(); };

  const jump = async (id: string) => {
    if (id === openingSceneId && !profile.visited.includes(id)) { requestStart(); return; }
    void sound.unlock(settings);
    const jumped = await prepareReading(id, () => revisitScene(game ?? newGame(currentProfile.current), currentProfile.current, id));
    if (!jumped) return;
    audioJump.current = true;
    entryPointerGuardAt.current = performance.now() + 260;
    previousScene.current = ''; setGame(jumped); setScreen('play'); closeModal(); setAuto(false); stopSkipping(); setHidden(false);
    void sound.unlock(settings);
  };

  const replay = (index: number) => {
    if (!game) return;
    const reread = replayHistory(game, profile, index);
    if (reread === game) return;
    audioJump.current = true;
    nextAllowedAt.current = performance.now() + 180;
    setGame(reread); closeModal(); setAuto(false); stopSkipping(); setHidden(false);
  };

  const saveSlot = (index: number) => {
    if (!game) return;
    const updated = slots.map((slot, i) => i === index ? { version: 1 as const, savedAt: new Date().toISOString(), state: structuredClone(game) } : slot);
    if (persist('slots', updated)) { setSlots(updated); sound.click('save'); notify("已在第 {0} 枚书签留下此刻。", index + 1); }
    else notify('书签未能保存，请先导出旅途存档。');
  };

  const deleteSlot = (index: number) => {
    const updated = slots.map((slot, i) => i === index ? null : slot);
    if (persist('slots', updated)) { setSlots(updated); notify('这枚书签已移除，阅读记忆仍保留。'); }
    else notify('书签未能移除，请先导出旅途存档。');
  };

  const importFile = async (file: File) => {
    try {
      if (file.size > 8_000_000) throw new Error('size');
      const data = JSON.parse(await file.text());
      if (data?.format !== 'heterotopia-save' || data.version !== 1 || data.profile?.version !== 1) throw new Error('format');
      if (campaignOf(data.profile) !== campaign) { notify('请先切换到这份存档对应的故事卷，再导入。'); return; }
      if (campaign === 'shenci' && [data.state, ...(Array.isArray(data.slots) ? data.slots.map((slot: SaveSlot | null) => slot?.state) : [])].some(s => s?.campaign === 'shenci' && s.scriptRevision !== 2)) { notify('这是上一版沈辞书签。剧本页序已调整，请用上一版预览打开。'); return; }
      const incoming = data.profile as Profile;
      if (!['visited', 'read', 'art', 'met', 'endings'].every(key => Array.isArray(incoming[key as keyof Profile]))) throw new Error('profile');
      const importedState = validState(data.state, campaign) ? restoreModernState(data.state) : null;
      if (screen === 'play' && importedState) {
        try {
          await loadSceneStory(campaign, importedState.sceneId);
          setStoryReady(isStoryReady(campaign));
        } catch {
          notify('旅途未能载入，请检查网络后刷新重试。');
          return;
        }
      }
      const defaults = newProfile(campaign);
      const merged = { ...defaults, ...profile };
      merged.visited = [...new Set([...profile.visited, ...incoming.visited.filter(id => campaignScenes(campaign).some(s => s.id === id))])];
      merged.read = [...new Set([...profile.read, ...incoming.read.filter(id => typeof id === 'string')])];
      merged.art = [...new Set([...profile.art, ...incoming.art.filter(id => id in BACKGROUNDS)])];
      merged.met = [...new Set([...profile.met, ...incoming.met.filter(id => typeof id === 'string')])];
      merged.endings = [...new Set([...profile.endings, ...incoming.endings.filter(id => id in ENDINGS)])];
      merged.oldNames = profile.oldNames || incoming.oldNames === true;
      persist('profile', merged); setProfile(merged);
      const importedSlots = slots.map((slot, i) => {
        const item = Array.isArray(data.slots) ? data.slots[i] : null;
        return item?.version === 1 && validState(item.state, campaign) && typeof item.savedAt === 'string' && !Number.isNaN(Date.parse(item.savedAt)) ? { ...item as SaveSlot, state: restoreModernState(item.state) } : slot;
      });
      setSlots(importedSlots); persist('slots', importedSlots);
      if (importedState) {
        const restored = screen === 'play' ? restoreEditorialBookmark(importedState, merged) : importedState;
        audioJump.current = true; previousScene.current = restored.sceneId; setAuto(false); stopSkipping(); setHidden(false); setIntro(null);
        persist('autosave', restored); setGame(restored);
      }
      notify('旅途已导入，已经历的记忆合在了一处。');
    } catch { notify('这份文件无法识读，请选择从本作导出的 JSON 存档。'); }
  };

  const keyboard = useRef({ modal, hidden, screen, next, openModal, openSaves, toggleFullscreen, toggleAuto, pickChoice, beat, intro, isSkipping, profile });
  keyboard.current = { modal, hidden, screen, next, openModal, openSaves, toggleFullscreen, toggleAuto, pickChoice, beat, intro, isSkipping, profile };
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      const state = keyboard.current;
      if (event.isComposing || event.defaultPrevented || state.modal) return;
      if (event.target instanceof HTMLElement && (['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName) || event.target.isContentEditable)) return;
      const key = event.key.toLowerCase();
      if (key === 'control') {
        if (!event.repeat && !event.altKey && !event.metaKey && !state.intro && !state.hidden && state.screen === 'play' && state.beat?.kind === 'text') {
          if (!state.isSkipping) skipPool.current = new Set(state.profile.read);
          setHoldingSkip(true); setAuto(false);
        }
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (key === 'escape') { event.preventDefault(); if (state.hidden) setHidden(false); else state.openModal('menu'); return; }
      if (key === 'f') { event.preventDefault(); void state.toggleFullscreen(); return; }
      if (state.screen !== 'play') return;
      if (event.target instanceof Element && event.target.closest('.dialogue-scroll[tabindex]') && ['arrowup', 'arrowdown', 'pageup', 'pagedown', 'home', 'end'].includes(key)) return;
      if (event.target instanceof HTMLButtonElement && !event.target.classList.contains('dialogue-advance') && [' ', 'enter'].includes(key)) return;
      if ([' ', 'enter', 'arrowright'].includes(key)) { event.preventDefault(); state.next(null); return; }
      if (state.intro) return;
      if (key === 'h' && (state.beat?.kind === 'text' || state.beat?.kind === 'ending')) { event.preventDefault(); sound.click('toggle'); setHidden(value => !value); }
      if (key === 'arrowleft' || key === 'pageup') { event.preventDefault(); state.openModal('history'); }
      if (key === 'a' && state.beat?.kind === 'text') { event.preventDefault(); state.toggleAuto(); }
      if (/^[1-6]$/.test(key) && state.beat?.kind === 'choice') {
        const choice = state.beat.choices[Number(key) - 1];
        if (choice && !choice.disabled) { event.preventDefault(); state.pickChoice(choice.key); }
      }
      if (key === 's') { event.preventDefault(); state.openSaves('save'); }
      if (key === 'l') { event.preventDefault(); state.openSaves('load'); }
    };
    const keyup = (event: KeyboardEvent) => { if (event.key === 'Control') setHoldingSkip(false); };
    const release = () => setHoldingSkip(false);
    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', keyup);
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', release);
    return () => {
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', release);
    };
  }, []);

  const restoreModalFocus = () => {
    if (readingRef.current) (readingRef.current.querySelector<HTMLElement>('.dialogue-advance') ?? readingRef.current).focus({ preventScroll: true });
    else if (modalOpener.current?.isConnected) modalOpener.current.focus({ preventScroll: true });
    else document.querySelector<HTMLElement>('.home-main-menu .cta-primary')?.focus({ preventScroll: true });
  };
  const dismissReadingHint = () => { setShowReadingHint(false); persist('readingHint', true); };

  const lineKind = beat?.kind !== 'text' ? 'speech' : !beat.speaker ? 'narration' : beat.mood.includes('内心') ? 'inner' : 'speech';
  const homeSeal = language === 'zh' ? '归' : language === 'ja' ? '帰' : 'H';
  const position = Math.max(0, beats.findIndex(item => item.id === beat?.id));
  const section = scene.sections?.[beat?.section ?? 0];
  const sectionBeats = section ? beats.filter(item => item.section === beat?.section) : beats;
  const sectionPage = section && beat ? Math.max(1, sectionBeats.findIndex(item => item.id === beat.id) + 1) : position + 1;
  const locationName = beat ? locationForBeat(scene, beat) : presentSceneTitle(scene);
  const modalSeals: Record<Settings['language'], Record<ModalName, string>> = {
    zh: { chapters: '迹', characters: '名', gallery: '绘', journal: '记', settings: '听', saves: '签', history: '回', menu: '憩', about: '梦', music: '水', 'overseas-opening': '何' },
    en: { chapters: 'R', characters: 'N', gallery: 'A', journal: 'J', settings: 'S', saves: 'B', history: 'E', menu: 'R', about: 'D', music: 'M', 'overseas-opening': 'Y' },
    ja: { chapters: '路', characters: '名', gallery: '絵', journal: '記', settings: '聴', saves: '栞', history: '回', menu: '休', about: '夢', music: '音', 'overseas-opening': '何' },
    de: { chapters: 'W', characters: 'N', gallery: 'B', journal: 'N', settings: 'E', saves: 'L', history: 'E', menu: 'R', about: 'T', music: 'K', 'overseas-opening': 'Y' },
  };
  const modalInfo: Record<ModalName, [string, string]> = {
    chapters: ['行迹', '走过的水路'], characters: ['人物志', '记住他们的名字'], gallery: ['浮生绘卷', '一程山河'], journal: ['旅人手记', '河水记得的事'], settings: ['听风与读字', '按你自己的节奏'], saves: ['一枚书签', '留住一个瞬间'], history: ['方才的话', '水面上的回声'], menu: ['梦间小憩', '在河边歇一歇'], about: ['关于此梦', '水声未散之前'], music: ['听水集', campaign === 'overseas' ? '现代卷 · 旅途原声' : campaign === 'shenci' ? '沈辞新版 · 随旅途展开' : '河上的十一支曲子'],
    'overseas-opening': ['林越的来处', '海外现代篇'],
  };
  const endingSeal = beat?.kind === 'ending'
    ? beat.ending === 'home' || modernFinal(beat.ending) ? language === 'en' ? 'END' : language === 'de' ? 'ENDE' : campaign === 'overseas' ? '问归' : t('团圆')
      : t('回声其{0}', language === 'zh' || language === 'ja' ? ENDING_NUMERALS[ENDINGS[beat.ending].index] ?? ENDINGS[beat.ending].index : ENDINGS[beat.ending].index)
    : '';
  const toastNotice = toast && <div className={`toast ${modal ? 'toast--inline' : ''}`} key={toastKey} role="status"><span className="toast-seal" aria-hidden="true"><Check size={13} strokeWidth={2} /></span><span>{t(toast, ...toastParameters.current)}</span><button onClick={() => setToast('')} aria-label={t("关闭提示")}><X size={13} /></button></div>;

  return <main data-campaign={campaign} data-reading-cg={screen === 'play' ? cg?.file : undefined} data-mother-speaking={motherSpeaking ? motherEvent : undefined} data-voice-pending={voicePending ? motherEvent : undefined} data-playing-track={audioState.playing ? audioState.track ?? undefined : undefined} className={`app app--${screen} ${modal ? 'app--modal' : ''} ${hidden ? 'app--hidden' : ''} ${intro ? 'app--intro' : ''} ${beat?.kind === 'choice' && screen === 'play' ? 'app--choice' : ''}`}>
    <SceneArt name={background} cg={cg?.file} motion={!settings.reducedMotion && !cg} readingId={screen === 'play' ? beat?.id ?? null : null} blackout={blackout} tone={tone} onPhotoVisible={setPhotoVisible} />
    <Atmosphere scene={background} reduced={settings.reducedMotion || blackout} />

    {tr(screen === 'home' ? <div className="home-screen" inert={!!modal} onPointerDownCapture={event => { if (confirmRestart && event.target instanceof Element && !event.target.closest('.start-button')) setConfirmRestart(false); }}>
      <header className="home-header"><button className="brand" onClick={() => openModal('about')} aria-label={t("关于异托邦")}><BoatMark /><span>{t("异托邦")}<small>HETEROTOPIA</small></span></button><div className="home-header-note"><span className="tiny-line" />{t(campaign === 'overseas' ? '汉字、远行与另一条来处' : '一场未尽的楚地远行')}<span className="tiny-line" /></div><div className="header-tools"><IconButton audioControl label={tr(settings.muted ? '开启声音' : audioState.needsGesture ? '点击开启声音' : '静音')} onClick={toggleMute}><InkBell muted={settings.muted} size={20} /></IconButton><IconButton label={tr(fullscreen ? '退出全屏' : '全屏')} onClick={() => void toggleFullscreen()}><InkFrame size={19} /></IconButton><IconButton label={t("阅读设置")} onClick={() => openModal('settings')}><InkWind size={20} /></IconButton></div></header>
      <div className="home-body">
        <div className="home-eyebrow"><span className="vermillion-seal">{campaign === 'overseas' ? '何' : homeSeal}</span><span>{t(campaign === 'overseas' ? '海外现代篇 · 叙事视觉小说' : '东方奇幻 · 叙事视觉小说')}</span></div>
        <h1 className="home-title">{t("异托邦")}<span className="title-dust">·</span></h1>
        <div className="home-english"><span />H E T E R O T O P I A<span /></div>
        <div className="home-verse"><span>{t(campaign === 'overseas' ? '问字，不问命。' : '魂兮归来。')}</span><p>{t(campaign === 'overseas' ? '念对了，它会带你去问的人面前。' : '看路，也看看走路的人。')}</p></div>
        <nav className="campaign-selector" aria-label={t('选择故事卷')}>
          {(['shenci', 'overseas'] as const).map(volume => <button key={volume} aria-pressed={campaign === volume} disabled={loadingReading || !!languagePending} onClick={() => onCampaign(volume)}>{t(volume === 'shenci' ? '沈辞 · 新版' : '林越 · 现代新卷')}</button>)}
        </nav>
        <p className="campaign-note">{t(campaign === 'original' ? 'V6 归档阅读' : '各卷独立存档。')}</p>
        <nav className={`home-main-menu ${game ? 'home-main-menu--resume' : ''}`} aria-label={t("启程菜单")}>
          <button className={`start-button ${game ? 'cta-secondary' : 'cta-primary'} ${confirmRestart ? 'is-confirming' : ''}`} disabled={loadingReading || !!languagePending} aria-live="polite" onBlur={() => setConfirmRestart(false)} onClick={() => { if (game && !confirmRestart) { setConfirmRestart(true); return; } setConfirmRestart(false); requestStart(); }}><span className="cta-glow" aria-hidden="true" /><strong>{tr(confirmRestart ? (campaign === 'overseas' ? '再点一次，重走这一程' : '再点一次，重新启程') : game ? (campaign === 'overseas' ? '重走这一程' : '重新启程') : (campaign === 'overseas' ? '去问' : '启程'))}</strong>{tr(confirmRestart && <small>{t("将覆盖此刻自动留存")}</small>)}<BoatMark className="cta-boat" /></button>
          <button className={`continue-button ${game ? 'cta-primary' : 'cta-secondary'}`} disabled={!game || loadingReading || !!languagePending} onClick={event => { entryPointerPos.current = event.detail > 0 ? { x: event.clientX, y: event.clientY } : null; void resume(); }}><span className="cta-glow" aria-hidden="true" /><strong>{t("续梦")}</strong><small>{tr(game ? t("{0} · {1}", presentChapterTitle(scene), t(presentSceneTitle(scene))) : '此刻尚无未尽的梦')}</small></button>
        </nav>
        {tr((loadingReading || languagePending) && <p className="reading-load" role="status">{languagePending ? t("正在切换语言…") : t("正在载入旅途…")}</p>)}
        {tr(readingError && <p className="reading-load" role="alert"><button onClick={() => location.reload()}>{t("刷新重试")}</button></p>)}
        <div className="home-library">{tr(LIBRARY.map(item => <button key={item.name} onClick={() => openModal(item.name)}><item.icon size={18} /><span>{tr(item.text)}</span></button>))}</div>
      </div>
      <div className="home-side-poem" aria-hidden="true"><span>{t(campaign === 'overseas' ? '曰遂古之初' : '一条河，两片夜。')}</span><i /><span>{t(campaign === 'overseas' ? '谁传道之' : '循着水声，回家。')}</span></div>
      <footer className="home-footer"><button className="headphone-note" onClick={() => openModal('music')} aria-label={t("听水集")}><InkDrop size={16} /><span>{t("听水集 · 原声重听")}{tr(audioState.needsGesture && audioState.available && !settings.muted && <small className="sound-unlock-hint">{t("点击开启声音")}</small>)}</span></button><span className="home-edition">{t(campaign === 'overseas' ? '现代出发 · 两次归来 · 山顶落日' : campaign === 'shenci' ? '天问七夜 · 两次返场' : '八十一场故事')}{' '}<i />{' '}{t(campaign === 'overseas' ? '林越 · 海外现代篇' : campaign === 'shenci' ? '沈辞 · 完整剧情新版' : 'V6 完整版')}</span><button className="about-link" onClick={() => openModal('about')}>{t("关于此梦")}{' '}<CircleHelp size={13} strokeWidth={1.3} /></button></footer>
      <div className="home-coordinate" aria-hidden="true"><span>{campaign === 'overseas' ? '何' : '19:37'}</span><i />{campaign === 'overseas' ? 'THE QUESTION THAT TAKES YOU HOME' : 'THE MOMENT BEFORE THE WATER'}</div>
    </div> : game && beat ? <div className="game-screen" ref={readingRef} tabIndex={-1} inert={!!modal} onClickCapture={event => {
      if (event.detail > 0 && event.target instanceof Element && event.target.closest('button') && !event.target.closest('.dialogue-advance')) readingRef.current?.focus({ preventScroll: true });
    }} onWheel={event => {
      if (scrollingText && event.target instanceof Element && event.target.closest('.dialogue-scroll')) return;
      if (event.deltaY < -8 && !modal && !intro && !hidden && beat.kind === 'text') openModal('history');
    }}>
      {tr(beat.kind !== 'ending' && <header className="game-header" inert={hidden || !!intro}><button className="game-location" onClick={() => openModal('chapters')} aria-label={t("查看行迹")}><span className="location-copy"><span className="location-chapter">{tr(presentChapterTitle(scene))}</span><span className="location-name" title={section?.title ?? locationName}>{tr(section?.title ?? locationName)}</span></span><ChevronDown size={13} strokeWidth={1.2} /></button><div className="header-tools"><button className="memory-button" onClick={() => openModal('journal')} aria-label={t("打开旅人手记")}>{campaign === 'overseas' ? <span className="modern-seal-mark">何</span> : <BoneMark royal={hasRoyal(profile)} kunlun={hasKunlun(profile)} small />}</button><IconButton audioControl label={tr(settings.muted ? '开启声音' : audioState.needsGesture ? '点击开启声音' : '静音')} onClick={toggleMute}><InkBell muted={settings.muted} size={20} /></IconButton>{tr(audioState.needsGesture && !settings.muted && <span className="sound-unlock-hint">{t("点击开启声音")}</span>)}<IconButton label={t("打开菜单")} onClick={() => openModal('menu')}><InkMenu size={21} /></IconButton></div></header>)}
      <div className="sr-only" aria-live="polite" aria-atomic="true">{tr(!intro && !modal && !hidden && !isSkipping && beat.kind === 'text' ? t("{0}{1}", beat.speaker ? t("{0}：", beat.speaker) : '', text) : '')}</div>
      {tr(loadingReading && !modal && <p className="reading-load" role="status">{t("正在载入旅途…")}</p>)}
      {tr(showReadingHint && !intro && !modal && !hidden && !auto && !isSkipping && beat.kind === 'text' && <aside className="reading-hint" aria-label={t("阅读提示")}><CircleHelp size={16} aria-hidden="true" /><p>{t("点击画面继续，点「回看」重读。")}<small>{t("更多操作可在阅读设置中查看。")}</small></p><button onClick={dismissReadingHint}>{t("知道了")}</button></aside>)}

      {tr(settings.showSprites && !intro && !cg && !blackout && <ActorLayer beat={beat} scene={scene} beats={beats} reducedMotion={settings.reducedMotion} skipping={isSkipping} tone={tone} />)}
      {tr(viewPhoto && <button className="photo-view-toggle" aria-keyshortcuts="H" onClick={event => {
        event.currentTarget.focus({ preventScroll: true }); sound.click('toggle'); setHidden(value => !value);
      }}><InkFrame size={16} /><span>{tr(hidden ? '返回阅读' : '看合影')}</span></button>)}
      {tr(beat.kind === 'text' && <><button className="advance-surface" onClick={event => next(event.detail > 0 ? { x: event.clientX, y: event.clientY } : { x: -9999, y: -9999 })} aria-label={tr(hidden ? '显示阅读界面' : typing.done ? '继续故事' : '显示全文')} tabIndex={-1} />
        <section className={`dialogue dialogue--${lineKind}`} aria-label={t("故事正文")} inert={hidden || !!intro}>
          <div className="dialogue-mist" aria-hidden="true" />
          <div className="dialogue-body">
            {tr(relic && !hidden && !intro && <button className="relic-cue" data-relic={relic.id} onClick={() => { openModal('journal', { keepAuto: true }); setJournalRelic(relic.id); }} aria-label={tr(t("细看{0}", relic.title))}><InkBrush size={15} /><span>{t("物笺 ·")}{' '}{tr(relic.title)}</span><ArrowRight size={13} /></button>)}
            {tr(beat.speaker && <div className="speaker"><span className="speaker-seal"><strong>{tr(beat.speaker)}</strong></span>{tr(beat.mood && <span className="speaker-mood">{tr(beat.mood)}</span>)}{motherEvent && settings.voiceEnabled !== false && <button className="mother-voice-replay" type="button" disabled={settings.muted || !settings.sfxVolume || isSkipping || !!intro || voicePending} aria-label={t(voicePack() === 'new' ? '重听这句配音' : '重听母亲这句')} aria-busy={voicePending || undefined} onClick={() => sound.replayDialogue(motherEvent, currentSettings.current)}>{t('重听配音')}</button>}</div>)}
            <div ref={dialogueScroll} className="dialogue-scroll" tabIndex={scrollingText ? 0 : undefined} role={scrollingText ? 'region' : undefined} aria-label={scrollingText ? t('滚动阅读本页') : undefined}>
              <button className="dialogue-advance" onClick={event => next(event.detail > 0 ? { x: event.clientX, y: event.clientY } : { x: -9999, y: -9999 })} aria-label={tr(typing.done ? '继续' : '立即显示全文')}><p className="dialogue-text" data-testid="dialogue-text" data-beat-id={beat.id} aria-label={text}><span aria-hidden="true">{text.slice(0, typing.count)}</span><span aria-hidden="true" className="unrevealed">{text.slice(typing.count)}</span><span className={`advance-indicator ${typing.done ? 'is-ready' : ''}`} aria-hidden="true" /></p></button>
            </div>
            <footer className="dialogue-footer">
              <div className="scene-bookmark" title={t("进度已自动保存")}><span className="autosaved-dot" /><span>{t("已留存")}</span><span className="dialogue-page" title={section ? t('本节 · {0}', section.title) : undefined}>{tr(sectionPage)}<i> / {tr(sectionBeats.length)}</i></span></div>
              <nav className={`reading-controls ${toolsOpen ? 'is-open' : ''}`} aria-label={t("阅读控制")}>
                <button onClick={() => openModal('history')} title={t("回看 · ← / PageUp")}><InkBacklog /><span>{t("回看")}</span></button>
                <button className={auto ? 'selected' : ''} onClick={toggleAuto} aria-pressed={auto} title={t("自动阅读 · A")}><InkLamp lit={auto} /><span>{t("自动")}</span></button>
                <button className={isSkipping ? 'selected' : ''} onClick={toggleSkip} aria-pressed={isSkipping} title={t("仅跳过已读 · 按住 Ctrl")}><InkFlow /><span>{t("快进")}</span></button>
                <div className="reading-more" id="reading-more" inert={!toolsOpen}>
                  <button onClick={() => openSaves('save')} title={t("存档 · S")}><InkBookmark /><span>{t("存档")}</span></button>
                  <button onClick={() => openSaves('load')} title={t("读档 · L")}><InkScroll /><span>{t("读档")}</span></button>
                  <button onClick={() => openModal('settings')} title={t("阅读设置")}><InkWind /><span>{t("设置")}</span></button>
                  <button onClick={() => { sound.click('toggle'); setHidden(true); setToolsOpen(false); }} title={t("隐藏界面 · H")}><InkClosedEye /><span>{t("隐藏")}</span></button>
                </div>
                <button className="reading-toggle" onClick={() => { sound.click('toggle'); setToolsOpen(value => !value); }} aria-expanded={toolsOpen} aria-controls="reading-more" title={tr(toolsOpen ? '收起' : '存档、读档、设置、隐藏')}><InkMore open={toolsOpen} /><span>{tr(toolsOpen ? '收起' : '更多')}</span></button>
              </nav>
            </footer>
          </div>
          {tr(auto && typing.done && !modal && !intro && !hidden && pageVisible && !settings.reducedMotion && !voiceBusy && <span className="auto-reading-countdown" key={`${beat.id}:${settings.autoDelay}`} aria-hidden="true" style={{ animationDuration: `${autoDelayFor(text, settings.autoDelay, beat.id, language)}ms` }} />)}
        </section>
        {tr(hidden && !viewPhoto && <div className="hidden-hint">{t("点击画面，或按 H，继续听故事。")}</div>)}
      </>)}

      {tr(beat.kind === 'choice' && <section key={beat.id} className={`choices choices--${beat.choices.length}`} aria-label={t("命运选择")}><div className="choice-ornament"><span /><BoatMark /><span /></div><p className="choice-prompt">{tr(beat.prompt)}</p><div className={`choice-options ${stamped ? 'is-deciding' : ''}`}>{tr(beat.choices.map((choice, i) => <button className={`choice-option ${choice.disabled ? 'choice-option--locked' : ''} ${stamped === choice.key ? 'is-stamped' : ''}`} key={choice.key} disabled={choice.disabled || (!!stamped && stamped !== choice.key)} onClick={() => pickChoice(choice.key)} aria-keyshortcuts={String(i + 1)} title={tr(t("按 {0} 选择", i + 1))} style={{ '--choice-index': i } as CSSProperties}><span className="choice-lamp" aria-hidden="true" /><span className="choice-index" aria-hidden="true">{CHOICE_NUMERALS[language][i] ?? i + 1}</span><span className="choice-copy"><strong>{choice.disabled && campaign !== 'shenci' ? t("尚未听见的名字") : localizeChoice(`${beat.id}:${choice.key}`, choice.title)}</strong><small>{tr(choice.disabled ? choice.hint : choice.detail)}</small></span><span className="choice-stamp" aria-hidden="true" onAnimationStart={event => stampAtContact(choice.key, event.animationName)}>{t("定")}</span></button>))}</div>{tr(game.sceneId === '1-12' && <div className="choice-note"><BoneMark royal={hasRoyal(profile)} kunlun={hasKunlun(profile)} small /><span>{tr(game.cycle > 1 ? '记忆已经留下。此夜的物件，仍在原处。' : '两条路共享此夜。走过之后，记忆会带你回来。')}</span></div>)}<button className="choice-save text-button" onClick={() => openSaves('save')}><InkBookmark size={16} />{t("在分路前，留一枚书签")}</button></section>)}

      {tr(beat.kind === 'ending' && <section className={`ending-screen ending-screen--${beat.ending} ${campaign === 'shenci' ? 'ending-screen--shenci' : ''} ${hidden ? 'ending-screen--clean' : ''}`} aria-label={tr(t("结局 · {0}", ENDINGS[beat.ending].title))}>
        <div className="ending-effects" aria-hidden="true"><span className="ending-ink" /><span className="ending-ripple" /></div>
        <div className="ending-content" inert={hidden} aria-hidden={hidden}>
          <p className="ending-kicker">{tr((beat.ending === 'home' || modernFinal(beat.ending)) ? '全剧终' : '命运的回声')}</p>
          <div className="ending-stage">
            <span className="ending-seal" aria-hidden="true">{language === 'en' || language === 'de' ? endingSeal : [...endingSeal].map((char, index) => <i key={index}>{char}</i>)}</span>
            <h2 className="ending-title">{tr(ENDINGS[beat.ending].title)}</h2>
            <div className="ending-side"><span className="ending-subtitle">{tr(ENDINGS[beat.ending].subtitle)}</span><div className="ending-emblem">{campaign === 'overseas' ? <span className="modern-seal-mark modern-seal-mark--large">何</span> : <BoneMark royal={hasRoyal(profile)} kunlun={hasKunlun(profile)} />}</div></div>
          </div>
          <EndingQuote text={tr(ENDINGS[beat.ending].quote)} />
          <p className="ending-memory">{tr((beat.ending === 'home' || modernFinal(beat.ending)) ? '故事写到这里，日子还在继续。' : campaign === 'shenci' ? '回到 19:37，记忆还在。' : campaign === 'overseas' ? '回到宿舍，把这一程慢慢写下来。' : canReturn(profile) ? '两道裂纹相合。那节晚自习，还在等你。' : '这一程，卜骨已经记住。另一条路，仍在灯下。')}</p>
          <div className="ending-actions"><button className="gold-button" onClick={() => { if ((beat.ending === 'home' || modernFinal(beat.ending))) toHome(); else { const nextProfile = completeEnding(game, profile); setProfile(nextProfile); audioJump.current = true; setGame(continueEnding(game, nextProfile)); sound.click('bell'); } }}>{tr((beat.ending === 'home' || modernFinal(beat.ending)) ? '回到标题' : campaign !== 'original' ? '回到这边' : canReturn(profile) ? '循光归来' : '再赴灯下')}<ArrowRight size={19} strokeWidth={1.2} /></button><button className="ending-secondary text-button" onClick={() => openModal('journal')}>{t("看看留下的记忆")}{' '}<Feather size={14} /></button></div>
        </div>
        <span className="ending-copyright">{t("异托邦 ·")}{' '}{tr((beat.ending === 'home' || modernFinal(beat.ending)) ? '谢谢你，记住他们。' : '未完的路，留给下一次启程。')}</span>
        {tr(cg && <button className="ending-art-toggle text-button" aria-pressed={hidden} onClick={() => { sound.click('toggle'); setHidden(value => !value); }}>{tr(hidden ? '返回结局' : '静看此景')}</button>)}
      </section>)}

      {tr(intro && <button className="chapter-intro" data-testid="chapter-intro" onClick={() => setIntro(null)} aria-label={t("进入故事")}><span className="intro-ink" aria-hidden="true" /><span className="intro-ripple" aria-hidden="true" /><span className="intro-scroll"><span className="intro-chapter">{tr(intro.chapter)}</span><h2>{tr(intro.title)}</h2><span className="intro-subtitle">{t(intro.subtitle).replace(/\s*·\s*/g, '・')}</span></span><span className="intro-seal" aria-hidden="true">{t(intro.chapter === '终章' ? '归' : intro.chapter).slice(0, 2)}</span><span className="intro-click">{t("点击，听水声继续。")}</span></button>)}
    </div> : null)}

    {tr(modal && <Modal title={tr(modalInfo[modal][0])} eyebrow={tr(modalInfo[modal][1])} seal={modalSeals[language][modal]} onClose={closeModal} closeDisabled={modal === 'overseas-opening' && loadingReading} onBack={modalParent ? backModal : undefined} backLabel={tr(modalParent === 'menu' ? '返回小憩' : modalParent ? t("返回{0}", modalInfo[modalParent][0]) : undefined)} restoreFocus={restoreModalFocus} notice={toastNotice} className={`modal--${modal}`}>
      <Suspense fallback={<p role="status">{t("正在展开书页…")}</p>}>
      {tr(modal === 'chapters' && <ChaptersView profile={profile} currentScene={screen === 'play' ? game?.sceneId : undefined} onJump={jump} />)}
      {tr(modal === 'characters' && <CharactersView profile={profile} tone={tone} />)}
      {tr(modal === 'gallery' && <GalleryView profile={profile} tone={tone} />)}
      {tr(modal === 'journal' && <JournalView state={game} profile={profile} initialRelic={journalRelic} />)}
      {tr(modal === 'settings' && <SettingsView campaign={campaign} languagePending={languagePending} languageError={languageError} settings={settings} onChange={changeSettings} onMusic={() => openModal('music')} onExport={() => { exportSave(profile, game, slots); notify('旅途存档已导出。'); }} onImport={file => void importFile(file)} onReset={() => { changeSettings({ ...DEFAULT_SETTINGS, language: settings.language }); notify('阅读设置已恢复。'); }} />)}
      {tr(modal === 'saves' && <SaveView slots={slots} state={game} profile={profile} autosave={loadAutosave(campaign)} initialMode={saveMode} onSave={saveSlot} onLoad={state => { resume(state); notify('书页翻回了那一刻。'); }} onDelete={deleteSlot} />)}
      {tr(modal === 'history' && <Backlog state={game} profile={profile} onReplay={replay} />)}
      {tr(modal === 'menu' && <div className="pause-content">{campaign === 'overseas' ? <span className="modern-seal-mark modern-seal-mark--large">何</span> : <BoneMark royal={hasRoyal(profile)} kunlun={hasKunlun(profile)} />}<p>{t("不用急。水也可以慢慢流。")}</p><div className="pause-buttons">{tr(screen === 'play' && <button className="gold-button" onClick={closeModal}>{t("继续此梦")}{' '}<Play size={15} /></button>)}<div className="pause-grid">{tr(LIBRARY.map(item => <button key={item.name} onClick={() => openModal(item.name)}><item.icon size={24} /><span>{tr(item.text)}</span><small>{tr(item.note)}</small></button>))}</div><div className="pause-rows"><button className="pause-row" onClick={() => openSaves('save')}><InkBookmark />{t("存读档")}<ChevronRight size={16} /></button><button className="pause-row" onClick={() => openModal('music')}><InkDrop />{t("听水集")}<ChevronRight size={16} /></button><button className="pause-row" onClick={() => openModal('settings')}><InkWind />{t("阅读设置")}<ChevronRight size={16} /></button></div>{tr(screen === 'play' && <button className={`pause-row pause-row--home ${confirmHome ? 'is-confirming' : ''}`} onClick={() => { if (confirmHome) toHome(); else setConfirmHome(true); }} aria-live="polite"><InkReturn />{tr(confirmHome ? '再点一次，回到标题' : '回到标题')}<small>{tr(confirmHome ? '此刻已自动留存，可随时续梦' : '此刻已自动留存')}</small></button>)}</div></div>)}
      {tr(modal === 'about' && <AboutView campaign={campaign} />)}
      {tr(modal === 'music' && <MusicRoom profile={profile} settings={settings} sceneArt={blackout ? undefined : cg?.file ?? background} onChange={changeSettings} />)}
      {tr(modal === 'overseas-opening' && <OverseasOpening initial={game?.overseasIdentity} loading={loadingReading} onBegin={identity => { void start(identity); }} />)}
      </Suspense>
    </Modal>)}
    {tr(!modal && toastNotice)}
    {languageError && !modal && <button className="language-notice" role="alert" onClick={() => openModal('settings')}>{t('语言切换失败，请重试。')}</button>}
    <UpdateNotice />
    {tr(auto && screen === 'play' && !modal && !intro && beat?.kind === 'text' && <button className="reading-mode-indicator" onClick={toggleAuto} title={t("点击暂停自动阅读")}><span />{t("自动阅读中")}{' '}<Pause size={11} /></button>)}
    {tr(isSkipping && screen === 'play' && !modal && <button className="reading-mode-indicator" onClick={stopSkipping} title={t("点击停止快进")}><SkipForward size={12} />{t("已读快进中")}</button>)}
  </main>;
}
