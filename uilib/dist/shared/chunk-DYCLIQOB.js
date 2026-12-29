function o(n){let e=document.createElement("a");if(e.href=n,e.protocol==="javascript:"){console.warn(`[IMS] Script link is not opened: ${n}`);return}window.open(n,"_blank")}export{o as a};
