import{a as c}from"../../../shared/chunk-R4FEYMDT.js";import{b}from"../../../shared/chunk-V3RF6QZI.js";import{b as f,f as g,g as v}from"../../../shared/chunk-JTJITXRG.js";import{a as p}from"../../../shared/chunk-5EXPQWQW.js";import{c as n}from"../../../shared/chunk-PMKLQITK.js";import"../../../shared/chunk-YAV5K6ZN.js";import"../../../shared/chunk-E5A4L2DT.js";import"../../../shared/chunk-2UO2CH22.js";import{b as a}from"../../../shared/chunk-XT62HS7X.js";import"../../../shared/chunk-SZQWLJXH.js";import"../../../shared/chunk-5MBVAKBQ.js";import"../../../shared/chunk-6BN42W2R.js";var l=class{imsType="audio";version=f;hideUi=!1;autoplay=!1;loop=!1;srcList=[];maxVariantName="";coverUrl="";waveformColor="";progressColor="";dispatchEvents=!1;constructor(t={}){Object.assign(this,t)}};var o=class extends p{};o.rootStyles=n`
ims-audio-toolbar {
  position: absolute;
  display: flex;
  align-items: center;
  gap: var(--ims-toolbar-gap, 5px);
  padding: var(--ims-toolbar-padding, 5px);
  color: var(--color-fg, #fff);
  background-color: var(--ims-toolbar-bg, rgba(0, 0, 0, 0.3));
  backdrop-filter: blur(4px);
  z-index: 10000;
  bottom: var(--ims-toolbar-bottom, 10px);
  border-radius: var(--ims-toolbar-radius, 22px);
  transition: var(--ims-transition, 0.5s);

  &:hover {
    background-color: var(--ims-toolbar-bg-hover, rgba(0, 0, 0, 0.6));
    box-shadow: var(--ims-toolbar-shadow, 0 2px 4px rgba(0, 0, 0, 0.2));
  }

  .tb-block {
    display: flex;
    align-items: center;
    gap: var(--ims-toolbar-gap, 5px);
  }

  .timer {
    font-family: var(--ims-font-mono, monospace);
    font-size: 12px;
    opacity: 0.7;
    flex: 1;
  }
}
`;o.template=a`
<ims-button ${{onclick:"^togglePlay","@icon":"^ppIcon"}}></ims-button>
<div class="timer">{{^currentTime}} / {{^totalTime}}</div>
<div class="tb-block">
  <ims-button ${{onclick:"^toggleMute","@icon":"^volIcon"}}></ims-button>
  <ims-range
    type="range"
    ${{onchange:"^onVolChange",value:"^volumeValue"}}></ims-range>
</div>
`;o.reg("ims-audio-toolbar");var x=a`
<img
  ref="cover"
  alt=""
  hidden
  ${{onload:"onCoverLoad",onerror:"onCoverError"}}>
<canvas ref="canvas"></canvas>
<ims-audio-toolbar></ims-audio-toolbar>
<slot></slot>`;var y=n`
:host {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  background-color: var(--color-bg);
  color: var(--color-fg);
  overflow: hidden;
  user-select: none;
}
canvas {
  flex: auto;
  width: 100%;
  height: 80px;
  cursor: pointer;
}
img {
  flex: auto;
  width: 100%;
  min-height: 0;
  object-fit: contain;

  &:not([hidden]) + canvas {
    position: absolute;
    bottom: 0;
  }
}
:host([no-ui]) ims-audio-toolbar {
  display: none;
}
:host([fullscreen]) {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  width: 100% !important;
  height: 100% !important;
  max-width: none !important;
  max-height: none !important;
  z-index: 999999;
}
`;var r=class extends v{dataClass=l;#t;#i;#e;#o;#r;init$={ppIcon:"play",currentTime:"00:00",totalTime:"00:00",volIcon:"unmute",volumeValue:100,togglePlay:()=>{this.togglePlay()},toggleMute:()=>{this.toggleMute()},onVolChange:t=>{if(!this.#t)return;let e=parseFloat(t.currentTarget.$.value);this.setVolume(e)},onCoverLoad:()=>{this.ref.cover.hidden=!1},onCoverError:()=>{this.#s(`Cover loading failed: ${this.srcData.coverUrl}`)}};#s(t){let e=new Error(t);this.onError(e),this.emit(g.ERROR,{error:e})}togglePlay(){this.#t&&(this.#t.paused?this.#t.play():this.#t.pause())}play(){this.#t&&this.#t.play()}pause(){this.#t&&this.#t.pause()}seek(t){this.#t&&(this.#t.currentTime=Math.max(0,Math.min(t,this.#t.duration||0)))}setVolume(t){this.#t&&(this.#t.volume=Math.max(0,Math.min(t,100))/100,this.$.volumeValue=t)}toggleMute(){this.#t&&(this.#t.muted=!this.#t.muted,this.$.volIcon=this.#t.muted?"mute":"unmute")}get hotspotState(){return{time:this.#t?.currentTime??0}}get pictureRect(){let{cover:t}=this.ref;return t?b(t,{width:t.naturalWidth,height:t.naturalHeight}):null}#l(){let{cover:t}=this.ref,{coverUrl:e}=this.srcData;t.hidden=!0,e?t.src=e:t.removeAttribute("src")}#h(t,e,i){this.#e.getFloatTimeDomainData(this.#o),t.strokeStyle=this.srcData?.waveformColor||"rgba(255, 255, 255, 0.3)",t.lineWidth=2,t.beginPath();let h=e/this.#o.length,m=0;for(let s=0;s<this.#o.length;s++){let d=(this.#o[s]+1)/2*i;s===0?t.moveTo(m,d):t.lineTo(m,d),m+=h}t.stroke()}#a=()=>{if(!this.canvas)return;let t=this.ctx2d,e=this.canvas.width,i=this.canvas.height;if(t.clearRect(0,0,e,i),this.#e&&this.#h(t,e,i),this.#t?.duration){let h=this.#t.currentTime/this.#t.duration;t.fillStyle=this.srcData?.progressColor||"rgba(79, 195, 247, 0.5)",t.fillRect(0,0,e*h,i)}this.onRender(),this.#r=requestAnimationFrame(this.#a)};#m(){if(this.#i||!this.#t.crossOrigin)return;this.#i=new AudioContext,this.#e=this.#i.createAnalyser(),this.#e.fftSize=2048,this.#o=new Float32Array(this.#e.frequencyBinCount),this.#i.createMediaElementSource(this.#t).connect(this.#e),this.#e.connect(this.#i.destination)}#c=t=>{if(!this.#t?.duration)return;let e=this.canvas.getBoundingClientRect(),i=(t.clientX-e.left)/e.width;this.#t.currentTime=i*this.#t.duration};init(){this.#n(),this.#l();let t=this.srcData.srcList?.[0];if(!t)return;let e=new Audio;this.#t=e,e.crossOrigin="anonymous",e.autoplay=!!this.srcData.autoplay,e.loop=this.srcData.loop||!1,e.addEventListener("error",()=>{if(e===this.#t){if(e.crossOrigin){e.crossOrigin=null,e.src=t;return}this.#s(`Audio loading failed: ${t}`)}}),e.addEventListener("loadedmetadata",()=>{this.$.totalTime=c(e.duration),this.$.progress=100}),e.addEventListener("timeupdate",()=>{this.$.currentTime=c(e.currentTime)}),e.addEventListener("play",()=>{this.$.ppIcon="pause",this.#m(),cancelAnimationFrame(this.#r),this.#a()});for(let i of["pause","ended"])e.addEventListener(i,()=>{this.$.ppIcon="play",cancelAnimationFrame(this.#r)});e.src=t,this.canvas.addEventListener("click",this.#c),this.canvas.width=this.rect.width,this.canvas.height=80}onResize=()=>{super.onResize(),this.canvas&&(this.canvas.width=this.rect.width)};#n(){cancelAnimationFrame(this.#r),this.#t?.pause(),this.#t=null,this.#i?.close(),this.#i=null,this.#e=null}destroyCallback(){super.destroyCallback(),this.#n()}};r.shadowStyles=y;r.template=x;r.reg("ims-audio");
