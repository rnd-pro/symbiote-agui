import{a as o}from"./chunk-5EXPQWQW.js";import{c as i}from"./chunk-PMKLQITK.js";var t=class extends o{renderCallback(){this.sub("^progress",e=>{this.style.width=e+"%",e>=98?window.setTimeout(()=>{this.setAttribute("finished","");let s=()=>{this.style.display="none",this.removeEventListener("transitionend",s)};this.addEventListener("transitionend",s)},1e3):e<=3&&(this.removeAttribute("finished"),this.style.display="block")})}};t.rootStyles=i`
  ims-progress-bar {
    position: absolute;
    background-color: var(--color-progress, currentColor);
    height: 2px;
    bottom: 0;
    left: 0;
    transition: 0.8s;
    pointer-events: none;
    
    &[finished] {
      opacity: 0;
    }
  }
`;t.reg("ims-progress-bar");
