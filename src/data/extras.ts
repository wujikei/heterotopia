import type { Character } from '../types';

export const EXTRAS: Character[] = [
  { key: 'mother', name: '母亲', subtitle: '饭还热着', description: '沈辞的母亲。早晨隔门叫他起床，洗校服、夹面、叮嘱分科，也会把新添的一双筷子摆上桌。', quote: '烫，等会儿再喝。', first: '0-1', color: '#d4b99b' },
  { key: 'gouzi', name: '狗子', subtitle: '河滩上的少年', description: '巫村少年。曾在河边学戌说话，也在老觋让他掌灯时，跟着走向竹林。', quote: '怎么，神把你退回来了？', first: '1-3', color: '#b5ad8e' },
  { key: 'zhou', name: '周老师', subtitle: '黑板边的归字', description: '高一七班的老师。她在课堂里讲楚地巫祭与乘风来去的人，粉笔敲在“归”字边上。', quote: '讲到哪儿了？', first: '0-4', color: '#b9c8c3' },
  { key: 'daoist', name: '道士', subtitle: '校门外的螺丝', description: '常在学校附近出现的邋遢道士。收拾螺丝、留心古图，衣摆沾着湿泥。', quote: '小友，气色不好啊。', first: '0-6', color: '#b9b6aa' },
  { key: 'aheng', name: '阿蘅', subtitle: '山里的采药人', description: '山中采药人。背篓比肩宽，裤腿沾泥，腰边系红果；为路过的孩子诊看伤病，又捎上一把别人托求的山茶种。', quote: '走到我跟前，还跟我省字。', first: 'B-8', color: '#b5bda2' },
  { key: 'shuibian', name: '水边的人', subtitle: '走两步，停一停', description: '很高，很瘦，穿一身破衣，在河岸上走两步停一停。湿衣摆像在滴水，地上却不留痕。只在主角能看见的地方出现。', quote: '焉有石林？何兽能言？', first: '1-10', color: '#aab6b0' },
  { key: 'king', name: '王', subtitle: '漆案上的橘子', description: '当朝楚王。宴上剥橘的手很稳，抬眼的时候整个席面都会静下来。', quote: '寡人问你。', first: 'A-4', color: '#c9a48a' },
  { key: 'lingyin', name: '令尹', subtitle: '笑过之后', description: '楚国令尹。深紫宴服，双手拢在袖中，笑起来恰到好处。笑完要变脸的时候，也不会先咳嗽一声。', quote: '老臣不敢。', first: 'C-1a', color: '#b99bb0' },
  { key: 'taizhu', name: '太祝', subtitle: '收蓍草的人', description: '楚国太祝。掌祭祀与卜问，捧蓍草与龟甲，眼总垂着。收东西的次序一丝不乱。', quote: '兆在东南。', first: 'C-1a', color: '#a9b5b2' },
  { key: 'general', name: '老将', subtitle: '旧甲清水', description: '楚国老将。甲片暗了、铜扣生了绿锈，剑未出鞘就横捧在手里。话少，问一句答半句。', quote: '兵，不是这么用的。', first: 'C-1a', color: '#ab9c8b' },
  { key: 'clear', name: '老臣', subtitle: '一杯冷茶', description: '楚国清流老臣。粗布深衣洗得发白，不佩玉不系金，待客只用一只素陶盏。', quote: '茶凉了。', first: 'C-1a', color: '#b5b0a2' },
];

// Only reviewed exports may enter this register. Unknown or undelivered
// characters keep the existing empty stage; no invented silhouette is shown.
export const AVAILABLE_EXTRAS = new Set(EXTRAS.map(character => character.key));
export function extraFor(name: string): Character | undefined {
  // Script tags carry stage directions after a middle dot (王·骤怒, 王·起身，撞翻暖炉).
  const bare = name.split('·')[0].trim();
  const aliased = bare === '邋遢道士' ? '道士'
    : bare === '屈原' || bare === '文人' ? '水边的人'
    : bare === '当朝王' ? '王'
    : bare;
  return EXTRAS.find(character => AVAILABLE_EXTRAS.has(character.key) && aliased === character.name);
}
