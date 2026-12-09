import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { loadStory, compileScene, enterScene, newGame, newProfile } from '../src/engine.ts';
import { SHENCI_MOTHER_VOICES, motherVoiceFor } from '../src/motherVoice.ts';

await loadStory('shenci'); await loadStory('overseas');
const profile=newProfile('shenci'), breakfast='shenci-d-0-2';
const initial=enterScene(newGame(profile),profile,breakfast);
const fork=compileScene(breakfast,profile,initial).find(x=>x.kind==='choice');
const opts=fork.choices.map(x=>x.key);
const branches=opts.map(key=>compileScene(breakfast,profile,{...initial,choices:{[fork.id]:key}}));
assert.equal(branches.filter(xs=>xs.some(x=>x.id==='shenci-d-0-2:29:0')).length,1);
for(const id of ['shenci-d-0-2:19:0','shenci-d-0-11:13:0','shenci-m-4-3:23:0','modern-o-0-1:10:0']){
 const beat=compileScene(id.split(':')[0],profile,initial).find(x=>x.id===id);assert.equal(motherVoiceFor(beat),undefined);
}
const browser=await chromium.launch({executablePath:process.env.VN_CHROMIUM_EXE||undefined});
try{
 const url=pathToFileURL(resolve(process.argv[2]??'异托邦.html')).href;
 for (const [id,voice] of Object.entries(SHENCI_MOTHER_VOICES)){
  const scene=id.split(':')[0];const state=enterScene(newGame(profile),profile,scene);const branchKey=opts[branches.findIndex(xs=>xs.some(x=>x.id===id))];
  if(branchKey)state.choices={[fork.id]:branchKey};state.beatId=id;
  const beat=compileScene(scene,profile,state).find(x=>x.id===id);assert.equal(motherVoiceFor(beat)?.file,voice.file,id);
  const context=await browser.newContext({offline:true,viewport:{width:390,height:844}});
  await context.addInitScript(({profile,state})=>{
   localStorage.setItem('heterotopia.v1.campaign','"shenci"');localStorage.setItem('heterotopia.v1.shenci-r2.autosave',JSON.stringify(state));localStorage.setItem('heterotopia.v1.shenci-r2.profile',JSON.stringify(profile));localStorage.setItem('heterotopia.v1.settings',JSON.stringify({language:'zh',muted:false,textSpeed:0,sfxVolume:65,reducedMotion:true}));
   globalThis.voiceFetches=[];const original=window.fetch;window.fetch=function(input,...args){const url=typeof input==='string'?input:input.url;for(const [k,v] of Object.entries(globalThis.__HETEROTOPIA_AUDIO__??{}))if(k.startsWith('voice-')&&url===v)globalThis.voiceFetches.push(k);return original.call(this,input,...args);};
  },{profile,state});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.getByRole('button',{name:/^续梦/}).click();
  await page.getByTestId('dialogue-text').waitFor();assert.equal(await page.getByTestId('dialogue-text').getAttribute('data-beat-id'),id);
  assert.equal(await page.locator('main').getAttribute('data-mother-speaking'), null);
  assert.ok(!(await page.evaluate(() => voiceFetches)).includes(voice.file), 'restoring does not fetch the current clip to play it');
  await page.getByRole('button',{name:/重听母亲这句/}).click();
  await page.waitForFunction(file=>voiceFetches.includes(file),voice.file);
  await page.waitForFunction(id=>document.querySelector('main')?.getAttribute('data-mother-speaking')===`dialogue:${id}`,id);
  // A different page must retire the clip, even for the 31-second recording.
  await page.waitForTimeout(265);await page.keyboard.press('Enter');
  await page.waitForFunction(id=>document.querySelector('main')?.getAttribute('data-mother-speaking')!==`dialogue:${id}`,id);
  assert.deepEqual(errors,[]);
  const requested=await page.evaluate(()=>voiceFetches);assert.equal(requested.filter(file=>file===voice.file).length,1);
  if(id==='shenci-d-0-2:5:0'){const next=SHENCI_MOTHER_VOICES['shenci-d-0-2:6:0'];await page.waitForFunction(file=>voiceFetches.includes(file),next.file);await page.waitForFunction(()=>document.querySelector('main')?.getAttribute('data-mother-speaking')==='dialogue:shenci-d-0-2:6:0');} 
  await context.close();console.log('PASS',id,voice.file);
 }
}finally{await browser.close();}
