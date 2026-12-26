import test from 'node:test';
import assert from 'node:assert/strict';
import {flyout,statusCard,pauseSettings,languageSettings,fitPanel} from './index.js';

test('both consumers get one accessible shell with independent main and settings views',()=>{
  for(const name of ['Earmuff','Homing']) {
    const html=flyout({name,icon:'icon',card:statusCard(),main:'<section id="main">content</section>',settings:pauseSettings()+languageSettings(name,'0.1.0','open'),gear:'gear'});
    assert.match(html,new RegExp(`aria-label="${name}"`));
    for(const id of ['current-status','views','settings','pause','gear','pause-error','language-label','github'])assert.equal(html.split(`id="${id}"`).length-1,1,id);
    assert.match(html, /^<section class="flyout"[^>]*><div class="current">/);
    assert.doesNotMatch(html, /class="header"|class="brand-icon"/);
    assert.match(html,/aria-controls="settings"/);
    assert.match(html,/aria-describedby="pause-error"/);
    assert.match(html,/role="status"/);
    assert.match(html,/data-language="zh"/);
  }
});

function panelEnvironment(t, natural) {
  const names=['document','matchMedia','ResizeObserver','requestAnimationFrame','cancelAnimationFrame'];
  const previous=names.map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]);
  t.after(()=>{for(const [name,descriptor] of previous){if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete globalThis[name];}});
  globalThis.document={body:{classList:{contains:()=>false}}};
  globalThis.matchMedia=()=>({matches:true});
  globalThis.ResizeObserver=class {observe(){}};
  globalThis.requestAnimationFrame=callback=>queueMicrotask(callback);
  globalThis.cancelAnimationFrame=()=>{};
  const views={children:[],classList:{toggle(){}}};
  const panel={style:{},dataset:{},scrollHeight:natural,querySelector:()=>({}),getBoundingClientRect(){return {height:parseFloat(this.style.height)||natural};}};
  return {querySelector:selector=>selector==='.flyout'?panel:views};
}

function animatedClock(t) {
  const prevPerf = Object.getOwnPropertyDescriptor(globalThis, 'performance');
  let now = 0, nextId = 1, pumping = false;
  const timers = new Map();
  const step = () => {
    let bestId, best;
    for (const [id, entry] of timers) if (!best || entry.at < best.at) { bestId = id; best = entry; }
    if (!best) { pumping = false; return; }
    timers.delete(bestId);
    now = best.at;
    best.fn(now);
    setImmediate(step);
  };
  const schedule = (fn, delay) => {
    const id = nextId++;
    timers.set(id, { at: now + delay, fn });
    if (!pumping) { pumping = true; setImmediate(step); }
    return id;
  };
  Object.defineProperty(globalThis, 'performance', { configurable: true, writable: true, value: { now: () => now } });
  globalThis.matchMedia = () => ({ matches: false });
  globalThis.requestAnimationFrame = callback => schedule(callback, 8);
  globalThis.cancelAnimationFrame = id => { timers.delete(id); };
  t.after(() => {
    timers.clear();
    if (prevPerf) Object.defineProperty(globalThis, 'performance', prevPerf);
    else delete globalThis.performance;
  });
  return ms => new Promise(resolve => schedule(resolve, ms));
}

test('each panel reserves its own native region before growing and settles at the visible height',async t=>{
  const first=panelEnvironment(t,180), second=panelEnvironment(t,210);
  const panel=first.querySelector('.flyout'), calls=[];
  const fit=fitPanel(first,async(_,args)=>{
    calls.push({...args,visible:panel.style.height});
    return {limit:800};
  });
  await fit();
  await fitPanel(second,async()=>({limit:800}))();
  calls.length=0;
  panel.scrollHeight=300;
  await fit();
  assert.equal(calls[0].reserve,300);
  assert.equal(calls[0].visible,'180px');
  assert.equal(calls.at(-1).settled,true);
  assert.equal(calls.at(-1).visible,'300px');
  assert.equal(second.querySelector('.flyout').style.height,'210px');
});

test('card growth keeps rendering while a native material commit is pending', async t=>{
  const root=panelEnvironment(t,180), panel=root.querySelector('.flyout');
  const entered=Promise.withResolvers(), release=Promise.withResolvers();
  let growing=false, held=false;
  const wait=animatedClock(t);
  const fit=fitPanel(root,async(_,args)=>{
    if(growing && !held && !args.reserve && !args.settled && args.height>180) {
      held=true; entered.resolve(); await release.promise;
    }
    return {limit:800,backdrop:true};
  });
  await fit();
  globalThis.document.body.classList.contains=()=>true;
  growing=true;
  panel.scrollHeight=300;
  const pending=fit();
  await entered.promise;
  const height=parseFloat(panel.style.height);
  try {
    await wait(40);
    assert.ok(parseFloat(panel.style.height)>height,'native commit latency must not stall the visible card');
  } finally {
    release.resolve();
    await pending;
  }
});

test('window fitting converges under a fractional work-area limit',async t=>{
  const root=panelEnvironment(t,900), heights=[];
  const fit=fitPanel(root,async(_,args)=>{
    heights.push(args.height);
    if(heights.length>4)throw Error('resize did not converge');
    return {limit:800.8};
  });
  await fit();
  await fit();
  assert.ok(heights.length<=3);
  assert.ok(heights.at(-1)<=800);
});

test('animated reversals keep every native brush inside the visible card', async t=>{
  const root=panelEnvironment(t,180), panel=root.querySelector('.flyout');
  const wait=animatedClock(t);
  let brush=0, presented=false;
  const style=panel.style;
  panel.style=new Proxy(style,{set(object,key,value){
    if(presented && key==='height' && value!=='auto')
      assert.ok(parseFloat(value)>=brush,`card ${value} must contain brush ${brush}`);
    object[key]=value; return true;
  }});
  const fit=fitPanel(root,async(_,args)=>{
    if(presented) assert.ok(parseFloat(panel.style.height)>=args.height,'native growth needs an already larger card');
    brush=args.height;
    await wait(12);
    return {limit:800,backdrop:true};
  });
  await fit();
  presented=true;
  globalThis.document.body.classList.contains=()=>true;
  panel.scrollHeight=350;
  const pending=fit();
  for(const height of [220,320,180]) {
    await wait(45);
    panel.scrollHeight=height;
    assert.equal(fit(),pending);
  }
  await pending;
  assert.equal(panel.style.height,'180px');
  assert.equal(brush,180);
  assert.equal(panel.dataset.backdrop,'true');
});

test('a later fit can recover after one rejected native resize',async t=>{
  const root=panelEnvironment(t,300);
  let attempts=0, applied;
  const fit=fitPanel(root,async(_, args)=>{
    if(++attempts===1)throw Error('temporarily unavailable');
    applied=args; return {limit:800};
  });
  await assert.rejects(fit(),/temporarily unavailable/);
  await fit();
  assert.equal(applied.height,300);
  assert.equal(applied.settled,true);
});
test('hidden-window fitting completes before display frames are available',async t=>{
  const root=panelEnvironment(t,300);
  globalThis.requestAnimationFrame=()=>{throw Error('Hidden webviews may suspend frame callbacks');};
  let applied;
  await fitPanel(root,async(_,args)=>{applied=args;return {limit:800};})();
  assert.equal(applied.height,300);
  assert.equal(applied.settled,true);
});
test('an unchanged open panel refreshes geometry and recovers after the work area grows',async t=>{
  const root=panelEnvironment(t,300);
  let limit=800, calls=0, applied;
  const fit=fitPanel(root,async(_,args)=>{calls++;applied=args;return {limit};});
  await fit();
  const initial=calls;
  limit=200;
  await fit(true);
  assert.ok(calls>initial,'unchanged content must still re-read native geometry');
  assert.equal(applied.height,200);
  limit=800;
  await fit(true);
  await fit(true);
  assert.equal(applied.height,300,'larger work areas must restore the natural height');
});

test('animated stable panels consume work-area limits returned by a geometry refresh',async t=>{
  const root=panelEnvironment(t,300), panel=root.querySelector('.flyout');
  animatedClock(t);
  let limit=800, scrolling=false;
  root.querySelector('#views').classList.toggle=(_,value)=>{scrolling=value;};
  const fit=fitPanel(root,async()=>({limit,backdrop:true}));
  await fit();
  globalThis.document.body.classList.contains=()=>true;
  limit=200;
  await fit(true);
  assert.equal(panel.style.maxHeight,'200px');
  assert.equal(panel.style.height,'200px');
  assert.equal(scrolling,true);
  limit=800;
  await fit(true);
  await fit();
  assert.equal(panel.style.height,'300px');
  assert.equal(scrolling,false);
});

test('a held larger reservation cannot outgrow the card after an animated reversal',async t=>{
  const root=panelEnvironment(t,180), panel=root.querySelector('.flyout');
  const wait=animatedClock(t);
  const entered=Promise.withResolvers(), release=Promise.withResolvers();
  let requestedBrush, cardAtCommit;
  const fit=fitPanel(root,async(_,args)=>{
    if(args.reserve===500) {
      requestedBrush=args.height;
      entered.resolve();
      await release.promise;
      cardAtCommit=parseFloat(panel.style.height);
    }
    await wait(12);
    return {limit:800,backdrop:true};
  });
  await fit();
  globalThis.document.body.classList.contains=()=>true;
  panel.scrollHeight=350;
  const pending=fit();
  await wait(80);
  panel.scrollHeight=500;
  assert.equal(fit(),pending);
  await entered.promise;
  panel.scrollHeight=180;
  assert.equal(fit(),pending);
  await wait(100);
  release.resolve();
  await pending;
  assert.ok(cardAtCommit>=requestedBrush,`card ${cardAtCommit} must contain pending brush ${requestedBrush}`);
  assert.equal(panel.style.height,'180px');
});
test('shrinking keeps the live material inside the DOM until its smaller clip is acknowledged', async t=>{
  const root=panelEnvironment(t,300), panel=root.querySelector('.flyout');
  const entered=Promise.withResolvers(), release=Promise.withResolvers();
  let shrinking=false;
  const fit=fitPanel(root,async(_,args)=>{
    if(shrinking && args.height===180 && !args.settled) {
      assert.equal(panel.style.height,'300px','the old card must contain the material until native clip commit');
      assert.equal(panel.dataset.backdrop,'true','material stays active during a transition');
      entered.resolve();
      await release.promise;
    }
    return {limit:800,backdrop:true};
  });
  await fit();
  shrinking=true;
  panel.scrollHeight=180;
  const pending=fit();
  const state=await Promise.race([entered.promise.then(()=> 'waiting'),pending.then(()=> 'finished')]);
  assert.equal(state,'waiting');
  assert.equal(panel.style.height,'300px');
  release.resolve();
  await pending;
  assert.equal(panel.style.height,'180px');
  assert.equal(panel.dataset.backdrop,'true');
});

test('growth reveals the card before extending its live material', async t=>{
  const root=panelEnvironment(t,180), panel=root.querySelector('.flyout');
  globalThis.document.body.classList.contains=()=>true;
  let growing=false, frames=0;
  globalThis.requestAnimationFrame=callback=>queueMicrotask(()=>{frames++;callback();});
  const fit=fitPanel(root,async(_,args)=>{
    if(growing && args.height===300 && !args.settled) {
      assert.equal(panel.style.height,'300px','card growth contains the next native brush');
      assert.ok(frames>=2,'the larger visible card must render before the native brush grows');
    }
    return {limit:800,backdrop:true};
  });
  await fit();
  growing=true;
  frames=0;
  panel.scrollHeight=300;
  await fit();
  assert.equal(panel.style.height,'300px');
  assert.equal(panel.dataset.backdrop,'true');
});

test('a target changed during settlement stays contained without losing material', async t=>{
  const root=panelEnvironment(t,300), panel=root.querySelector('.flyout');
  const settling=Promise.withResolvers(), resume=Promise.withResolvers(), calls=[];
  let held=false;
  const fit=fitPanel(root,async(_,args)=>{
    calls.push({args,domHeight:panel.style.height});
    if(args.settled && !held) {held=true;settling.resolve();await resume.promise;}
    if(args.height===180 && !args.settled)
      assert.equal(panel.style.height,'300px','retargeted shrink waits for the smaller clip');
    return {limit:800,backdrop:true};
  });
  const pending=fit();
  await settling.promise;
  panel.scrollHeight=180;
  assert.equal(fit(),pending,'a new target shares the pending resize loop');
  resume.resolve();
  await pending;
  assert.deepEqual(calls.filter(({args})=>args.settled).map(({args})=>args.height),[300,180]);
  assert.equal(panel.style.height,'180px');
  assert.equal(panel.dataset.backdrop,'true');
});
