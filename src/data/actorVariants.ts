import { portraitNameFor, type Expression } from './expressions';
import type { Beat, Scene } from '../types';

export type ActorVariant = 'default' | 'home' | 'school' | 'dining' | 'winter' | 'listening' | 'palm' | 'tired' | 'trail' | 'summit' | 'walk' | 'stand' | 'raise';

// Only reviewed, exported sprites belong here. Expressions fall back within
// the current outfit before trying a canonical portrait on a network failure.
export const ACTOR_VARIANTS: Record<string, Partial<Record<ActorVariant, readonly Expression[]>>> = {
  shen: { home: ['default', 'surprised', 'smile'], school: ['default', 'smile', 'surprised', 'angry', 'sad', 'closed'], summit: ['default'] },
  tang: { dining: ['default'], summit: ['default'] },
  song: { summit: ['default'] },
  xu: { winter: ['default', 'sad'] },
  mi: { listening: ['default'], palm: ['default'], tired: ['default'] },
  linyue: { trail: ['default', 'smile'] },
  // 水边的人 / 文人：同一轮廓的三态。回首应名用的是默认图。
  shuibian: { walk: ['default'], stand: ['default'] },
  king: { raise: ['default'] },
};

/** 水边的人只在主角真正看见他的页出现；其余场次只有声音。 */
export const SHUIBIAN_STAGED = new Set([
  'shenci-d-1-10', 'shenci-d-1-11', 'shenci-d-1-12a', 'shenci-d-1-12z', 'shenci-k-E-11', 'modern-o-2-5',
]);

const SHUIBIAN_POSES: Record<string, ActorVariant> = {
  'shenci-d-1-10': 'walk',
  'shenci-d-1-11': 'walk',
  'shenci-d-1-12a': 'stand',
  'shenci-k-E-11': 'walk',
  'modern-o-2-5': 'stand',
};

const KING_RAISED = new Set(['shenci-r-A-4', 'modern-r-A-4', 'shenci-r-B-4']);

export const POSE_BEATS: Record<string, ActorVariant> = {
  'B-2:12:2': 'palm',
  'B-2:12:6': 'listening',
  'B-5-5:8:4': 'listening',
  'B-7-2:7:1': 'listening',
  'B-7-5:13:2': 'palm',
  'B-10-4:11:4': 'tired',
  'B-11:3:3': 'tired',
  'B-12-1:3:6': 'tired',
  'B-12-1:16:3': 'tired',
  'B-13:28:0': 'palm',
};

export function variantForBeat(key: string, beat: Beat, scene: Scene): ActorVariant {
  if (scene.script === 'shenci') {
    if (ACTOR_VARIANTS[key]?.summit && /^shenci-m-4-[45]$/.test(scene.id)) return 'summit';
    if (key === 'shen' && beat.background.startsWith('bedroom')) return 'home';
    if (key === 'shen' && (beat.background.startsWith('classroom') || ['0-2','0-3','0-5','0-9','0-11'].includes(scene.sourceId ?? ''))) return 'school';
    if (key === 'tang' && scene.id === 'shenci-d-0-2') return 'dining';
  }
  if (key === 'linyue' && scene.id === 'modern-o-5-4') return 'trail';
  if (key === 'shuibian') return SHUIBIAN_POSES[scene.id] ?? 'default';
  if (key === 'king') return KING_RAISED.has(scene.id) ? 'raise' : 'default';
  if (ACTOR_VARIANTS[key]?.summit && /^modern-o-5-[4-7]$/.test(scene.id)) return 'summit';
  if (key === 'mi') return POSE_BEATS[beat.id] ?? 'default';
  if (key === 'shen') {
    if (scene.id === '0-1' || scene.id === '终-5' || (scene.id === '终-4' && beat.background.startsWith('bedroom'))) return 'home';
    if (['0-2', '0-4', '0-7', '0-10', '0-11', '终-2', '终-3'].includes(scene.id) || beat.background.startsWith('classroom')) return 'school';
  }
  if (key === 'tang' && ['0-2', '终-5'].includes(scene.id)) return 'dining';
  if (key === 'xu' && ['B-11', 'B-12-1', 'B-12-2', 'A-E2-4'].includes(scene.id)) return 'winter';
  return 'default';
}

export function actorPortraitName(actor: { character: { key: string }; variant: ActorVariant; expression: Expression }, expression = actor.expression): string {
  const { key } = actor.character;
  const delivered = ACTOR_VARIANTS[key]?.[actor.variant];
  if (!delivered) return portraitNameFor(key, expression);
  const selected = delivered.includes(expression) ? expression : 'default';
  return `portrait-${key}-${actor.variant}${selected === 'default' ? '' : `-${selected}`}`;
}

export function actorPortraitCandidates(actor: Parameters<typeof actorPortraitName>[0]): string[] {
  return [...new Set([actorPortraitName(actor), actorPortraitName(actor, 'default'), portraitNameFor(actor.character.key, actor.expression), portraitNameFor(actor.character.key)])];
}
