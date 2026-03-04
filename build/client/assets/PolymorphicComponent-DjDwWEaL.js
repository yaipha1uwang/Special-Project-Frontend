import{y as m,z as v,A as E,B as M,r as d}from"./chunk-D4RADZKF-BI4Ipk9v.js";if(typeof window<"u"){const r={NEXT_PUBLIC_VAPID_PUBLIC_KEY:"BIS96FQY-bNZ3NlJEhX1WSf-4a-qFDRbQPQMW0t96Otwx3UoLUCfN_TU8rUynxz_m2w1aPJ_EVYMpapw6r7uH3Q"};globalThis.process??(globalThis.process={});const t=globalThis.process.env??{};globalThis.process.env=new Proxy(Object.assign({},r,t),{get(n,o){return o in n?n[o]:void 0},has(){return!0}})}function I(r){return function(){const n={params:M(),loaderData:E(),actionData:v(),matches:m()};return d.createElement(r,n)}}if(typeof window<"u"){const r={NEXT_PUBLIC_VAPID_PUBLIC_KEY:"BIS96FQY-bNZ3NlJEhX1WSf-4a-qFDRbQPQMW0t96Otwx3UoLUCfN_TU8rUynxz_m2w1aPJ_EVYMpapw6r7uH3Q"};globalThis.process??(globalThis.process={});const t=globalThis.process.env??{};globalThis.process.env=new Proxy(Object.assign({},r,t),{get(n,o){return o in n?n[o]:void 0},has(){return!0}})}const R="data-render-id";function g(r,t){const n=Math.max(r,t),o=`
    <svg width="${n}" height="${n}" viewBox="0 0 895 895" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect width="895" height="895" fill="#E9E7E7"/>
<g>
<line x1="447.505" y1="-23" x2="447.505" y2="901" stroke="#C0C0C0" stroke-width="1.00975"/>
<line x1="889.335" y1="447.505" x2="5.66443" y2="447.505" stroke="#C0C0C0" stroke-width="1.00975"/>
<line x1="889.335" y1="278.068" x2="5.66443" y2="278.068" stroke="#C0C0C0" stroke-width="1.00975"/>
<line x1="889.335" y1="57.1505" x2="5.66443" y2="57.1504" stroke="#C0C0C0" stroke-width="1.00975"/>
<line x1="61.8051" y1="883.671" x2="61.8051" y2="6.10572e-05" stroke="#C0C0C0" stroke-width="1.00975"/>
<line x1="282.495" y1="907" x2="282.495" y2="-30" stroke="#C0C0C0" stroke-width="1.00975"/>
<line x1="611.495" y1="907" x2="611.495" y2="-30" stroke="#C0C0C0" stroke-width="1.00975"/>
<line x1="832.185" y1="883.671" x2="832.185" y2="6.10572e-05" stroke="#C0C0C0" stroke-width="1.00975"/>
<line x1="889.335" y1="827.53" x2="5.66443" y2="827.53" stroke="#C0C0C0" stroke-width="1.00975"/>
<line x1="889.335" y1="606.613" x2="5.66443" y2="606.612" stroke="#C0C0C0" stroke-width="1.00975"/>
<line x1="4.3568" y1="4.6428" x2="889.357" y2="888.643" stroke="#C0C0C0" stroke-width="1.00975"/>
<line x1="-0.3568" y1="894.643" x2="894.643" y2="0.642772" stroke="#C0C0C0" stroke-width="1.00975"/>
<circle cx="447.5" cy="441.5" r="163.995" stroke="#C0C0C0" stroke-width="1.00975"/>
<circle cx="447.911" cy="447.911" r="237.407" stroke="#C0C0C0" stroke-width="1.00975"/>
<circle cx="448" cy="442" r="384.495" stroke="#C0C0C0" stroke-width="1.00975"/>
</g>
</svg>
`;return`data:image/svg+xml;utf8,${encodeURIComponent(o)}`}function _(r){const t=d.useRef(null);return r&&"instance"in r?t:r??t}const T=d.forwardRef(function({as:t,children:n,renderId:o,onError:w,...y},p){const f=t==="img"?{...y,onError:e=>{typeof w=="function"&&w(e);const s=e.currentTarget,{width:a,height:l}=s.getBoundingClientRect();s.dataset.hasFallback="1",s.onerror=null,s.src=g(Math.round(a)||128,Math.round(l)||128),s.style.objectFit="cover"}}:y,c=_(p);return d.useEffect(()=>{const e=c&&"current"in c?c.current:null;if(!e)return;if(t!=="img"){const a=()=>{const{width:u,height:i}=e.getBoundingClientRect();return g(Math.round(u)||128,Math.round(i)||128)},l=()=>{e.dataset.hasFallback="1",e.style.backgroundImage=`url("${a()}")`,e.style.backgroundSize="cover"},h=()=>{const u=getComputedStyle(e).backgroundImage,i=/url\(["']?(.+?)["']?\)/.exec(u),C=i==null?void 0:i[1];if(!C)return;const k=new Image;k.onerror=l,k.src=C};h();const x=new ResizeObserver(([u])=>{if(!e.dataset.hasFallback)return;const{width:i,height:C}=u.contentRect;e.style.backgroundImage=`url("${g(Math.round(i)||128,Math.round(C)||128)}")`});x.observe(e);const b=new MutationObserver(h);return b.observe(e,{attributes:!0,attributeFilter:["style","class"]}),()=>{x.disconnect(),b.disconnect()}}if(!e.dataset.hasFallback)return;const s=new ResizeObserver(([a])=>{const{width:l,height:h}=a.contentRect;e.src=g(Math.round(l)||128,Math.round(h)||128)});return s.observe(e),()=>s.disconnect()},[t,c]),d.createElement(t,Object.assign({},f,{ref:c,...o?{[R]:o}:void 0}),n)});export{T as C,I as w};
