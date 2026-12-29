import{a as d}from"../../../shared/chunk-R4FEYMDT.js";import{b as g}from"../../../shared/chunk-V3RF6QZI.js";import{b as v,c as m,h as y}from"../../../shared/chunk-ZK6XE2RZ.js";import{a as f}from"../../../shared/chunk-5EXPQWQW.js";import{c}from"../../../shared/chunk-PMKLQITK.js";import"../../../shared/chunk-YAV5K6ZN.js";import"../../../shared/chunk-E5A4L2DT.js";import"../../../shared/chunk-2UO2CH22.js";import{b as h}from"../../../shared/chunk-XT62HS7X.js";import"../../../shared/chunk-SZQWLJXH.js";import"../../../shared/chunk-5MBVAKBQ.js";import"../../../shared/chunk-6BN42W2R.js";var a=class extends f{};a.rootStyles=c`
ims-video-toolbar {
  position: absolute;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--color-fg, #fff);
  background-color: var(--ims-toolbar-bg, rgba(0, 0, 0, 0.3));
  backdrop-filter: blur(4px);
  transition: var(--ims-transition, 0.4s);
  padding: var(--ims-toolbar-padding, 5px);
  gap: var(--ims-toolbar-gap, 5px);
  user-select: none;
  bottom: var(--ims-toolbar-bottom, 10px);
  border-radius: var(--ims-toolbar-radius, 22px);

  &:hover,
  &:has(:focus-visible) {
    opacity: 1 !important;
    background-color: var(--ims-toolbar-bg-hover, rgba(0, 0, 0, 0.6));
    box-shadow: var(--ims-toolbar-shadow, 0 2px 4px rgba(0, 0, 0, 0.2));
  }

  .tb-block {
    display: flex;
    align-items: center;
    gap: var(--ims-toolbar-gap, 5px);
  }

  .timer {
    font-size: 12px;
    padding-left: 5px;
    padding-right: 5px;
  }
}
`;a.template=h`
<div class="tb-block">
  <ims-button ${{onclick:"^onPP","@icon":"^ppIcon"}}></ims-button>
  <div class="timer">{{^currentTime}} / {{^totalTime}}</div>
</div>

<div class="tb-block">
  <ims-button ${{onclick:"^onCap","@hidden":"^noSubtitles","@icon":"^capIcon"}}></ims-button>
  <ims-button ${{onclick:"^onMute","@icon":"^volIcon"}}></ims-button>

  <ims-range 
    type="range" 
    ${{onchange:"^onVolChange","@disabled":"^volumeDisabled",value:"^volumeValue"}}>
  </ims-range>

  <ims-button ${{onclick:"^onFs","@icon":`${m}/fsStateIcon`,"@hidden":`${m}/fsHideUnsupported`}}></ims-button>
</div>
`;a.reg("ims-video-toolbar");var x=h`
<div class="video-wrapper" ${{"@hidden":"isYoutube"}}>
  <video 
    ref="video" 
    preload="metadata"
    crossorigin="anonymous">
  </video>
</div>
<div 
  class="progress"
  ref="progress"
  ${{onclick:"progressClicked","@hidden":"isYoutube"}}>
  <div class="bar" ${{"style.width":"progressCssWidth"}}></div>
</div>
<ims-video-toolbar ref="toolbar" ${{"@hidden":"isYoutube"}}></ims-video-toolbar>
<div class="youtube" ${{"@hidden":"!isYoutube"}}>
  <div class="cover" ${{onclick:"onPP","@hidden":"isPlayerOpen"}}>
    <img ref="cover" alt="" ${{"@src":"coverSrc","@hidden":"!coverSrc"}}>
    <ims-button icon="play"></ims-button>
  </div>
  <div class="player" ref="player" ${{"@hidden":"!isPlayerOpen"}}></div>
</div>
<slot ${{"@hidden":"isPlayerOpen"}}></slot>
`;var w=c`
:host {
  position: relative;
  display: flex;
  justify-content: center;
  width: 100%;
  height: 100%;
  max-height: 100vh;
  max-width: 100vw;
  overflow: hidden;
  font-family: monospace;
  
  [hidden] {
    display: none !important;
  }

  .video-wrapper {
    overflow: hidden;
  }

  video {
    display: inline-block;
    width: 100%;
    max-width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;

    /* The space of the toolbar, captions stay out of it. Chrome lets them hang over the edge a little */
    &::-webkit-media-text-track-container {
      box-sizing: border-box !important;
      border-bottom: var(--captions-space, 0px) solid transparent !important;
      overflow: clip !important;
      overflow-clip-margin: var(--captions-space, 0px) !important;
    }
  }

  .youtube {
    position: absolute;
    inset: 0;
    background-color: #000;

    .cover,
    .player,
    img,
    iframe {
      width: 100%;
      height: 100%;
    }

    .cover {
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;

      &:hover ims-button {
        --tint: var(--ui-bg-hover, rgba(255, 255, 255, .3));
      }
    }

    img {
      position: absolute;
      object-fit: contain;
    }

    iframe {
      display: block;
      border: none;
    }

    ims-button {
      --ui-size: 78px;
      --tint: var(--ui-bg, rgba(255, 255, 255, .1));
      /* A button of a toolbar on its toolbar, it is visible on any picture and without it */
      background: linear-gradient(var(--tint), var(--tint)), var(--ims-toolbar-bg, rgba(0, 0, 0, .45));
      backdrop-filter: blur(4px);

      svg {
        width: 46px;
        height: 46px;
      }
    }
  }

  .progress {
    position: absolute;
    right: 0;
    left: 0;
    bottom: 0;
    display: flex;
    align-items: flex-end;
    height: 20px;
    cursor: pointer;
    transition: .2s;

    .bar {
      height: 2px;
      background-color: currentColor;
      transition: 0.5s;
    }

    &:hover {
      .bar {
        height: 4px;
        background-color: rgb(240, 0, 0);
      }
    }
  }
}
:host([no-ui]) ims-video-toolbar {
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
:host([playback]) ims-video-toolbar {
  opacity: .1;
}
`;var p=class{imsType="video";version=v;hideUi=!1;autoplay=!1;youtubeId="";hlsSrc="";hlsSubtitles=!1;sources=[];tracks=[];coverUrl="";showCover=!0;dispatchEvents=!1;constructor(t={}){Object.assign(this,t)}};var b="https://www.youtube-nocookie.com",k={ENDED:0,PLAYING:1},u=class{isPlaying=!1;#e=document.createElement("iframe");#s;#i=t=>{if(t.origin!==b||t.source!==this.#e.contentWindow)return;let{event:e,info:i}=JSON.parse(t.data);e==="onStateChange"&&(this.isPlaying=i===k.PLAYING,i===k.ENDED&&this.#s())};constructor(t,e,i){this.#s=i;let s=new URL(`/embed/${encodeURIComponent(e)}`,b);s.search=new URLSearchParams({autoplay:"1",playsinline:"1",rel:"0",enablejsapi:"1",origin:window.location.origin}).toString(),this.#e.allow="autoplay; encrypted-media; fullscreen; picture-in-picture",this.#e.referrerPolicy="strict-origin-when-cross-origin",this.#e.src=s.href,this.#e.addEventListener("load",()=>{this.#o("listening"),this.command("addEventListener","onStateChange")}),window.addEventListener("message",this.#i),t.replaceChildren(this.#e),this.#e.focus()}#o(t,e){this.#e.contentWindow?.postMessage(JSON.stringify({event:t,...e,id:1,channel:"widget"}),b)}command(t,...e){this.#o("command",{func:t,args:e})}destroy(){window.removeEventListener("message",this.#i),this.#e.remove()}};var T=8,I={subtitleTrackController:void 0,subtitleStreamController:void 0,timelineController:void 0},P={source:["src","type","media"],track:["src","kind","srclang","label","default"]};function S(o,t){let e=document.createElement(o);for(let i of P[o]){let s=t[i];s===!0?e.toggleAttribute(i,!0):s&&e.setAttribute(i,s)}return e}var l=class o extends y{dataClass=p;#e=null;#s=0;#i=null;#o(t){this.$.isPlayerOpen=t,this.dispatchEvent(new CustomEvent("ims-player-toggle",{detail:t}))}#l(){this.#o(!0),this.#i=new u(this.ref.player,this.srcData.youtubeId,()=>this.closePlayer())}closePlayer(){this.#i&&(this.#i.destroy(),this.#i=null,this.#o(!1))}togglePlay(){this.$.isYoutube?this.#i?.isPlaying?this.pause():this.play():this.#t.paused||this.#t.ended?this.#t.play():this.#t.pause()}toggleCaptions(){this.$.capIcon==="captions_off"?(this.$.capIcon="captions_on",this.#t?.textTracks.length&&(this.#t.textTracks[0].mode="showing"),window.localStorage.setItem(o.is+":captions","1")):(this.$.capIcon="captions_off",this.#t?.textTracks.length&&(this.#t.textTracks[0].mode="hidden"),window.localStorage.removeItem(o.is+":captions"))}#r(t){this.#t.muted=t,this.$.volIcon=t?"mute":"unmute",this.$.volumeDisabled=t}toggleSound(){this.#r(!this.#t.muted)}setVolume(t){window.localStorage.setItem(o.is+":volume",t);let e=t?t/100:0;this.#t.volume=e,this.$.volumeValue=t}play(){this.$.isYoutube?this.#i?this.#i.command("playVideo"):this.#l():this.#t.play()}pause(){this.#i?.command("pauseVideo"),this.#t.pause()}seek(t){this.#i?.command("seekTo",t,!0),this.#t.currentTime=Math.max(0,Math.min(t,this.#t.duration||0))}init$={src:"",ppIcon:"play",volIcon:"unmute",capIcon:"captions_off",totalTime:"00:00",currentTime:"00:00",progressCssWidth:"0",noSubtitles:!0,volumeDisabled:!1,volumeValue:100,isYoutube:!1,isPlayerOpen:!1,coverSrc:"",onPP:()=>{this.togglePlay()},onCap:()=>{this.toggleCaptions()},onMute:()=>{this.toggleSound()},onVolChange:t=>{let e=parseFloat(t.currentTarget.$.value);this.setVolume(e)},progressClicked:t=>{this.#t.currentTime=this.#t.duration*(t.offsetX/this.rect.width)}};#a(){[...this.#t.textTracks].forEach(t=>{t.mode="hidden"}),window.localStorage.getItem(o.is+":captions")&&this.toggleCaptions()}#n(t=this.#t.textTracks[0]){let e=this.ref.toolbar,i=e.offsetHeight&&e.offsetHeight+parseFloat(getComputedStyle(e).bottom)+T,s=this.#t.clientHeight;if(!("lineAlign"in VTTCue.prototype)){this.style.setProperty("--captions-space",`${i*1.2}px`);return}if(!s)return;let r=CSS.supports("-moz-appearance","none")?"center":"end";for(let n of t?.cues||[])(n.line==="auto"||n.lineAlign===r)&&(n.snapToLines=!1,n.lineAlign=r,n.line=100*(1-i/s))}onResize(){super.onResize(),this.#n()}#h(){this.hasAttribute("loop")&&(this.#t.loop=!0),this.hasAttribute("muted")&&this.#r(!0)}async init(){let t=++this.#s;this.#e?.destroy(),this.#e=null,this.closePlayer(),this.#t.removeAttribute("src");let e=this.srcData.showCover?this.srcData.coverUrl:"";if(this.$.isYoutube=!!this.srcData.youtubeId,this.$.isYoutube){this.$.coverSrc=e,this.#t.replaceChildren(),this.#t.load(),this.$.progress=100;return}this.#t.poster=e,this.#t.autoplay=!!this.srcData.autoplay;let i=this.srcData.tracks||[],s=i.map(r=>S("track",r));if(this.srcData.hlsSrc){let{Hls:r}=await import("../../../shared/hls-GZ4TIQQF.js");if(t!==this.#s)return;this.#t.replaceChildren(...s),r.isSupported()?(this.#e=new r(i.length?I:{}),this.#e.loadSource(this.srcData.hlsSrc),this.#e.attachMedia(this.#t)):this.#t.src=this.srcData.hlsSrc,this.$.noSubtitles=!this.srcData.hlsSubtitles&&!i.length,i.length&&this.#a()}else this.$.noSubtitles=!i.length,this.#t.replaceChildren(...this.srcData.sources.map(r=>S("source",r)),...s),this.#t.load(),this.#a();this.srcData.hideUi||this.setAttribute("controls",""),this.$.progress=100}get hotspotState(){return{time:this.ref.video?.currentTime??0}}get pictureRect(){if(this.$.isYoutube){let{cover:e}=this.ref;return g(e,{width:e.naturalWidth,height:e.naturalHeight})}let t=this.#t;return t?g(t,{width:t.videoWidth,height:t.videoHeight}):null}get#t(){return this.ref.video}initCallback(){super.initCallback(),this.#h(),this.#t.addEventListener("play",()=>{this.$.ppIcon="pause",this.setAttribute("playback","")}),this.#t.addEventListener("pause",()=>{this.$.ppIcon="play",this.removeAttribute("playback")}),this.#t.addEventListener("loadedmetadata",e=>{this.$.currentTime=d(this.#t.currentTime),this.$.totalTime=d(this.#t.duration)}),this.#t.textTracks.addEventListener("addtrack",({track:e})=>{e.addEventListener("cuechange",()=>{this.#n(e)})}),this.#t.addEventListener("timeupdate",e=>{let i=Math.round(100*(this.#t.currentTime/this.#t.duration));this.$.progressCssWidth=i+"%",this.$.currentTime=d(this.#t.currentTime)});let t=window.localStorage.getItem(o.is+":volume");t&&this.setVolume(parseFloat(t))}destroyCallback(){super.destroyCallback(),this.#i?.destroy(),this.#s++,this.#e?.destroy(),this.#e=null}};l.shadowStyles=w;l.template=x;l.reg("ims-video");
