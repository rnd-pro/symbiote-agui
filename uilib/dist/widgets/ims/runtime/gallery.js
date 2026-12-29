import{a as u}from"../../../shared/chunk-Y7YQ6LTQ.js";import"../../../shared/chunk-FIXFJJZN.js";import{b as d}from"../../../shared/chunk-V3RF6QZI.js";import{b as p,c as n,g as m}from"../../../shared/chunk-ZK6XE2RZ.js";import{a as c}from"../../../shared/chunk-5EXPQWQW.js";import{c as r}from"../../../shared/chunk-PMKLQITK.js";import"../../../shared/chunk-YAV5K6ZN.js";import"../../../shared/chunk-E5A4L2DT.js";import"../../../shared/chunk-2UO2CH22.js";import{b as a}from"../../../shared/chunk-XT62HS7X.js";import"../../../shared/chunk-SZQWLJXH.js";import"../../../shared/chunk-5MBVAKBQ.js";import"../../../shared/chunk-6BN42W2R.js";var s=class extends c{init$={autoplayIcon:"play"};initCallback(){this.sub("^autoplay",t=>{this.$.autoplayIcon=t?"pause":"play"})}};s.rootStyles=r`
ims-gallery-toolbar {
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: var(--ims-toolbar-gap, 5px);
  background-color: var(--ims-toolbar-bg, rgba(0, 0, 0, 0.3));
  backdrop-filter: blur(4px);
  color: var(--color-fg, #fff);
  padding: var(--ims-toolbar-padding, 5px);
  z-index: 10000;
  left: 50%;
  transform: translateX(-50%);
  bottom: var(--ims-toolbar-bottom, 10px);
  border-radius: var(--ims-toolbar-radius, 22px);
  transition: var(--ims-transition, 0.5s);

  &:hover {
    background-color: var(--ims-toolbar-bg-hover, rgba(0, 0, 0, 0.6));
    box-shadow: var(--ims-toolbar-shadow, 0 2px 4px rgba(0, 0, 0, 0.2));
  }

  [counter] {
    font-size: 12px;
    padding: 0 6px;
    opacity: 0.8;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
}
`;s.template=a`
<ims-button ${{onclick:"^onPrev","@disabled":"^prevDisabled"}} icon="left"></ims-button>
<span counter>{{^currentDisplay}} / {{^total}}</span>
<ims-button ${{onclick:"^onNext","@disabled":"^nextDisabled"}} icon="right"></ims-button>
<ims-button ${{onclick:"^toggleAutoplay","@icon":"autoplayIcon"}}></ims-button>
<ims-button ${{onclick:"^onFs","@icon":`${n}/fsStateIcon`,"@hidden":`${n}/fsHideUnsupported`}}></ims-button>
`;s.reg("ims-gallery-toolbar");var g=a`
<canvas ref="canvas"></canvas>
<ims-progress-bar></ims-progress-bar>
<ims-gallery-toolbar ref="toolbar"></ims-gallery-toolbar>
<slot></slot>
`;var b=r`
  :host {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
    max-height: 100vh;
    width: 100%;
    max-width: 100vw;
    background-repeat: no-repeat;
    background-position: center center;
    background-size: contain;
    user-select: none;
    overflow: hidden;
    background-color: var(--color-bg);
    color: var(--color-fg);
  }
  
  :host([no-ui]) {
    ims-gallery-toolbar {
      display: none;
    }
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

  canvas {
    box-sizing: border-box;
    height: 100%;
    width: 100%;
    object-fit: contain;
  }
`;var o=class{imsType="gallery";version=p;hideUi=!1;urlTemplate="";variants=[];maxVariantName="";dispatchEvents=!1;transitionDuration=300;autoplayInterval=3e3;loop=!0;captions=[];cdnIdList=[];srcList=[];constructor(t={}){Object.assign(this,t)}};var e=class extends m{dataClass=o;init$={current:0,currentDisplay:1,total:0,caption:"",autoplay:!1,prevDisabled:!1,nextDisabled:!1,onNext:()=>{this.next()},onPrev:()=>{this.prev()},toggleAutoplay:()=>{this.toggleAutoplay()}};#t=[];#s=1;#a=-1;#n=0;#h=0;#e=-1;#i=0;#r=()=>{if(!this.#t.length)return;let t=this.#t[this.$.current];if(!(!t||!t.complete)){if(this.canvas.width!==t.width&&(this.canvas.width=t.width),this.canvas.height!==t.height&&(this.canvas.height=t.height),this.ctx2d.clearRect(0,0,this.canvas.width,this.canvas.height),this.#s<1&&this.#a>=0){let i=this.#t[this.#a];i&&i.complete&&(this.ctx2d.globalAlpha=1-this.#s,this.ctx2d.drawImage(i,0,0,t.width,t.height)),this.ctx2d.globalAlpha=this.#s,this.ctx2d.drawImage(t,0,0,t.width,t.height),this.ctx2d.globalAlpha=1}else this.ctx2d.drawImage(t,0,0,t.width,t.height);this.onRender()}};#u(t,i){this.#i&&(cancelAnimationFrame(this.#i),this.#i=0),this.#a=t,this.#s=0;let f=this.srcData.transitionDuration||300,v=performance.now(),l=x=>{this.#s=Math.min(1,(x-v)/f),this.#r(),this.#s<1?this.#i=requestAnimationFrame(l):(this.#a=-1,this.#i=0)};this.#i=requestAnimationFrame(l)}#o=new u;#l(){this.#o.read(this.#t,this.srcData.srcList,(t,i)=>{this.$.progress=t,i===this.$.current&&this.#r()})}#c=t=>{this.#h=t.touches[0].clientX};#p=t=>{let i=t.changedTouches[0].clientX-this.#h;Math.abs(i)>50&&(i<0?this.next():this.prev())};startAutoplay(){this.stopAutoplay(),this.$.autoplay=!0;let t=this.srcData.autoplayInterval||3e3;this.#n=window.setInterval(()=>{if(!this.srcData.loop&&this.$.current>=this.#t.length-1){this.stopAutoplay();return}this.next()},t)}stopAutoplay(){this.$.autoplay=!1,clearInterval(this.#n)}toggleAutoplay(){this.$.autoplay?this.stopAutoplay():this.startAutoplay()}init(){this.stopAutoplay(),this.#o.clear(),this.#e=-1,this.$.current=0,this.$.progress=0,this.$.total=this.srcData.srcList.length,this.#l(),this.#m(),this.canvas.addEventListener("touchstart",this.#c,{passive:!0}),this.canvas.addEventListener("touchend",this.#p)}#m(){if(!this.srcData?.imsType)return;let t=this.srcData.captions,i=t&&t[this.$.current]||"";this.$.caption=i,this.title=i,this.$.currentDisplay=this.$.current+1,this.srcData.loop?(this.$.prevDisabled=!1,this.$.nextDisabled=!1):(this.$.prevDisabled=this.$.current===0,this.$.nextDisabled=this.$.current>=this.#t.length-1)}onResize(){super.onResize(),this.#l()}renderCallback(){this.sub("current",t=>{this.#m(),this.#e>=0&&this.#e!==t?this.#u(this.#e,t):this.#r(),this.#e=t})}get hotspotState(){return{image:this.$.current}}get pictureRect(){let t=this.#t[this.$.current];return t?d(this.canvas,t):null}goTo(t){let i=this.#t.length-1;this.$.current=Math.max(0,Math.min(t,i))}next(){this.$.current<this.#t.length-1?this.$.current++:this.srcData.loop&&(this.$.current=0)}prev(){this.$.current>0?this.$.current--:this.srcData.loop&&(this.$.current=this.#t.length-1)}destroyCallback(){super.destroyCallback(),this.stopAutoplay(),cancelAnimationFrame(this.#i),this.#o.clear(),this.canvas.removeEventListener("touchstart",this.#c),this.canvas.removeEventListener("touchend",this.#p)}};e.template=g;e.shadowStyles=b;e.reg("ims-gallery");
