import{a as k,b as j}from"../../../shared/chunk-7BBLBL6W.js";import{D as I,E as C,F as H,c as P,ha as S,ia as D,ma as g,na as z,r as M,sa as $,t as T,w as h,x as L}from"../../../shared/chunk-WO5WPGGM.js";import{b as w,c as v,f as b,g as R}from"../../../shared/chunk-FMWMCEVD.js";import{a as y}from"../../../shared/chunk-5EXPQWQW.js";import{c as d}from"../../../shared/chunk-PMKLQITK.js";import"../../../shared/chunk-YAV5K6ZN.js";import"../../../shared/chunk-E5A4L2DT.js";import"../../../shared/chunk-2UO2CH22.js";import{b as p}from"../../../shared/chunk-XT62HS7X.js";import"../../../shared/chunk-SZQWLJXH.js";import"../../../shared/chunk-5MBVAKBQ.js";import"../../../shared/chunk-6BN42W2R.js";var f=class{imsType="model";version=w;hideUi=!1;urlTemplate="";variants=[];maxVariantName="";autoplay=!0;cdnIdList=[];srcList=[];dispatchEvents=!1;fov=45;bgColor="";envMapUrl="";envMapIntensity=1;constructor(t={}){Object.assign(this,t)}};var A=p`
<canvas ref="canvas"></canvas>
<slot></slot>
<ims-model-toolbar ref="toolbar"></ims-model-toolbar>`;var B=d`
:host {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  max-height: 100vh;
  width: 100%;
  max-width: 100vw;
  user-select: none;
  overflow: hidden;
  background-color: var(--color-bg);
  color: var(--color-fg);
  cursor: grab;
}
:host(:active) {
  cursor: grabbing;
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
:host([no-ui]) ims-model-toolbar {
  display: none;
}

canvas {
  box-sizing: border-box;
  height: 100%;
  width: 100%;
}
slot {
  display: block;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  transition: var(--ims-transition, 0.2s);
}
`;var l=class extends y{playStateIcon="pause"};l.rootStyles=d`
ims-model-toolbar {
  position: absolute;
  display: inline-flex;
  gap: var(--ims-toolbar-gap, 5px);
  background-color: var(--ims-toolbar-bg, rgba(0, 0, 0, .3));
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
`;l.template=p`
<ims-button ${{onclick:"^onPlayPause","@icon":"playStateIcon"}}></ims-button>
<ims-button ${{onclick:"^onFs","@icon":`${v}/fsStateIcon`,"@hidden":`${v}/fsHideUnsupported`}}></ims-button>
`;l.reg("ims-model-toolbar");var c=class extends R{dataClass=f;init$={onPlayPause:()=>{this.#a=!this.#a,this.ref.toolbar.$.playStateIcon=this.#a?"pause":"play"}};#o;#e;#i;#t;#a=!0;#n=!1;#c=0;#m=0;#r=0;#s=0;#p=0;#d=0;#u=()=>{this.#a&&!this.#n&&this.#t&&(this.#t.rotation.y+=.005,this.#s=this.#t.rotation.y),this.#o.render(this.#e,this.#i)};#v=t=>{t.isPrimary&&(this.#n=!0,this.#c=t.clientX,this.#m=t.clientY,this.#p=this.#r,this.#d=this.#s,document.addEventListener("pointermove",this.#h),document.addEventListener("pointerup",this.#l))};#h=t=>{!t.isPrimary||!this.#t||(this.#s=this.#d+(t.clientX-this.#c)*.01,this.#r=this.#p+(t.clientY-this.#m)*.01,this.#r=Math.max(-Math.PI/2,Math.min(Math.PI/2,this.#r)),this.#t.rotation.y=this.#s,this.#t.rotation.x=this.#r)};#l=t=>{t.isPrimary&&(this.#n=!1,document.removeEventListener("pointermove",this.#h),document.removeEventListener("pointerup",this.#l))};#b=t=>{t.preventDefault();let i=this.#i.fov+t.deltaY*.05;this.#i.fov=T.clamp(i,10,this.srcData.fov||45),this.#i.updateProjectionMatrix()};onResize=()=>{let t=this.getBoundingClientRect();this.canvas.width=t.width,this.canvas.height=t.height,super.onResize(),this.#o&&(this.#o.setSize(t.width,t.height),this.#i.aspect=t.width/t.height,this.#i.updateProjectionMatrix())};async#g(t,i){let{GLTFLoader:o}=await import("../../../shared/GLTFLoader-OMTEUDAS.js"),e=new o;return new Promise((r,s)=>{e.parse(i,"",n=>{let a=n.scene,m=new H().setFromObject(a),O=m.getCenter(new h),u=m.getSize(new h),E=2/Math.max(u.x,u.y,u.z);a.scale.setScalar(E),a.position.sub(O.multiplyScalar(E)),t.add(a),r(a)},s)})}async#x(t){let{envMapUrl:i,envMapIntensity:o}=this.srcData;if(i)try{let e=await new S().loadAsync(i);if(t!==this.#e){e.dispose();return}e.mapping=P,e.colorSpace=M,t.environment=e,t.environmentIntensity=o}catch{if(t!==this.#e)return;let e=new Error(`Environment image failed to load: ${i}`);this.onError(e),this.emit(b.ERROR,{error:e})}}async init(){this.#f(),this.#o=new $({canvas:this.canvas,antialias:!0,alpha:!0}),this.#o.setPixelRatio(window.devicePixelRatio),this.#o.setSize(this.rect.width,this.rect.height),this.srcData.bgColor?this.#o.setClearColor(new I(this.srcData.bgColor)):this.#o.setClearAlpha(0),this.#e=new C,this.#i=new D(this.srcData.fov||45,this.rect.width/this.rect.height,.1,1e3),this.#i.position.z=3;let t=new z(16777215,.6);this.#e.add(t);let i=new g(16777215,.8);i.position.set(5,5,5),this.#e.add(i);let o=new g(16777215,.3);o.position.set(-5,-3,-5),this.#e.add(o);let e=this.#e;this.#x(e);let r=this.srcData.srcList?.[0];if(r)try{let s=await fetch(r);if(!s.ok)throw new Error(`Model request failed with status ${s.status}: ${r}`);let n=await s.arrayBuffer(),a=await this.#g(e,n);if(e!==this.#e)return;this.#t=a,this.#a=this.srcData.autoplay!==!1,this.ref.toolbar.$.playStateIcon=this.#a?"pause":"play"}catch(s){if(e!==this.#e)return;this.onError(s),this.emit(b.ERROR,{error:s})}this.#o.setAnimationLoop(this.#u),this.style.touchAction="none",this.addEventListener("pointerdown",this.#v),this.addEventListener("wheel",this.#b),this.$.progress=100}get hotspotState(){let t=(this.#r%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI,i=(this.#s%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;return{rotationX:t,rotationY:i}}get pictureRect(){return this.canvas?.getBoundingClientRect()||null}getAnchorPosition({point:t,normal:i}){if(!this.#t)return null;let o=this.#t.localToWorld(new h(...t));if(i){let e=new h(...i).transformDirection(this.#t.matrixWorld),r=this.#i.position.clone().sub(o);if(e.dot(r)<=0)return null}return k(this.#i,o)}getAnchor(t){let i=this.#t&&j(this.#i,t),o=i?.intersectObject(this.#t)[0];if(!o)return null;let e=o.face.normal.clone().applyNormalMatrix(new L().getNormalMatrix(o.object.matrixWorld));e.dot(i.ray.direction)>0&&e.negate(),e.transformDirection(this.#t.matrixWorld.clone().invert());let r=({x:s,y:n,z:a})=>[s,n,a].map(m=>Number(m.toPrecision(5)));return{point:r(this.#t.worldToLocal(o.point.clone())),normal:r(e)}}resetCamera(){this.#r=0,this.#s=0,this.#t&&(this.#t.rotation.x=0,this.#t.rotation.y=0),this.#i.fov=this.srcData.fov||45,this.#i.position.z=3,this.#i.updateProjectionMatrix()}setRotation(t,i){this.#t&&(this.#t.rotation.x=t,this.#t.rotation.y=i,this.#r=t,this.#s=i)}toggleAutoRotate(){this.$.onPlayPause()}#f(){this.#o?.setAnimationLoop(null),this.#t?.traverse(t=>{t.geometry?.dispose();for(let i of[t.material].flat())Object.values(i||{}).forEach(o=>{o?.isTexture&&o.dispose()}),i?.dispose()}),this.#t=null,this.#e?.environment?.dispose(),this.#e=null,this.#o?.dispose()}destroyCallback(){super.destroyCallback(),this.#f(),document.removeEventListener("pointermove",this.#h),document.removeEventListener("pointerup",this.#l)}};c.shadowStyles=B;c.template=A;c.reg("ims-model");
