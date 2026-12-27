import{a as L}from"../../../shared/chunk-Y7YQ6LTQ.js";import"../../../shared/chunk-FIXFJJZN.js";import{a as v}from"../../../shared/chunk-V3RF6QZI.js";import{b as w,c as f,g as I}from"../../../shared/chunk-FMWMCEVD.js";import{a as y}from"../../../shared/chunk-5EXPQWQW.js";import{c as g}from"../../../shared/chunk-PMKLQITK.js";import"../../../shared/chunk-YAV5K6ZN.js";import"../../../shared/chunk-E5A4L2DT.js";import"../../../shared/chunk-2UO2CH22.js";import{b as d}from"../../../shared/chunk-XT62HS7X.js";import"../../../shared/chunk-SZQWLJXH.js";import"../../../shared/chunk-5MBVAKBQ.js";import"../../../shared/chunk-6BN42W2R.js";var E=g`
  :host {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
    color: var(--color-fg);
    background-color: var(--color-bg);
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center center;
    overflow: hidden;
    box-sizing: border-box;

    canvas {
      max-height: 100%;
      max-width: 100%;
      cursor: grab;

      &:active {
        cursor: grabbing;
      }

      &[layer] {
        position: absolute;
        inset: 0;
        margin: auto;

        ~ canvas:not([layer]) {
          position: relative;
        }
      }
    }

    div[slider] {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 50%;
      width: 1px;
      background-color: var(--color-slider, rgba(0, 0, 0, .2));
      pointer-events: none;
    }
  }

  :host([vertical]) div[slider] {
    top: 50%;
    bottom: auto;
    left: 0;
    right: 0;
    width: auto;
    height: 1px;
  }

  :host([no-ui]) ims-diff-toolbar {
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

`;var n=class extends y{init$={modeIcon:"layers",orientIcon:"diff_horizontal",animIcon:"play",filterIcon:"blur_off"};initCallback(){this.sub("^mode",t=>{this.$.modeIcon=t==="onion"?"layers":"compare"}),this.sub("^animating",t=>{this.$.animIcon=t?"pause":"play"}),this.sub("^filtersOn",t=>{this.$.filterIcon=t?"blur_off":"blur"})}};n.rootStyles=g`
ims-diff-toolbar {
  position: absolute;
  display: inline-flex;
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

  [pair-nav] {
    display: contents;
    &[hidden] {
      display: none;
    }
  }

  ims-button[is-vertical] {
    transform: rotate(90deg);
  }
}
`;n.template=d`
<ims-button ${{onclick:"^toggleMode","@icon":"modeIcon"}}></ims-button>
<ims-button ${{onclick:"^toggleOrientation","@icon":"orientIcon","@is-vertical":"^isVertical"}}></ims-button>
<ims-button ${{onclick:"^toggleAnimate","@icon":"animIcon"}}></ims-button>
<ims-button ${{onclick:"^toggleFilters","@icon":"filterIcon","@hidden":"!^hasFilters"}}></ims-button>
<span pair-nav ${{"@hidden":"!^hasPairs"}}>
  <ims-button icon="left" ${{onclick:"^prevPair"}}></ims-button>
  <ims-button icon="right" ${{onclick:"^nextPair"}}></ims-button>
</span>
<ims-button ${{onclick:"^onFs","@icon":`${f}/fsStateIcon`,"@hidden":`${f}/fsHideUnsupported`}}></ims-button>
`;n.reg("ims-diff-toolbar");var F=d`
<div slider ref="slider"></div>
<canvas ref="canvas"></canvas>
<ims-progress-bar></ims-progress-bar>
<ims-diff-toolbar></ims-diff-toolbar>
<slot></slot>
`;var p=class{imsType="diff";version=w;hideUi=!1;urlTemplate="";variants=[];dispatchEvents=!1;startPosition=50;maxVariantName="";mode="slider";orientation="horizontal";animateSpeed=2e3;cdnIdList=[];srcList=[];filters=[];constructor(t={}){Object.assign(this,t)}};var c=class extends I{dataClass=p;#s=[];init$={mode:"slider",hasPairs:!1,animating:!1,isVertical:!1,hasFilters:!1,filtersOn:!1,toggleFilters:()=>{this.toggleFilters()},toggleMode:()=>{this.toggleMode()},toggleOrientation:()=>{this.toggleOrientation()},toggleAnimate:()=>{this.toggleAnimate()},prevPair:()=>{this.#i>0&&this.goTo(this.#i-1)},nextPair:()=>{let t=Math.max(0,this.#s.length-2);this.#i<t&&this.goTo(this.#i+1)}};#i=0;#t=.5;#l=0;#c=new L;#m(){this.#c.read(this.#s,this.srcData.srcList,t=>{this.$.progress=t,t===100&&this.#f()})}onResize(){super.onResize(),this.#m()}init(){this.stopAnimate(),this.#c.clear(),this.#i=0,this.$.progress=0,this.$.mode=this.srcData.mode||"slider",this.$.isVertical=this.srcData.orientation==="vertical",this.#t=(this.srcData.startPosition??50)/100,this.$.hasPairs=this.srcData.srcList.length>2,this.$.hasFilters=!!this.srcData.filters?.some(Boolean),this.$.filtersOn=this.$.hasFilters,this.toggleAttribute("vertical",this.$.isVertical),this.#m()}#e(){this.#o.forEach(t=>{t.hidden=!this.$.filtersOn}),this.$.filtersOn?this.#$(this.#i,this.#t):this.$.mode==="onion"?this.#u(this.#i,this.#t):this.#v(this.#i,this.#t),this.#p(),this.onRender()}#p(){this.ref.slider&&(this.$.mode==="onion"?this.ref.slider.style.display="none":(this.ref.slider.style.display="",this.$.isVertical?(this.ref.slider.style.left="",this.ref.slider.style.top=`${this.#t*this.canvas.clientHeight+this.canvas.offsetTop}px`):(this.ref.slider.style.top="",this.ref.slider.style.left=`${this.#t*this.canvas.clientWidth+this.canvas.offsetLeft}px`)))}#a=t=>{t.preventDefault(),t.type==="touchmove"&&(t=t.touches[0]);let i=this.canvas.getBoundingClientRect(),e=this.$.isVertical?(t.clientY-i.top)/i.height:(t.clientX-i.left)/i.width;this.#t=Math.max(0,Math.min(1,e)),this.#e()};#r=()=>{this.canvas.removeEventListener("mousemove",this.#a),this.canvas.removeEventListener("touchmove",this.#a)};#n=()=>{this.canvas.addEventListener("mousemove",this.#a),this.canvas.addEventListener("mouseup",this.#r),this.canvas.addEventListener("touchmove",this.#a),this.canvas.addEventListener("touchend",this.#r)};#d=()=>{this.canvas.removeEventListener("mousemove",this.#a),this.canvas.removeEventListener("touchmove",this.#a)};#f(){this.#e(),this.canvas.addEventListener("mousedown",this.#n),this.canvas.addEventListener("mouseout",this.#d),this.canvas.addEventListener("touchstart",this.#n),this.canvas.addEventListener("touchend",this.#r)}#v(t,i){let e=this.#s[t],s=this.#s[t+1];if(!e||!s)return;let a=e.width,o=e.height;this.canvas.width=a,this.canvas.height=o;let r=this.ctx2d;r.drawImage(e,0,0,a,o);let h=this.$.isVertical?0:Math.round(a*i),l=this.$.isVertical?Math.round(o*i):0;r.save(),r.beginPath(),r.rect(h,l,a-h,o-l),r.clip(),r.clearRect(0,0,a,o),r.drawImage(s,...v(s,a,o)),r.restore()}#u(t,i){let e=this.#s[t],s=this.#s[t+1];if(!e||!s)return;let a=e.width,o=e.height;this.canvas.width=a,this.canvas.height=o,this.ctx2d.globalAlpha=1,this.ctx2d.drawImage(e,0,0,a,o),this.ctx2d.globalAlpha=i,this.ctx2d.drawImage(s,0,0,a,o),this.ctx2d.globalAlpha=1}#o=[];#b(){this.#o=[document.createElement("canvas"),document.createElement("canvas")],this.#o.forEach(t=>{t.setAttribute("layer","")}),this.shadowRoot.prepend(...this.#o)}#$(t,i){let e=this.#s.slice(t,t+2);if(e.length<2)return;this.#o.length||this.#b();let{width:s,height:a}=e[0];this.canvas.width=s,this.canvas.height=a,this.#o.forEach((m,b)=>{let $=e[b],x=v($,s,a);this.$.mode==="onion"&&(x=[0,0,s,a]),m.width=s,m.height=a,m.getContext("2d").drawImage($,...x),m.style.filter=this.srcData.filters[t+b]||""});let[o,r]=this.#o,h=`${i*100}%`,l=`${100-i*100}%`;this.$.mode==="onion"?(o.style.clipPath="inset(0)",r.style.clipPath="inset(0)"):this.$.isVertical?(o.style.clipPath=`inset(0 0 ${l} 0)`,r.style.clipPath=`inset(${h} 0 0 0)`):(o.style.clipPath=`inset(0 ${l} 0 0)`,r.style.clipPath=`inset(0 0 0 ${h})`),r.style.opacity=this.$.mode==="onion"?`${i}`:""}#h=0;#g=t=>{if(!this.$.animating)return;this.#h||(this.#h=t);let i=t-this.#h,e=this.srcData.animateSpeed||2e3,s=i%(e*2)/e;this.#t=s<=1?s:2-s,this.#e(),this.#l=requestAnimationFrame(this.#g)};startAnimate(){this.$.animating=!0,this.#h=0,this.#l=requestAnimationFrame(this.#g)}stopAnimate(){this.$.animating=!1,cancelAnimationFrame(this.#l)}toggleAnimate(){this.$.animating?this.stopAnimate():this.startAnimate()}get hotspotState(){return{share:this.#t*100}}get pictureRect(){return this.canvas?.hasAttribute("width")?this.canvas.getBoundingClientRect():null}setShare(t){let i=Math.max(0,Math.min(100,t))/100;this.#t=i,this.#e()}goTo(t){let i=Math.max(0,this.#s.length-2);this.#i=Math.max(0,Math.min(t,i)),this.#t=.5,this.#e()}setMode(t){this.$.mode=t,this.#e()}toggleMode(){this.$.mode=this.$.mode==="slider"?"onion":"slider",this.#e()}toggleOrientation(){this.$.isVertical=!this.$.isVertical,this.toggleAttribute("vertical",this.$.isVertical),this.#e()}toggleFilters(){this.$.filtersOn=this.$.hasFilters&&!this.$.filtersOn,this.#e()}destroyCallback(){super.destroyCallback(),this.stopAnimate(),this.#c.clear(),this.canvas.removeEventListener("mousedown",this.#n),this.canvas.removeEventListener("mouseout",this.#d),this.canvas.removeEventListener("touchstart",this.#n),this.canvas.removeEventListener("touchend",this.#r),this.canvas.removeEventListener("touchmove",this.#a)}};c.shadowStyles=E;c.template=F;c.reg("ims-diff");
