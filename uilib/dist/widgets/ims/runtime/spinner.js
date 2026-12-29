import{a as g}from"../../../shared/chunk-Y7YQ6LTQ.js";import"../../../shared/chunk-FIXFJJZN.js";import{b}from"../../../shared/chunk-V3RF6QZI.js";import{a as p,b as v,c as m,g as f}from"../../../shared/chunk-ZK6XE2RZ.js";import{a as u}from"../../../shared/chunk-5EXPQWQW.js";import{c as l}from"../../../shared/chunk-PMKLQITK.js";import"../../../shared/chunk-YAV5K6ZN.js";import"../../../shared/chunk-E5A4L2DT.js";import"../../../shared/chunk-2UO2CH22.js";import{b as h}from"../../../shared/chunk-XT62HS7X.js";import"../../../shared/chunk-SZQWLJXH.js";import"../../../shared/chunk-5MBVAKBQ.js";import"../../../shared/chunk-6BN42W2R.js";var o=class extends u{init$={playStateIcon:"play",stopIconDisabled:!0,zoomStateIcon:"zoom_in"}};o.rootStyles=l`
ims-spinner-toolbar {
  position: absolute;
  display: inline-flex;
  gap: var(--ims-toolbar-gap, 5px);
  background-color: var(--ims-toolbar-bg, rgba(0, 0, 0, 0.3));
  backdrop-filter: blur(4px);
  color: var(--color-fg, #fff);
  padding: var(--ims-toolbar-padding, 5px);
  z-index: 10000;
  bottom: var(--ims-toolbar-bottom, 10px);
  border-radius: var(--ims-toolbar-radius, 22px);
  transition: var(--ims-transition, 0.5s);

  &:hover {
    background-color: var(--ims-toolbar-bg-hover, rgba(0, 0, 0, 0.6));
    box-shadow: var(--ims-toolbar-shadow, 0 2px 4px rgba(0, 0, 0, 0.2));
  }
}
`;o.template=h`
<ims-button ${{onclick:"^onPlayPause","@icon":"playStateIcon"}}></ims-button>
<ims-button ${{onclick:"^onStop","@disabled":"stopIconDisabled"}} icon="stop"></ims-button>
<ims-button ${{onclick:"^onZoomIn"}} icon="zoom_in"></ims-button>
<ims-button ${{onclick:"^onZoomOut"}} icon="zoom_out"></ims-button>
<ims-button ${{onclick:"^onFs","@icon":`${m}/fsStateIcon`,"@hidden":`${m}/fsHideUnsupported`}}></ims-button>
`;o.reg("ims-spinner-toolbar");var w=h`
<canvas ref="canvas"></canvas>
<div sensor ref="sensor"></div>
<ims-progress-bar></ims-progress-bar>
<slot></slot>
<ims-spinner-toolbar ref="toolbar"></ims-spinner-toolbar>
`;var _=l`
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
:host([active]) {
  cursor: grab;
}
:host([active]:active) {
  cursor: grabbing;
}
:host([active]:active) ims-spinner-toolbar {
  opacity: .2;
}
:host([no-ui]) {
  ims-spinner-toolbar {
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
  transition: 0.1s;
  height: 100%;
  width: 100%;
  object-fit: contain;
}
[sensor] {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 44px;
  box-sizing: border-box;
}
slot {
  display: block;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  transition: 0.2s;
}
:host([active]) slot {
  pointer-events: none;
}
`;var a=class{imsType="spinner";version=v;hideUi=!1;urlTemplate="";variants=[];maxVariantName="";autoplay=!1;startFrame=1;invertDirection=!1;isCycled=!0;motionBlur=!1;coverUrl="";showCover=!1;speed=50;multiplePlay=!1;dispatchEvents=!1;cdnIdList=[];srcList=[];constructor(t={}){Object.assign(this,t)}};var y=[.4,.3,.2,.1],c=class{#e=[];#t;get isEmpty(){return!this.#e.length}push(t,e,i){clearTimeout(this.#t),this.#e=[t,...this.#e].slice(0,y.length-1),this.#t=setTimeout(()=>{this.clear(),i()},e)}draw(t,e){let i=[e,...this.#e];t.save(),t.globalCompositeOperation="lighter",y.forEach((r,L)=>{t.globalAlpha=r,t.drawImage(i[L]||i.at(-1),0,0,e.width,e.height)}),t.restore()}clear(){clearTimeout(this.#t),this.#e=[]}};var d="ims-current-play",I=new a().speed,x=500,E='input, textarea, select, button, a, video, audio, [role="button"]',n=class s extends f{dataClass=a;static#e=null;init$={onPlayPause:()=>{this.togglePlay()},onStop:()=>{this.#g(),this.#i=this.#u,this.#s=!1,this.ref.toolbar.$.stopIconDisabled=!0},onZoomIn:()=>{this.#z()},onZoomOut:()=>{this.#S()},pause:()=>{this.pause()},play:()=>{this.play()}};#t=[];#_=new g;#r=new c;#h;init(){this.srcData&&(this.#n(),this.kill(),this.#h=this.canvas.getContext("2d"),this.currentFrame=this.#u,this._directionStep=this.srcData.invertDirection?-1:1,this.srcData.hideUi?(this.#c(),this.play()):this.srcData.showCover?this.srcData.autoplay?this.#c():this.#g():(this.#c(),this.setAttribute("active","")))}get#u(){return Math.max(0,(this.srcData?.startFrame||1)-1)}get#p(){return this.srcData.speed||I}#l=!1;#c(){window.localStorage.setItem("IMS_CURRENT_PLAY",this.#d),window.dispatchEvent(new CustomEvent(d,{detail:{uid:this.#d}})),this.#l=!!this.srcData.autoplay,this.#y()}#y(){this.preview=!1,this.#r.clear(),this.fillSrcVariantList(),this.#_.read(this.#t,this.srcData.srcList,(t,e)=>{this.$.progress=t,e===this.#i&&this.#f(),t===100&&this.#l&&this.#w()})}#v=null;clear(){this.#h.clearRect(0,0,this.canvas.width,this.canvas.height)}drawFrame(t){t.complete&&(this.clear(),this.#v=t,this.canvas.height=t.height,this.canvas.width=t.width,this.#r.isEmpty?this.#h.drawImage(t,0,0,t.width,t.height):this.#r.draw(this.#h,t),this.onRender())}#i;set currentFrame(t){t!==this.#i&&(this.srcData.motionBlur&&this._lastLoadedFrame&&this.#r.push(this._lastLoadedFrame,this.#p*2,()=>this.#f()),this.#i=t,this.#f())}get currentFrame(){return this.#i}#f(){let t=this.#t[this.#i];t&&t.complete?(this.removeAttribute("loading"),this.drawFrame(t),this._lastLoadedFrame=t):(this.setAttribute("loading",""),this._lastLoadedFrame&&this.drawFrame(this._lastLoadedFrame))}get hotspotState(){return{frame:this.#i}}get pictureRect(){return this.#v&&b(this.canvas,this.#v)}#L(){let t=this.srcData?.coverUrl||this.srcData?.srcList?.[this.#u]||this.srcData?.srcList?.[0];if(!t)return;let e=document.createElement("img");e.src=t,e.onload=()=>{this.drawFrame(e)}}#g(){this.preview=!0,this.#S(),this.kill(),this.$.progress=0,this.removeAttribute("active"),this.#L()}#b;set#s(t){this.#b!==t&&(this.#b=t,t?(this.ref.toolbar.$.playStateIcon="manual",this.ref.toolbar.$.stopIconDisabled=!1,this.setAttribute("active","")):this.ref.toolbar.$.playStateIcon="play")}get#s(){return this.#b}#a;get#I(){return this._directionStep<0?this.currentFrame<=0:this.currentFrame>=this.#t.length-1}#x(){this.currentFrame=this._directionStep<0?this.#t.length-1:0}#w(){s.#e=this,this.#s=!0,this.preview&&this.#c(),this.#l=!1,this.#a&&window.clearInterval(this.#a),!this.srcData.isCycled&&this.#t.length&&this.#I&&this.#x(),this.#a=window.setInterval(()=>{this.#t.length&&(this.#I?this.srcData.isCycled?this.#x():this.#n():this.currentFrame+=this._directionStep)},this.#p)}togglePlay(){this.#s?(this.#n(),this.removeAttribute("active")):(this.#w(),this.setAttribute("active",""))}#n(){this.#s=!1,this.#l=!1,clearInterval(this.#a)}play(){this.#w(),this.setAttribute("active","")}pause(){this.#n(),this.removeAttribute("active")}goToFrame(t){let e=this.#t.length-1;this.currentFrame=Math.max(0,Math.min(t,e))}#E(){window.requestAnimationFrame(()=>{this.canvas.style.transform=`scale(${this._zoomLevel}) translate(${this._panX}px, ${this._panY}px)`})}#z(){this._zoomLevel||(this._zoomLevel=1),this._zoomLevel+=.2,this._panX=0,this._panY=0,this.#E(),this._zoomPanHandler||(this._zoomPanHandler=t=>{let e=this.getBoundingClientRect();this._panX=Math.round((e.left+e.width/2-t.clientX)/(10/this._zoomLevel)),this._panY=Math.round((e.top+e.height/2-t.clientY)/(10/this._zoomLevel)),this.#E()}),this.addEventListener("mousemove",this._zoomPanHandler)}#S(){this._zoomLevel=1,this._panX=0,this._panY=0,this.canvas.style.transform="none",this.removeEventListener("mousemove",this._zoomPanHandler)}onResize(){if(super.onResize(),this.preview){this.srcData?.coverUrl||this.#L();return}this.#y()}#m=t=>{t.touches&&(t.preventDefault(),t.movementX=t.touches[0].clientX-(this._touchStartX||t.touches[0].clientX),t.movementY=t.touches[0].clientY-(this._touchStartY||t.touches[0].clientY),this._touchStartX=t.touches[0].clientX,this._touchStartY=t.touches[0].clientY),this._collectedMovement+=t.movementX};#F(){window.removeEventListener("mousemove",this.#m),window.removeEventListener("mouseup",this.#o),window.removeEventListener("touchmove",this.#m),window.removeEventListener("touchend",this.#o),window.removeEventListener("touchcancel",this.#o)}#o=()=>{this.#F(),this._moveInProgress=!1,this._collectedMovement=(this._collectedMovement+this._lastCollectedMovement)/2,this._inertiaFactor=.92};#R=()=>{clearInterval(this._moveInterval);let t=0;this._moveInterval=setInterval(()=>{let e=this.#t.length,i=(e-1)*this._collectedMovement/x;this._moveInProgress&&(i+=t,t=i-Math.round(i));let r=this.currentFrame+Math.round(i)*this._directionStep;this.srcData.isCycled&&(r=(r%e+e)%e||0),this.currentFrame=Math.max(0,Math.min(r,e-1)),this._moveInProgress?(this._lastCollectedMovement=this._collectedMovement,this._collectedMovement=0):Math.abs(this._collectedMovement)<.6?clearInterval(this._moveInterval):this._collectedMovement=this._collectedMovement*this._inertiaFactor},this.#p/2)};#C=t=>{this.preview||(this.#n(),this._moveInProgress=!0,t.touches&&(this._touchStartX=t.touches[0].clientX,this._touchStartY=t.touches[0].clientY),window.addEventListener("mousemove",this.#m),window.addEventListener("mouseup",this.#o),window.addEventListener("touchmove",this.#m,{passive:!1}),window.addEventListener("touchend",this.#o),window.addEventListener("touchcancel",this.#o),this._collectedMovement=0,this.#R())};#d=p.generate();#D(){this.srcData?.multiplePlay||!this.#s||(this.#g(),this.#s=!1)}#P=t=>{t.key==="IMS_CURRENT_PLAY"&&window.localStorage.getItem("IMS_CURRENT_PLAY")!==this.#d&&this.#D()};#M=t=>{t.detail.uid!==this.#d&&this.#D()};#k=t=>{if(t.code!=="Space"||s.#e!==this)return;t.composedPath().some(i=>i.isContentEditable||i.matches?.(E))||this.togglePlay()};renderCallback(){this.ref.sensor.onmousedown=this.#C,this.ref.sensor.addEventListener("touchstart",this.#C),s.#e=this,window.addEventListener("keyup",this.#k),window.addEventListener("storage",this.#P),window.addEventListener(d,this.#M)}kill(){this.#_.clear(),this.#r.clear(),this._lastLoadedFrame=null,clearInterval(this.#a),clearInterval(this._moveInterval)}destroyCallback(){super.destroyCallback(),this.kill(),this.#t=[],this.#F(),s.#e===this&&(s.#e=null),window.removeEventListener("keyup",this.#k),window.removeEventListener("storage",this.#P),window.removeEventListener(d,this.#M)}};n.shadowStyles=_;n.template=w;n.reg("ims-spinner");
