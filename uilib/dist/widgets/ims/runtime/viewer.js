import{a as O}from"../../../shared/chunk-DYCLIQOB.js";import{c as L,d as A,e as m,f as S,g as D}from"../../../shared/chunk-ZK6XE2RZ.js";import{a as u}from"../../../shared/chunk-5EXPQWQW.js";import{c}from"../../../shared/chunk-PMKLQITK.js";import"../../../shared/chunk-YAV5K6ZN.js";import"../../../shared/chunk-E5A4L2DT.js";import"../../../shared/chunk-2UO2CH22.js";import{b as d}from"../../../shared/chunk-XT62HS7X.js";import"../../../shared/chunk-SZQWLJXH.js";import"../../../shared/chunk-5MBVAKBQ.js";import"../../../shared/chunk-6BN42W2R.js";var g=class extends u{init$={graphIcon:"graph"};initCallback(){let t=()=>{this.hidden=!this.$["^hasHistory"]&&!this.$["^hasLinks"]};this.sub("^hasHistory",t),this.sub("^hasLinks",t),this.sub("^isPlayerOpen",e=>{this.toggleAttribute("bar",e)}),this.sub("^isGraphOpen",e=>{this.$.graphIcon=e?"close":"graph"})}};g.rootStyles=c`
ims-viewer-toolbar {
  position: absolute;
  display: inline-flex;
  gap: var(--ims-toolbar-gap, 5px);
  padding: var(--ims-toolbar-padding, 5px);
  /* Over the navigation graph */
  z-index: 10001;
  top: var(--ims-viewer-toolbar-top, 10px);
  left: var(--ims-viewer-toolbar-left, 10px);
  transition: var(--ims-transition, 0.5s);
  background-color: var(--ims-toolbar-bg, rgba(0, 0, 0, .3));
  color: var(--color-fg, #fff);
  backdrop-filter: blur(4px);
  border-radius: var(--ims-toolbar-radius, 22px);
  /* Over the graph and above a player the toolbar has its colors in every theme */
  &[bar],
  &:has(+ ims-viewer-graph:not([hidden])) {
    --color-fg: var(--ims-hotspot-color, #fff);
    --ui-bg: color-mix(in srgb, currentColor 15%, transparent);
    --ui-bg-hover: color-mix(in srgb, currentColor 30%, transparent);
  }
  &[hidden] {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }
  &[bar] {
    position: static;
    order: -1;
    display: flex;
    background-color: #141414;
    border-radius: 0;
    transition: none;

    [icon="close"]:last-child {
      margin-left: auto;
    }
    &[hidden] {
      display: none;
    }
  }
}
`;g.template=d`
<ims-button ${{onclick:"^onBack","@hidden":"!^hasHistory"}} icon="arrow_left"></ims-button>
<ims-button ${{onclick:"^onHome","@hidden":"!^hasHistory"}} icon="home"></ims-button>
<ims-button ${{onclick:"^toggleGraph","@icon":"graphIcon","@hidden":"!^hasLinks"}}></ims-button>
<ims-button ${{onclick:"^onClosePlayer","@hidden":"!^isPlayerOpen"}} icon="close"></ims-button>
`;g.reg("ims-viewer-toolbar");var C=(l,t,e)=>Math.min(Math.max(l,t),e),v=class{#t=0;#i=0;#e=1;#r=!0;#s;#o;#n;#a=new Map;isDragged=!1;constructor(t,e){this.#s=t,this.#o=e,t.addEventListener("wheel",this.#d),t.addEventListener("pointerdown",this.#c),t.addEventListener("pointermove",this.#f),t.addEventListener("pointerup",this.#u),t.addEventListener("pointercancel",this.#u),this.#n=new ResizeObserver(()=>{this.#r?this.fit():this.#h(this.#e,this.#t,this.#i)}),this.#n.observe(t),this.#n.observe(e)}fit(){this.#h(0,0,0)}destroy(){this.#n.disconnect()}#h(t,e,i){let{paddingTop:s,paddingRight:r,paddingBottom:o,paddingLeft:a}=getComputedStyle(this.#s),p=parseFloat(a),n=parseFloat(s),h=this.#s.clientWidth-p-parseFloat(r),f=this.#s.clientHeight-n-parseFloat(o),E=Math.min(1,h/this.#o.offsetWidth,f/this.#o.offsetHeight);this.#r=t<=E,this.#e=C(t,E,2);let $=h-this.#o.offsetWidth*this.#e,k=f-this.#o.offsetHeight*this.#e;this.#t=this.#r?p+$/2:C(e,p+Math.min(0,$),p+Math.max(0,$)),this.#i=this.#r?n+k/2:C(i,n+Math.min(0,k),n+Math.max(0,k)),this.#o.style.transform=`translate(${this.#t}px, ${this.#i}px) scale(${this.#e})`}#l(t,e,i=e){let s=this.#s.getBoundingClientRect(),r=Math.min(this.#e*t,2),o=r/this.#e;this.#h(r,i.x-s.x-(e.x-s.x-this.#t)*o,i.y-s.y-(e.y-s.y-this.#i)*o)}#d=t=>{t.preventDefault(),this.#l(Math.exp(-t.deltaY*(t.ctrlKey?.01:.002)),t)};#p(){let[t,e=t]=this.#a.values();return{x:(t.x+e.x)/2,y:(t.y+e.y)/2,size:Math.hypot(t.x-e.x,t.y-e.y)||1}}#c=t=>{t.button||(this.#a.set(t.pointerId,{x:t.x,y:t.y}),this.isDragged=this.#a.size>1)};#f=t=>{let e=this.#a.get(t.pointerId);if(!e)return;if(!t.buttons){this.#a.delete(t.pointerId);return}if(!this.isDragged&&Math.hypot(t.x-e.x,t.y-e.y)<4)return;this.isDragged=!0,this.#s.setPointerCapture(t.pointerId);let i=this.#p();this.#a.set(t.pointerId,{x:t.x,y:t.y});let s=this.#p();this.#l(s.size/i.size,i,s)};#u=t=>{this.#a.delete(t.pointerId)}};var R=30;function z(l,t){let[e,i]=l.offsetLeft<=t.offsetLeft?[l,t]:[t,l],s=e.offsetLeft===i.offsetLeft,r=e.offsetLeft+e.offsetWidth,o=e.offsetTop+e.offsetHeight/2,a=s?i.offsetLeft+i.offsetWidth:i.offsetLeft,p=i.offsetTop+i.offsetHeight/2,n=s?Math.max(r,a)+R:(r+a)/2;return`M${r} ${o}C${n} ${o} ${n} ${p} ${a} ${p}`}var b=class extends u{init$={items:[],lines:"",currentLines:""};#t=new Set;#i;get#e(){return this.$["^navGraph"]}get#r(){return[...this.querySelectorAll("button")]}initCallback(){this.#i=new v(this,this.ref.content),this.sub("^isGraphOpen",t=>{this.hidden=!t,this.#s(),t&&this.#i.fit()}),this.sub("^navGraph",()=>this.#s()),this.addEventListener("click",t=>{if(this.#i.isDragged&&t.detail)return;let e=t.target.closest("button"),i=this.#e.nodes[this.#r.indexOf(e)];this.$["^isGraphOpen"]=!1,i&&this.$["^onHotspotNavigate"]({targetSrcData:i.srcData,targetHotspotsData:i.hotspots})})}#s(){this.hidden||(this.#o(),this.#a())}#o(){let{nodes:t,current:e}=this.#e,i=this.#e.getColumns(),s=Math.max(...i.map(r=>r.length));this.$.items=t.map(r=>{let o=i[r.depth],a=s-o.length+o.indexOf(r)*2+1;return{label:r.label,imsType:r.imsType,place:`${a} / ${r.depth+1} / span 2`,isVisited:r.isVisited,isCurrent:r===e&&"true"}}),this.#n()}#n(){let{nodes:t,current:e}=this.#e,i=this.#r,s=r=>[...r.links].map(o=>z(i[t.indexOf(r)],i[t.indexOf(o)]));this.$.lines=[...new Set(t.flatMap(s))].join(""),this.$.currentLines=e?s(e).join(""):""}#a(){for(let t of this.#e.nodes)t.imsType||this.#t.has(t)||(this.#t.add(t),m(t.srcData).then(({imsType:e})=>{t.imsType=e,this.hidden||this.#o()}).catch(()=>{this.#t.delete(t)}))}destroyCallback(){this.#i.destroy()}};b.rootStyles=c`
ims-viewer-graph {
  --toolbar-height: calc(var(--ui-size, 32px) + 2 * var(--ims-toolbar-padding, 5px));
  position: absolute;
  inset: 0;
  z-index: 10000;
  box-sizing: border-box;
  padding: 12px;
  padding-top: calc(var(--ims-viewer-toolbar-top, 10px) + var(--toolbar-height) + 10px);
  overflow: clip;
  touch-action: none;
  user-select: none;
  background-color: var(--ims-hotspot-bg-hover, rgba(0, 0, 0, .8));
  backdrop-filter: blur(10px);
  color: var(--ims-hotspot-color, #fff);
  font: var(--ims-hotspot-font-size, 13px)/1.2 var(--ims-font, system-ui, sans-serif);
  transition: opacity .2s, visibility .2s;

  &[hidden] {
    opacity: 0;
    visibility: hidden;
  }

  > div {
    position: absolute;
    top: 0;
    left: 0;
    width: max-content;
    transform-origin: 0 0;
  }

  svg {
    position: absolute;
    width: 100%;
    height: 100%;
    overflow: visible;
    fill: none;
    stroke: currentColor;
    stroke-opacity: .3;

    path + path {
      stroke: var(--ims-accent, #08f);
      stroke-width: 2;
      stroke-opacity: 1;
    }
  }

  svg + div {
    display: grid;
    grid-auto-columns: max-content;
    justify-items: start;
    column-gap: 40px;
  }

  button {
    --tint: color-mix(in srgb, currentColor 15%, transparent);
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    max-width: 180px;
    margin: 4px 0;
    padding: 6px 14px 6px 26px;
    border: none;
    border-radius: 20px;
    /* The second layer covers the lines behind the object */
    background: linear-gradient(var(--tint), var(--tint)), var(--ims-hotspot-bg-hover, rgba(0, 0, 0, .8));
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;

    &::before {
      content: '';
      position: absolute;
      top: calc(50% - 4px);
      left: 10px;
      box-sizing: border-box;
      width: 8px;
      height: 8px;
      border: 2px solid var(--ims-accent, #08f);
      border-radius: 50%;
    }

    &[visited]::before {
      background-color: var(--ims-accent, #08f);
    }

    &[aria-current] {
      box-shadow: 0 0 0 2px var(--ims-accent, #08f);
    }

    &:hover {
      --tint: color-mix(in srgb, currentColor 30%, transparent);
    }

    &:focus-visible {
      outline: var(--ims-focus-outline, 2px solid currentColor);
      outline-offset: 2px;
    }

    span + span {
      font-size: .85em;
      opacity: .7;
    }
  }
}
`;b.template=d`
<div ref="content">
  <svg xmlns="http://www.w3.org/2000/svg">
    <path ${{"@d":"lines"}} />
    <path ${{"@d":"currentLines"}} />
  </svg>
  <div itemize="items">
    <template>
      <button type="button" ${{"style.gridArea":"place","@visited":"isVisited","@aria-current":"isCurrent"}}>
        <span ${{textContent:"label"}}></span>
        <span ${{textContent:"imsType"}}></span>
      </button>
    </template>
  </div>
</div>
`;b.reg("ims-viewer-graph");var M=d`
<slot></slot>
<ims-viewer-toolbar ref="toolbar"></ims-viewer-toolbar>
<ims-viewer-graph></ims-viewer-graph>
`;var T=c`
:host {
  display: block;
  position: relative;
  overflow: hidden;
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

  ::slotted(*) {
    width: 100% !important;
    height: 100% !important;
    max-width: none !important;
    max-height: none !important;
  }
}

::slotted(*) {
  width: 100%;
  height: 100%;
  transition: opacity var(--ims-transition, .3s);
}

/* The toolbar is a bar above the player, so it does not lie over it */
:host([player]) {
  display: flex !important;
  flex-direction: column;

  ::slotted(*) {
    flex: 1 1 auto;
    min-height: 0;
  }
}

::slotted([fading-out]) {
  opacity: 0;
}

::slotted([fading-in]) {
  opacity: 0;
}
`;var P=l=>l&&new URL(l,document.baseURI).href,w=class{#t=new Map;current=null;get nodes(){return[...this.#t.values()]}#i(t,e="",i=null){let s=[t,e].map(P).join(" "),r=this.#t.get(s);return r||(r={srcData:t,hotspots:e,label:"",imsType:"",isVisited:!1,parent:i,depth:i?i.depth+1:0,links:new Set},this.#t.set(s,r)),r}open(t,e){return this.current=this.#i(t,e),this.current}addLinks(t,e=[]){for(let{targetSrcData:i,targetHotspotsData:s,label:r}of e){if(!i)continue;let o=this.#i(i,s,t);o!==t&&(o.label||=r||"",t.links.add(o))}}getColumns(){let t=[];for(let e of this.nodes)(t[e.depth]||=[]).push(e);return t.slice(1).forEach((e,i)=>{e.sort((s,r)=>t[i].indexOf(s.parent)-t[i].indexOf(r.parent))}),t}};var H=c`
:host {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1000;
}

.spot {
  position: absolute;
  pointer-events: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 6px 10px;
  border: none;
  border-radius: 20px;
  background: var(--ims-hotspot-bg, rgba(0, 0, 0, 0.6));
  backdrop-filter: blur(4px);
  color: var(--ims-hotspot-color, #fff);
  font: inherit;
  font-size: var(--ims-hotspot-font-size, 13px);
  font-family: var(--ims-font, system-ui, sans-serif);
  letter-spacing: inherit;
  white-space: nowrap;
  transform: translate(-50%, -50%);
  transition: opacity 0.2s, visibility 0.2s, transform 0.15s;
  opacity: 0;
  visibility: hidden;
  user-select: none;

  &[visible] {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
  }

  &::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--spot-accent, var(--ims-accent, #08f));
    flex-shrink: 0;
  }

  &:hover {
    transform: translate(-50%, -50%) scale(1.08);
    background: var(--ims-hotspot-bg-hover, rgba(0, 0, 0, 0.8));
  }

  &:focus-visible {
    outline: var(--ims-focus-outline, 2px solid currentColor);
    outline-offset: -3px;
  }

  &:active {
    transform: translate(-50%, -50%) scale(0.96);
  }
}
`;var I={x:0,y:0,width:1,height:1},y=class extends u{init$={spots:[]};#t=[];#i=null;#e=0;initCallback(){this.hidden=!0,this.sub("^ready",t=>{this.hidden=!t}),this.sub("srcData",async t=>{if(t)try{let e=await m(t);if(!this.isConnected||t!==this.$.srcData)return;this.#t=e.spots||[],this.$.spots=this.#t,this.#s(),this.#l()}catch(e){console.error(`[IMS] Error in <${this.localName}>:`,e),this.#r("ims-error",{error:e})}})}#r(t,e){this.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}#s(){let t=this.shadowRoot;t.querySelectorAll(".spot").forEach(e=>e.remove());for(let e of this.#t){let i=document.createElement("button");i.type="button",i.className="spot",i.part="spot",i.dataset.id=e.id,i.textContent=e.label||"",e.color&&i.style.setProperty("--spot-accent",e.color),i.addEventListener("click",()=>this.#o(e)),t.appendChild(i)}}#o(t){if(this.#r("ims-hotspot-click",t),t.emit&&this.#r(t.emit,t),t.action){let e=this.$["^"+t.action];if(typeof e=="function")e();else{let i=this.#n();i&&typeof i[t.action]=="function"&&i[t.action]()}}t.targetSrcData&&this.$["^onHotspotNavigate"]?.(t),t.url&&O(t.url)}#n(){if(this.#i)return this.#i;let t=this.parentElement;return t&&t.tagName.startsWith("IMS-")&&(this.#i=t),this.#i}#a(){let t=this.#n()?.pictureRect,e=this.getBoundingClientRect();return!t||!e.width||!e.height?I:{x:(t.x-e.x)/e.width,y:(t.y-e.y)/e.height,width:t.width/e.width,height:t.height/e.height}}#h(){let t=this.#n();return!t||!t.isConnected?{}:t.hotspotState||{}}#l(){cancelAnimationFrame(this.#e);let t=()=>{this.#d(),this.#e=requestAnimationFrame(t)};this.#e=requestAnimationFrame(t)}#d(){let t=this.#h(),e=this.#a();this.shadowRoot.querySelectorAll(".spot").forEach((s,r)=>{let o=this.#t[r];if(!o)return;let a=this.#p(o,t);s.toggleAttribute("visible",!!a&&this.#c(o,t)),a&&(s.style.left=`${(e.x+a.x*e.width)*100}%`,s.style.top=`${(e.y+a.y*e.height)*100}%`)})}#p(t,e){let i=this.#n();if(t.anchor&&i?.getAnchorPosition)return i.getAnchorPosition(t.anchor);if(t.keyframes){let s=t.stateKey||Object.keys(e)[0]||"frame";return this.#f(t.keyframes,e[s]??0)}return t.x===void 0?null:{x:t.x,y:t.y}}#c(t,e){if(!t.visible)return!0;for(let[i,s]of Object.entries(t.visible)){let r=e[i];if(r!==void 0){if(Array.isArray(s)){if(r<s[0]||r>s[1])return!1}else if(Math.round(r)!==s)return!1}}return!0}#f(t,e){let i=new Map;for(let[h,f]of Object.entries(t))i.set(Number(h),f);let s=[...i.keys()].sort((h,f)=>h-f);if(!s.length)return{x:0,y:0};if(e<=s[0])return i.get(s[0]);if(e>=s[s.length-1])return i.get(s[s.length-1]);let r=s[0],o=s[s.length-1];for(let h=0;h<s.length-1;h++)if(e>=s[h]&&e<=s[h+1]){r=s[h],o=s[h+1];break}let a=(e-r)/(o-r),p=i.get(r),n=i.get(o);return{x:p.x+(n.x-p.x)*a,y:p.y+(n.y-p.y)*a}}destroyCallback(){cancelAnimationFrame(this.#e),this.#i=null}};y.bindAttributes({"src-data":"srcData"});y.shadowStyles=H;y.template=d`<slot></slot>`;y.reg("ims-hotspots");var W=/^[\w.^~-]+$/;function G(l,t){let e=String(l[t]);if(!W.test(e))throw new Error(`Wrong "${t}" in the config: ${e}`);return e}var x=class extends D{dataClass=class{dispatchEvents=!1};init$={urlTpl:"https://cdn.jsdelivr.net/npm/immersive-media-spots@{{version}}/{{imsType}}/+esm",hasHistory:!1,hasLinks:!1,isGraphOpen:!1,isPlayerOpen:!1,navGraph:new w,fullscreen:!1,onBack:()=>this.goBack(),onHome:()=>this.goHome(),toggleGraph:()=>this.toggleGraph(),onClosePlayer:()=>this.#i(),onFs:()=>{this.$[L+"/fullscreen"]=!this.$[L+"/fullscreen"]},onHotspotNavigate:t=>{let e=t.targetHotspotsData||"";t.targetSrcData===this.$.srcData&&e===(this.$.hotspots||"")||(this.#t.push({srcData:this.$.srcData,hotspots:this.$.hotspots||""}),this.$.hasHistory=!0,this.$.hotspots=e,this.$.srcData=t.targetSrcData)}};#t=[];initCallback(){this.overrideDataAttrs(),A.add(this,()=>this.onResize()),this.sub("srcData",async t=>{t&&(this.$.isGraphOpen=!1,await this.#r(t,this.$.hotspots))}),this.sub("isGraphOpen",t=>{t&&this.#i()}),this.sub("isPlayerOpen",t=>{this.toggleAttribute("player",t)}),this.addEventListener("keydown",t=>{t.key==="Escape"&&(this.$.isGraphOpen=!1)})}#i(){this.firstElementChild?.closePlayer?.()}#e=0;async#r(t,e){let i=++this.#e,s=this.$.navGraph.open(t,e);this.#i();let r=this.querySelector(":scope > *");if(!(r&&(await this.#n(r),i!==this.#e))){this.innerHTML="";try{let o=await m(t);this.srcData={dispatchEvents:o.dispatchEvents};let a=this.getAttribute("version")||(o.version?G(o,"version"):"latest");if(await import(this.$.urlTpl.replaceAll("{{version}}",a).replaceAll("{{imsType}}",G(o,"imsType"))),i!==this.#e)return;s.imsType=o.imsType,s.isVisited=!0,this.#s(s,o.markers),this.#o(o,s,!!r)}catch(o){if(i!==this.#e)return;this.onError(o),this.emit(S.ERROR,{error:o})}}}#s(t,e){this.$.navGraph.addLinks(t,e),this.$.hasLinks||=t.links.size>0,this.notify("navGraph")}#o(t,e,i){let s=document.createElement(`ims-${t.imsType}`),r=[...this.attributes],o=r.find(n=>n.name==="cast-next");if(o){let n=r.indexOf(o);r=r.slice(n+1,r.length),r.forEach(h=>{s.setAttribute(h.name,h.value)})}let a=new Blob([JSON.stringify(t)],{type:"application/json"}),p=URL.createObjectURL(a);if(s.setAttribute("src-data",p),i&&s.setAttribute("fading-in",""),s.addEventListener("ims-player-toggle",n=>{this.$.isPlayerOpen=n.detail}),this.appendChild(s),e.hotspots){let n=document.createElement("ims-hotspots");n.setAttribute("src-data",e.hotspots),s.appendChild(n),n.sub("spots",h=>this.#s(e,h))}i&&requestAnimationFrame(()=>{s.removeAttribute("fading-in")})}#n(t){return new Promise(e=>{t.addEventListener("transitionend",()=>e(),{once:!0}),t.setAttribute("fading-out",""),setTimeout(e,500)})}goBack(){let t=this.#t.pop();t&&(this.$.hasHistory=this.#t.length>0,this.$.hotspots=t.hotspots,this.$.srcData=t.srcData)}goHome(){if(!this.#t.length)return;let t=this.#t[0];this.#t.length=0,this.$.hasHistory=!1,this.$.hotspots=t.hotspots,this.$.srcData=t.srcData}toggleGraph(){this.$.isGraphOpen=!this.$.isGraphOpen}destroyCallback(){this.#e++,A.remove(this)}};x.template=M;x.shadowStyles=T;x.bindAttributes({"src-data":"srcData","url-template":"urlTpl",hotspots:"hotspots"});x.reg("ims-viewer");
