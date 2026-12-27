import"../../../shared/chunk-FIXFJJZN.js";import{a as T,b as S}from"../../../shared/chunk-7BBLBL6W.js";import{E,M as x,N as y,Z as w,ha as R,ia as P,r as g,sa as M,t as s,w as b}from"../../../shared/chunk-WO5WPGGM.js";import{b as u,c as r,f,g as v}from"../../../shared/chunk-JTJITXRG.js";import{a as d}from"../../../shared/chunk-5EXPQWQW.js";import{c as l}from"../../../shared/chunk-PMKLQITK.js";import"../../../shared/chunk-YAV5K6ZN.js";import"../../../shared/chunk-E5A4L2DT.js";import"../../../shared/chunk-2UO2CH22.js";import{b as h}from"../../../shared/chunk-XT62HS7X.js";import"../../../shared/chunk-SZQWLJXH.js";import"../../../shared/chunk-5MBVAKBQ.js";import"../../../shared/chunk-6BN42W2R.js";var c=class{imsType="pano";version=u;hideUi=!1;urlTemplate="";variants=[];autoplay=!1;dispatchEvents=!1;startPosition=50;fov=80;maxVariantName="max";cdnIdList=[];srcList=[];constructor(t={}){Object.assign(this,t)}};var a=class extends d{playStateIcon="play"};a.rootStyles=l`
ims-pano-toolbar {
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
}
`;a.template=h`
<ims-button ${{onclick:"^onPlayPause","@icon":"playStateIcon"}}></ims-button>
<ims-button ${{onclick:"^onFs","@icon":`${r}/fsStateIcon`,"@hidden":`${r}/fsHideUnsupported`}}></ims-button>
`;a.reg("ims-pano-toolbar");var H=h`
<canvas ref="canvas"></canvas>
<ims-pano-toolbar ref="toolbar"></ims-pano-toolbar>
<slot></slot>
`;var L=l`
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
    cursor: grab;
  }
  :host(:active) {
    cursor: grabbing;
  }
  :host([active]:active) ims-pano-toolbar {
    opacity: .2;
  }
  :host([no-ui]) {
    ims-pano-toolbar {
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
`;var n=class extends v{dataClass=c;init$={manual:!1,onPlayPause:()=>{this.$.manual=!this.$.manual,this.ref.toolbar.$.playStateIcon=this.$.manual?"play":"manual"}};#e;#a;#t;#o;#r=!1;#l=0;#c=0;#s=0;#i=0;#m(t,e){let i=s.degToRad(90-e),o=s.degToRad(t);return new b(500*Math.sin(i)*Math.cos(o),500*Math.cos(i),500*Math.sin(i)*Math.sin(o))}#f=()=>{this.#r||this.$.manual||(this.#s+=.1),this.#i=Math.max(-85,Math.min(85,this.#i)),this.#t.lookAt(this.#m(this.#s,this.#i)),this.#e.render(this.#a,this.#t)};#n=t=>{t.isPrimary&&(this.#s=(this.#l-t.clientX)*.1+this.#p,this.#i=(t.clientY-this.#c)*.1+this.#d)};#h=t=>{t.isPrimary&&(this.#r=!1,document.removeEventListener("pointermove",this.#n),document.removeEventListener("pointerup",this.#h))};#p=0;#d=0;#v=t=>{t.isPrimary&&(this.#r=!0,this.#l=t.clientX,this.#c=t.clientY,this.#p=this.#s,this.#d=this.#i,document.addEventListener("pointermove",this.#n),document.addEventListener("pointerup",this.#h))};#g=t=>{if(!this.$[r+"/fullscreen"])return;t.preventDefault();let e=this.#t.fov+t.deltaY*.05;this.#t.fov=s.clamp(e,10,this.srcData.fov||80),this.#t.updateProjectionMatrix()};onResize=()=>{let t=this.getBoundingClientRect();this.canvas.width=t.width,this.canvas.height=t.height,super.onResize(),this.#e&&(this.#e.setSize(t.width,t.height),this.#t.aspect=t.width/t.height,this.#t.fov=this.srcData.fov||80,this.#t.updateProjectionMatrix())};async init(){this.#u(),this.#e=new M({canvas:this.canvas});let t=new E;this.#a=t,this.#t=new P(this.srcData.fov||80,this.rect.width/this.rect.height,1,1100),this.lookAt((this.srcData.startPosition-50)*3.6,0),this.#e.setPixelRatio(window.devicePixelRatio),this.#e.setSize(this.rect.width,this.rect.height),this.srcData.autoplay?this.ref.toolbar.$.playStateIcon="manual":(this.$.manual=!0,this.ref.toolbar.$.playStateIcon="play"),this.style.touchAction="none",this.addEventListener("pointerdown",this.#v),this.addEventListener("wheel",this.#g);let e=this.srcData.srcList[0],i=await new R().loadAsync(e).catch(()=>null);if(t!==this.#a){i?.dispose();return}if(i)this.#o=this.#b(i),t.add(this.#o);else{let o=new Error(`Panorama image failed to load: ${e}`);this.onError(o),this.emit(f.ERROR,{error:o})}this.#e.setAnimationLoop(this.#f),this.$.progress=100}#b(t){let e=new w(500,60,40);return e.scale(-1,1,1),e.rotateY(s.degToRad(180)),t.colorSpace=g,new y(e,new x({map:t}))}get hotspotState(){return{yaw:(this.#s%360+360)%360,pitch:this.#i}}get pictureRect(){return this.canvas?.getBoundingClientRect()||null}getAnchorPosition({yaw:t,pitch:e}){return this.#t?T(this.#t,this.#m(t,e)):null}getAnchor(t){if(!this.#t)return null;let{x:e,y:i,z:o}=S(this.#t,t).ray.direction,p=$=>Number(s.radToDeg($).toFixed(2));return{yaw:p(Math.atan2(o,e)),pitch:p(Math.asin(i))}}lookAt(t,e){this.#s=t,this.#i=e}setFov(t){this.#t.fov=s.clamp(t,10,this.srcData.fov||80),this.#t.updateProjectionMatrix()}toggleAutoRotate(){this.$.onPlayPause()}#u(){this.#e?.setAnimationLoop(null),this.#o?.geometry.dispose(),this.#o?.material.map?.dispose(),this.#o?.material.dispose(),this.#o=null,this.#a=null,this.#e?.dispose()}destroyCallback(){super.destroyCallback(),this.#u(),document.removeEventListener("pointermove",this.#n),document.removeEventListener("pointerup",this.#h)}};n.shadowStyles=L;n.template=H;n.reg("ims-pano");
