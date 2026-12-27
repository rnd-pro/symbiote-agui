import{a as l}from"./chunk-5EXPQWQW.js";import{c as n}from"./chunk-PMKLQITK.js";import{b as a}from"./chunk-XT62HS7X.js";function c(s){let e=Number.isFinite(s)?Math.floor(s):0,i=Math.floor(e/3600),r=[Math.floor(e/60)%60,e%60].map(o=>String(o).padStart(2,"0")).join(":");return i?`${i}:${r}`:r}var t=class extends l{init$={cssLeft:"50%",barActive:!1,value:50,disabled:null,onChange:e=>{e.preventDefault(),e.stopPropagation(),this.$.value=parseFloat(this._range.value),this.dispatchEvent(new Event("change"))}};renderCallback(){this._range=this.ref.range,[...this.attributes].forEach(e=>{["style","ref"].includes(e.name)||this.ref.range.setAttribute(e.name,e.value)}),this.sub("value",e=>{let i=e/100*100;this.$.cssLeft=`${i}%`}),this.sub("disabled",e=>{this._range.disabled=e!==null}),this.defineAccessor("value",e=>{this.$.value=e})}};t.rootStyles=n`
ims-range {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: var(--ui-size);
}

ims-range[disabled] {
  opacity: .3;
  pointer-events: none;
}

ims-range datalist {
  display: none;
}

ims-range input {
  width: 100%;
  height: 100%;
  opacity: 0;
}

ims-range .track-wrapper {
  position: absolute;
  right: 10px;
  left: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 2px;
  user-select: none;
  pointer-events: none;
}

ims-range .track {
  position: absolute;
  right: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 2px;
  background-color: currentColor;
  border-radius: 2px;
  opacity: 0.5;
}

ims-range .slider {
  position: absolute;
  width: 16px;
  height: 16px;
  background-color: currentColor;
  border-radius: 100%;
  transform: translateX(-50%);
}

ims-range:has(input:focus-visible) .slider {
  outline: var(--ims-focus-outline, 2px solid currentColor);
  outline-offset: 2px;
}

ims-range .bar {
  position: absolute;
  left: 0;
  height: 100%;
  background-color: currentColor;
  border-radius: 2px;
}

ims-range .caption {
  position: absolute;
  display: inline-flex;
  justify-content: center;
}
`;t.template=a`
<div class="track-wrapper">
  <div class="track"></div>
  <div class="bar" ${{"style.width":"cssLeft","@active":"barActive"}}></div>
  <div class="slider" ${{"style.left":"cssLeft"}}></div>
</div>

<input type="range" ref="range" ${{value:"value",oninput:"onChange"}} />
`;t.bindAttributes({disabled:"disabled"});t.reg("ims-range");export{c as a};
