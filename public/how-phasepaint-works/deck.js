/* global WebAssembly, fetch, document, matchMedia, performance, clearTimeout, cancelAnimationFrame, setTimeout, requestAnimationFrame, ImageData, Blob, Response, DecompressionStream, console, addEventListener */

// The same Blood index, event evaluator and ordered span renderer as Wayland.
// Copy the verified program into a private instance. Copy RGBA and event names out.
function sample(t){
  if(Number.isSafeInteger(t))t=BigInt(t)
  if(typeof t!=='bigint'||t<0n||t>0xffffffffffffffffn)throw RangeError('Expected unsigned 64-bit sample')
  return t
}

function integer(value,slot){
  if(typeof value==='bigint')return value
  if(Number.isSafeInteger(value))return BigInt(value)
  throw TypeError(`Clock ${slot} requires BigInt or safe integer components`)
}

function encode(ratios,clocks){
  if(!Array.isArray(ratios)||ratios.length!==clocks)
    throw RangeError(`Expected ${clocks} phase pairs in clock order`)
  const words=new Uint32Array(2*clocks)
  for(let i=0;i<clocks;i++){
    const pair=ratios[i]
    if(!Array.isArray(pair)||pair.length!==2)throw TypeError(`Clock ${i} requires [numerator, denominator]`)
    let n=integer(pair[0],i),d=integer(pair[1],i)
    if(d<=0n)throw RangeError(`Clock ${i} denominator must be positive`)
    n%=d
    if(n<0n)n+=d
    if(d>0xffffffffn){
      let a=n,b=d
      while(b)[a,b]=[b,a%b]
      n/=a
      d/=a
      if(d>0xffffffffn)throw RangeError(`Clock ${i} denominator exceeds u32 after reduction`)
    }
    words[2*i]=Number(n)
    words[2*i+1]=Number(d)
  }
  return words
}

export async function openProgram(wasmBytes,decoded){
  if(!(decoded instanceof Uint8Array)||decoded.length<32||decoded.length%4||decoded.length>33554432)
    throw Error('Invalid LFB1 byte length')
  const {instance}=await WebAssembly.instantiate(wasmBytes)
  const e=instance.exports
  e.__wasm_call_ctors?.()
  const words=decoded.length/4
  // Reserve aligned space for the index, one event mask and up to 64 pairs.
  const aligned=Math.ceil(decoded.length/8)*8
  const base=e.memory.grow(Math.ceil((aligned+129*8+8+64*8)/65536))*65536
  const table=base+aligned
  new Uint8Array(e.memory.buffer,base,decoded.length).set(decoded)
  if(!e.program_index(base,words,table,129))throw Error('Invalid LFB1 program')
  const data=new Uint32Array(e.memory.buffer,base,words)
  const [,width,height,hz,clocks,,eventCount]=data
  const names=Array.from({length:eventCount},(_,i)=>{
    const at=8+3*clocks+54*i+5
    return String.fromCharCode(...data.subarray(at+1,at+1+data[at]))
  })
  const mask=table+129*8,inputs=mask+8
  const area=width*height
  const pixels=e.memory.grow(Math.ceil(area/16384))*65536
  const rgba=new Uint8ClampedArray(area*4)
  const bytes=new Uint8ClampedArray(e.memory.buffer,pixels,area*4)
  const phases=new Uint32Array(e.memory.buffer,inputs,2*clocks)
  const result=new BigUint64Array(e.memory.buffer,mask,1)
  // Layer offsets are validated by the Blood index. Slot zero is the
  // background. A palette may replace ink for one draw, including on LFD1.
  const header=new Uint32Array(e.memory.buffer,base,words)
  const offsets=new BigUint64Array(e.memory.buffer,table,header[5])
  const addresses=[7,...Array.from(offsets,Number)]
  const palette=Object.freeze(addresses.map(i=>header[i]))
  // Describe the verified order, including empty layers. Never expose the live table.
  const layers=Object.freeze(addresses.slice(1).map(at=>Object.freeze({
    clock:header[at+1]===64?null:header[at+1],poses:header[at+2]
  })))
  const schedule=Object.freeze(Array.from({length:clocks},(_,i)=>
    Object.freeze(Array.from(header.subarray(8+i*3,11+i*3)))))
  const apply=inks=>{for(let i=0;i<addresses.length;i++)header[addresses[i]]=inks[i]}
  const active=bits=>names.filter((_,i)=>bits&(1n<<BigInt(i)))
  return Object.freeze({width,height,hz,clockCount:clocks,palette,layers,schedule,
    copyProgram(){return new Uint8Array(e.memory.buffer,base,decoded.length).slice()},
    draw(t){
      if(!e.program_draw(base,words,table,129,pixels,area,sample(t)))throw Error('Drawing failed')
      rgba.set(bytes)
      return rgba
    },
    events(t){
      return active(e.program_events(base,words,sample(t)))
    },
    drawPhases(ratios,inks){
      phases.set(encode(ratios,clocks))
      if(inks!==undefined){
        if(!Array.isArray(inks)||inks.length!==palette.length)throw Error('Expected one opaque ink per palette entry')
        inks=Array.from(inks)
        if(inks.some(c=>!Number.isInteger(c)||c<0xff000000||c>0xffffffff))throw Error('Invalid opaque ink')
      }
      try{
        if(inks)apply(inks)
        if(!e.program_draw_phases(base,words,table,129,pixels,area,inputs,phases.length))throw Error('Invalid phase vector')
        rgba.set(bytes)
        return rgba
      }finally{if(inks)apply(palette)}
    },
    // Let a host hold just one input without parsing the pack or doing its own
    // phase arithmetic. Use this instance's Blood kernel, also for large seeks.
    phasesAt(t){
      const separate=Array.isArray(t)
      if(separate&&t.length!==clocks)throw RangeError('Expected one sample per clock')
      if(!separate)t=sample(t)
      return schedule.map(([d,step,offset],i)=>[
        e.phase(separate?sample(t[i]):t,d,step,offset)>>>0,d
      ])
    },
    eventsAtPhases(ratios){
      phases.set(encode(ratios,clocks))
      if(!e.program_events_phases(base,words,inputs,phases.length,mask,1))throw Error('Invalid phase vector')
      return active(result[0])
    }
  })
}


async function localAsset(path){
  const res=await fetch(path,{credentials:'same-origin'})
  if(!res.ok)throw Error('Asset unavailable '+path)
  return new Uint8Array(await res.arrayBuffer())
}
const book={"engine":"life.wasm","slides":[{"id":1,"title":"Phasepaint","body":"Phasepaint lets you make a picture whose parts can still be controlled after publication. This mill has an eight-second turn and a three-second ripple. Hold either clock and the other keeps going.","clocks":["Sails","Water"],"seconds":11,"layers":54,"bytes":1070996,"pack":"slide-1.qfp.gz"},{"id":2,"title":"What moves together?","body":"The shore is a still layer. The four sails share one phase, so the rotor turns as a unit. The highlights on the water use a second phase. The player draws the layers in order.","clocks":["Sails","Water"],"seconds":14,"layers":63,"bytes":1056516,"pack":"slide-2.qfp.gz"},{"id":3,"title":"From pixels to a presentation","body":"Rillpaint edits indexed pixels, masks and colours. Phasepaint Studio directs motion and composition. Phasepaint Present gives a reader or speaker control over an explanation. The tools have distinct source formats and workflows.","clocks":["Palette","Sails","Cue"],"seconds":16,"layers":64,"bytes":609199,"pack":"slide-3.qfp.gz"},{"id":4,"title":"What goes into a scene file?","body":"A compiler groups neighbouring pixels of the same ink into horizontal runs. A pose points to its runs. A layer identifies the ink and the clock that selects its pose. The LFB1 program also carries the drawing order and clock schedules.","clocks":["Scan line","Transfer"],"seconds":15,"layers":36,"bytes":173003,"pack":"slide-4.qfp.gz"},{"id":5,"title":"Inside Phaseblood","body":"The host supplies time or an input for each clock. Phaseblood is the engine written in Blood. Its Lifeblood timing core selects poses and active events from clock positions. The engine paints in layer order and can report active events. The host displays the pixels.","clocks":["Signal","Sails","Water"],"seconds":17,"layers":58,"bytes":364846,"pack":"slide-5.qfp.gz"},{"id":6,"title":"How Lifeblood chooses a pose","body":"A phase is a fraction of a turn. The pose index is the whole part of phase × pose count, starting at zero. At sample 288, two seconds at 144 samples per second, the sails use pose 16 of 64. The water uses pose 8 of 12.","clocks":["Sails","Water"],"seconds":17,"layers":56,"bytes":529518,"pack":"slide-6.qfp.gz"},{"id":7,"driver":"sail-gesture","title":"Who controls the sails?","body":"The host can supply a phase directly. This eight-second example advances the sails, holds them, then reverses them. It leaves the three-second water clock alone. Here the host converts a point on the plotted path into a phase for the sails.","clocks":["Sail input","Water"],"seconds":16,"layers":56,"bytes":1008527,"pack":"slide-7.qfp.gz"},{"id":8,"title":"One scene, several hosts","body":"The Phasepaint SDK lets a web article use the same scene as a talk. Phasepaint Player can open that LFB1 program on Wayland. The host chooses the clock inputs, controls and display size. The artwork carries the poses.","clocks":["Sails","Water","Delivery"],"seconds":15,"layers":54,"bytes":745355,"pack":"slide-8.qfp.gz"},{"id":9,"title":"The deck is a set of paintings","body":"Each of the nine slides is a 1280 × 720 Phasepaint program. A single WebAssembly module paints the letters, diagrams and moving parts. The HTML host controls navigation and time. Stay on this slide, then hold the sails while the water runs.","clocks":["Sails","Water","Guide"],"seconds":14,"layers":55,"bytes":509807,"pack":"slide-9.qfp.gz"}]}
const $=id=>document.getElementById(id)
const icon=name=>'<svg aria-hidden="true"><use href="#ico-'+name+'"/></svg>'
const pad=n=>String(n).padStart(2,'0')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const stage=$('stage'),ctx=stage.getContext('2d',{alpha:false})
const slides=book.slides, total=slides.length
const hidden=()=>document.hidden||$('index').open||$('detail').open||lost
let engine, scene, cue=0, requested=0, loading=true, version=0, nextProgram=null
let paused=motion.matches, stay=motion.matches, lost=false, panel=false
let triedSails=false
let shown=null
let tracks=[],elapsed=0,stamp=performance.now(),timer=0,frame=0,lastPose=''
const markers=[],choices=[]
for(const [i,s] of slides.entries()){
  const b=document.createElement('button'),entry=document.createElement('button')
  b.title=pad(i+1)+' · '+s.title
  b.setAttribute('aria-label',b.title)
  b.onclick=()=>go(i)
  const n=document.createElement('span')
  n.textContent=pad(i+1)
  entry.append(n,s.title)
  entry.onclick=()=>{$('index').close();go(i)}
  markers.push(b)
  choices.push(entry)
  $('progress').append(b)
  $('indexItems').append(entry)
}
function updateButtons(){
  $('stay').innerHTML=stay?icon('tour')+'Resume tour':icon('stay')+'Stay on slide'
  $('pause').innerHTML=paused?icon('play')+'Play motion':icon('pause')+'Pause motion'
  $('stay').classList.toggle('on',stay)
  $('pause').classList.toggle('on',paused)
  updateMillCue()
}
function updateMillCue(){
  const visible=slides[cue].id===2&&!loading
  $('millCue').hidden=!visible
  if(!visible)return
  const [sails,water]=tracks
  const waterStill=paused||water.held
  const label=waterStill?'Play water only':sails.held?'Start the sails':'Stop the sails'
  const hint=waterStill?'Keep the sails still.':sails.held?'Water keeps moving.':'Watch the water.'
  $('sailDemo').innerHTML=icon(waterStill||sails.held?'play':'pause')+label
  if($('waterHint').textContent!==hint)$('waterHint').textContent=hint
  $('sailDemo').classList.toggle('invite',!triedSails&&!waterStill&&!sails.held&&!panel)
}
$('sailDemo').onclick=()=>{
  if(loading||slides[cue].id!==2)return
  const [sails,water]=tracks
  if(!triedSails&&!panel)$('clockToggle').classList.toggle('invite',true)
  triedSails=true
  if(paused||water.held){
    // Play water only is an explicit opt-in when motion starts paused.
    advance()
    holdTrack(sails,true)
    edit(water,false)
  }else edit(sails,!sails.held)
}
function selectSlide(){
  const s=slides[cue]
  $('number').textContent=pad(cue+1)+' / '+pad(total)
  $('slideIndex').setAttribute('aria-label','Slide '+(cue+1)+' of '+total+'. All slides')
  $('slideTitle').textContent=s.title
  $('slideBody').textContent=s.body
  document.title=cue===0?'How Phasepaint works · Kotona':s.title+' · Phasepaint'
  $('link').href='#slide-'+(cue+1)
  if(document.location?.hash.startsWith('#slide-')&&document.defaultView)
    document.defaultView.history.replaceState(null,'',stay?'#slide-'+(cue+1):document.location.pathname+document.location.search)
  markers.forEach((b,j)=>{
    for(const node of [b,choices[j]]){
      if(j===cue)node.setAttribute('aria-current','step')
      else node.removeAttribute('aria-current')
    }
    b.style.setProperty('--part',j<cue?'100%':'0%')
  })
}
function resizePanel(){
  if(panel)$('deck').style.setProperty('--drawer-height',$('clockPanel').offsetHeight+'px')
}
function setPanel(value){
  panel=value
  $('clockPanel').hidden=!panel
  $('deck').classList.toggle('open',panel)
  $('clockToggle').classList.toggle('on',panel)
  $('clockToggle').setAttribute('aria-expanded',String(panel))
  $('clockToggle').classList.toggle('invite',false)
  updateMillCue()
  resizePanel()
  draw()
}
function holdTrack(t,value){
  t.held=value
  t.el.classList.toggle('held',value)
  t.button.innerHTML=icon(value?'play':'pause')
  t.button.append(t.label)
  t.button.title=(value?'Run ':'Hold ')+t.label
  t.button.setAttribute('aria-label',t.button.title)
}
function edit(t,value,position){
  if(loading||!tracks.includes(t))return
  advance()
  stay=true
  if(!value)paused=false
  holdTrack(t,value)
  if(position!==undefined)t.sample=position
  updateButtons()
  draw()
}
function buildTracks(){
  $('tracks').replaceChildren()
  tracks=scene.schedule.slice(0,slides[cue].clocks.length).map(([period],i)=>{
    const label=slides[cue].clocks[i]||'Clock '+(i+1)
    const el=document.createElement('div'),button=document.createElement('button')
    const range=document.createElement('input'),readout=document.createElement('span')
    const sizes=Array.from(new Set(scene.layers.filter(l=>l.clock===i).map(l=>l.poses)))
    const t={el,button,range,readout,label,period,sizes,sample:0,held:false}
    el.className='item'
    button.id='track'+i
    range.id='dial'+i
    range.type='range'
    range.min='0'
    range.max=String(period-1)
    range.step='1'
    range.value='0'
    range.setAttribute('aria-label',label+' phase')
    button.onclick=()=>edit(t,!t.held)
    range.onpointerdown=()=>edit(t,true)
    range.oninput=()=>edit(t,true,range.valueAsNumber)
    holdTrack(t,false)
    el.append(button,range,readout)
    $('tracks').append(el)
    return t
  })
  $('clockToggle').hidden=!tracks.length
  resizePanel()
}
function refreshTrack(t){
  const value=Math.floor(t.sample), fraction=value/t.period
  if(t.drawn===value)return
  t.drawn=value
  t.range.value=String(value)
  t.range.style.setProperty('--pct',(100*value/Math.max(1,t.period-1))+'%')
  t.range.setAttribute('aria-valuetext',value+' of '+t.period+' samples')
  t.readout.textContent=Math.floor(100*fraction)+'%'
}
function cancel(){
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  timer=frame=0
}
function advance(){
  const now=performance.now(),dt=Math.max(0,now-stamp)
  stamp=now
  if(loading||!scene||hidden())return
  if(!stay&&!paused)elapsed+=dt
  if(!paused)for(const t of tracks)if(!t.held)t.sample=(t.sample+dt*scene.hz/1000)%t.period
}
function draw(){
  cancel()
  advance()
  if(loading||!scene||lost||document.hidden)return
  const duration=1000*slides[cue].seconds
  if(!stay&&!paused&&elapsed>=duration){go(cue+1);return}
  let delay=stay||paused?Infinity:Math.min(80,Math.max(0,duration-elapsed))
  const samples=tracks.map(t=>Math.floor(t.sample))
  const gesture=slides[cue].driver==='sail-gesture'
  if(gesture)samples.push(0)
  const phases=scene.phasesAt(samples)
  if(gesture){
    // The marker visits 128 positions. The same position drives the real sail clock.
    const j=Math.floor(128*phases[0][0]/phases[0][1])
    phases[2]=j<40?[j,64]:j<80?[5,8]:[5*(128-j),384]
  }
  shown=phases
  let signature=''
  tracks.forEach((t,i)=>{
    const [n,d]=phases[i]
    if(panel)refreshTrack(t)
    for(const count of t.sizes){
      const pose=Math.floor(n*count/d)
      signature+='.'+pose
      if(!paused&&!t.held&&count>1){
        // Update at the next visible pose. Phasepaint remains responsible for drawing it.
        const samples=scene.schedule[i][1]===1?Math.ceil((pose+1)*d/count)-n:1
        delay=Math.min(delay,1000*(samples-(t.sample%1))/scene.hz)
      }
    }
    if(panel&&!paused&&!t.held)delay=Math.min(delay,50)
  })
  if(signature!==lastPose){
    const rgba=scene.drawPhases(phases)
    ctx.putImageData(new ImageData(rgba,scene.width,scene.height),0,0)
    lastPose=signature
  }
  markers[cue].style.setProperty('--part',Math.min(100,elapsed*100/duration)+'%')
  if(!hidden()&&Number.isFinite(delay)){
    timer=setTimeout(()=>{frame=requestAnimationFrame(draw)},Math.max(0,delay-9))
  }
}
async function load(i){
  const packed=await localAsset(slides[i].pack)
  // HTTP may have already decoded the gzip envelope.
  let decoded=packed
  if(packed[0]===31&&packed[1]===139){
    const raw=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
    decoded=new Uint8Array(await new Response(raw).arrayBuffer())
  }
  const p=await openProgram(engine,decoded)
  if(p.width!==stage.width||p.height!==stage.height)throw Error('Unexpected artwork size')
  return p
}
async function go(index){
  const id=++version, i=requested=(index%total+total)%total
  loading=true
  $('millCue').hidden=true
  $('clockToggle').classList.toggle('invite',false)
  cancel()
  try{
    if(!engine)engine=await localAsset(book.engine)
    const upcoming=nextProgram?.index===i?await nextProgram.promise:null
    const program=upcoming||await load(i)
    if(id!==version)return
    scene=program
    cue=i
    elapsed=0
    lastPose=null
    selectSlide()
    buildTracks()
    loading=false
    updateButtons()
    stamp=performance.now()
    draw()
    $('poster').hidden=true
    stage.hidden=false
    $('message').hidden=true
    $('fallback').hidden=true
    $('bar').hidden=false
    resizePanel()
    const next=(i+1)%total
    nextProgram=stay?null:{index:next,promise:load(next).catch(()=>null)}
  }catch(error){
    if(id!==version)return
    console.error(error)
    $('message').textContent='Slide '+(i+1)+' did not load. Retry or read the slides below.'
    $('retry').hidden=false
    $('fallback').hidden=false
    $('message').hidden=false
  }
}
function toggleStay(){
  advance()
  stay=!stay
  if(!stay){
    paused=false
    if(document.location?.hash.startsWith('#slide-'))document.defaultView.history.replaceState(null,'',document.location.pathname+document.location.search)
  }
  updateButtons()
  draw()
}
function toggleMotion(){
  advance()
  paused=!paused
  updateButtons()
  draw()
}
function reset(){
  advance()
  for(const t of tracks){t.sample=0;holdTrack(t,false)}
  updateMillCue()
  elapsed=0
  draw()
}
function wake(){stamp=performance.now();draw()}
function show(id){
  advance()
  cancel()
  if(id==='detail'&&scene&&shown){
    $('nowTitle').textContent=pad(cue+1)+' · '+slides[cue].title
    $('frameSummary').textContent=slides[cue].body
    const eventNames=scene.eventsAtPhases(shown)
    const lines=shown.map(([n,d],i)=>{
      const name=slides[cue].clocks[i]||'Sail phase'
      const slots=[...new Set(scene.layers.filter(x=>x.clock===i).map(x=>x.poses))]
      return name+'  '+n+'/'+d+' turn  ·  '+slots.map(m=>'pose '+Math.floor(m*n/d)+' of '+m).join(', ')
    })
    lines.push('Active events  '+(eventNames.join(', ')||'none'))
    $('inspect').textContent=lines.join('\n')
  }
  $(id).showModal()
  $(id).scrollTop=0
  if(id==='index')choices[cue].focus()
}
async function full(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{$('full').hidden=true}
}
$('previous').onclick=()=>go(requested-1)
$('next').onclick=()=>go(requested+1)
$('stay').onclick=toggleStay
$('pause').onclick=toggleMotion
$('reset').onclick=reset
$('clockToggle').onclick=()=>setPanel(!panel)
$('slideIndex').onclick=()=>show('index')
$('closeIndex').onclick=()=>$('index').close()
$('about').onclick=()=>show('detail')
$('closeAbout').onclick=()=>$('detail').close()
$('index').onclose=$('detail').onclose=wake
$('restart').onclick=()=>{
  $('index').close()
  paused=stay=false
  if(panel)setPanel(false)
  go(0)
}
$('full').onclick=full
$('full').hidden=!document.fullscreenEnabled
document.onfullscreenchange=()=>{
  const active=!!document.fullscreenElement
  $('full').innerHTML=icon(active?'exit':'full')
  $('full').title=(active?'Exit full screen':'Full screen')+' (F)'
  $('full').setAttribute('aria-label',$('full').title)
  resizePanel()
}
document.addEventListener('visibilitychange',wake)
stage.addEventListener('contextlost',event=>{event.preventDefault();lost=true;cancel()})
stage.addEventListener('contextrestored',()=>{lastPose=null;lost=false;wake()})
addEventListener('pagehide',cancel)
addEventListener('pageshow',wake)
addEventListener('resize',resizePanel)
motion.addEventListener('change',()=>{
  if(motion.matches){advance();stay=paused=true;updateButtons();draw()}
})
addEventListener('keydown',e=>{
  if(!scene||e.altKey||e.ctrlKey||e.metaKey||$('index').open||$('detail').open)return
  if(e.key==='Escape'&&panel){setPanel(false);$('clockToggle').focus();return}
  if(e.target.matches('input,textarea,select'))return
  const key=e.key.toLowerCase()
  if(key===' '&&e.target.closest('button,a,summary'))return
  const actions={
    arrowleft:()=>go(requested-1),pageup:()=>go(requested-1),
    arrowright:()=>go(requested+1),pagedown:()=>go(requested+1),
    home:()=>go(0),end:()=>go(total-1),
    ' ':toggleMotion,s:toggleStay,c:()=>setPanel(!panel),i:()=>show('index'),
    '?':()=>show('detail'),f:full
  }
  if(Object.hasOwn(actions,key)){e.preventDefault();actions[key]()}
})
let startTouch=null
stage.addEventListener('touchstart',e=>{
  startTouch=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null
},{passive:true})
stage.addEventListener('touchend',e=>{
  if(!startTouch)return
  const [x,y]=startTouch
  startTouch=null
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
  if(Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(dy))go(requested+(dx<0?1:-1))
},{passive:true})
$('retry').onclick=()=>go(requested)
function route(){
  const m=/^#slide-([1-9])$/.exec(document.location?.hash||'')
  if(m)stay=true
  return go(m?Number(m[1])-1:0)
}
$('link').onclick=()=>{
  stay=true
  updateButtons()
  $('detail').close()
}
addEventListener('hashchange',()=>{if($('detail').open)$('detail').close();route()})
await route()
