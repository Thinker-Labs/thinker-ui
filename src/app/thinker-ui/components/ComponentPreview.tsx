'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {TextMotionDemo} from './TextMotion';
import {MediaDemo} from './MediaDemos';
import {DataDemo} from './DataDemos';
import {OverlayDemo} from './OverlayDemos';
import {MotionDemo} from './MotionDemos';
import {IdeaObject} from './IdeaObject';
import {PatternDemo} from './PatternDemos';
import {FeedbackDemo} from './FeedbackDemos';
import {FormDemo} from './FormDemos';
import { componentIcons } from './componentIcons';
import {AgenticDemo} from './AgenticDemos';
import {MotionSetDemo} from './MotionSetDemos';
import {SeatPickerDemo} from './SeatPickerDemos';
import {AvatarDemo} from './AvatarDemos';
import {MaterialSwitch} from './MaterialSwitch';
import {DockDemo,MenuDemo} from './DemoGallery';
import {ButtonDemo,InputDemo,TabsDemo,ToastDemo} from './ControlsDemos';
import {BrandMark} from '../BrandMark';
import {ThemeButton,SoundToggle} from '../ThemeControls';
import {catalog} from './catalog';
import propsReference from './props-reference.json';
const packages=[
 {name:'Controls',blurb:'Type, toggle, submit',categories:['Controls']},
 {name:'Navigation',blurb:'Move between views',categories:['Navigation']},
 {name:'Overlays',blurb:'Ask, confirm, dismiss',categories:['Overlays']},
 {name:'Feedback',blurb:'Status and response',categories:['Feedback']},
 {name:'Data display',blurb:'Show and compare',categories:['Data display']},
 {name:'Patterns',blurb:'Whole flows',categories:['Patterns']},
 {name:'Motion',blurb:'Reveal and transition',categories:['Motion']},
 {name:'Agentic',blurb:'Agent UI',categories:['Agentic']},
];
const GROUP_NAMES=packages.map(p=>p.name);
function packageOf(category:string){return (packages.find(p=>p.categories.includes(category))||packages[0]).name}
const starterTheme=`/* Add to your app stylesheet. Switch data-theme on a wrapper. */
.thinker-theme {
  color-scheme: dark;
  --ui-bg: #191919;
  --ui-text: #f4f1e9;
  --ui-muted: #aaa49a;
  --ui-control: #30302e;
  --ui-well: #222221;
  --ui-focus: #e8d9b5;
  --ui-error: #efb1a3;
  --ui-material-top: #646462;
  --ui-material-bottom: #242423;
  --ui-material-ink: #eee8dc;
  --ui-material-muted: #b5b0a4;
  --ui-material-active: #9b998f88;
}
.thinker-theme[data-theme="light"] {
  color-scheme: light;
  --ui-bg: #eeeae2;
  --ui-text: #292820;
  --ui-muted: #59554b;
  --ui-control: #d9d4c9;
  --ui-well: #e1dcd0;
  --ui-focus: #675b42;
  --ui-error: #a43f31;
  --ui-material-top: #e2ddd0;
  --ui-material-bottom: #b4ad9d;
  --ui-material-ink: #333127;
  --ui-material-muted: #625b4d;
  --ui-material-active: #fff9eb99;
}`;
import styles from './components.module.css';
function FitBox({children}:{children:React.ReactNode}){
 const box=useRef<HTMLDivElement>(null);const inner=useRef<HTMLDivElement>(null);const[k,setK]=useState(1);
 useEffect(()=>{const b=box.current,i=inner.current;if(!b||!i)return;
  const fit=()=>{const bh=b.clientHeight,ih=i.scrollHeight,bw=b.clientWidth,iw=i.scrollWidth;if(!ih||!bw)return;
   setK(Math.min(1,(bw-16)/Math.max(iw,bw),(bh-16)/ih));};
  fit();const ro=new ResizeObserver(fit);ro.observe(b);ro.observe(i);return()=>ro.disconnect();},[]);
 return <div ref={box} className={styles.fitBox}><div ref={inner} className={styles.fitInner} style={{transform:`scale(${k})`}}>{children}</div></div>;
}
function Preview({id}:{id:string}){const[checked,setChecked]=useState(false);if(id==='settling-text')return <div className={styles.demo}><TextMotionDemo/></div>;if(['scene-gallery','focus-image','kinetic-button'].includes(id))return <MediaDemo id={id}/>;if(['search-choices','material-calendar','material-table'].includes(id))return <DataDemo id={id}/>;if(['material-dialog','confirm-action','material-popover','quiet-tooltip'].includes(id))return <OverlayDemo id={id}/>;if(['thought-deck','material-compare','detail-surface'].includes(id))return <MotionDemo id={id}/>;if(id==='idea-object')return <div className={styles.demo}><IdeaObject title="Make room for a good idea." tags={['Design','Curiosity']} progress={68}/></div>;if(['agentic-badge','agentic-setting','agentic-actions','agentic-track','agentic-table','agentic-steps','agentic-avatars','agentic-stat','agentic-segments','agentic-usage','radius-scale'].includes(id))return <AgenticDemo id={id}/>;if(['scroll-reveal','number-pop','text-swap','success-check','error-shake','card-fan','sliding-tabs','marquee-row','skeleton-reveal'].includes(id))return <MotionSetDemo id={id}/>;if(id==='seat-picker')return <SeatPickerDemo/>;if(id==='thinker-avatar')return <div className={styles.demo}><AvatarDemo/></div>;if(['composer','plan','agent','receipt','commands','file'].includes(id))return <PatternDemo id={id}/>;if(['accordion','ring','meter','empty','notice','snippet','breadcrumbs','pagination'].includes(id))return <FeedbackDemo id={id}/>;if(['checkbox','choices','slider','stepper','select','note','tags','rating'].includes(id))return <FormDemo id={id}/>;if(id==='switch')return <div className={styles.demo}><MaterialSwitch checked={checked} onChange={setChecked} label="Warm lighting" description={checked?'Warm lighting is on':'Warm lighting is off'}/><p>Click, tap, or focus and press Space.</p></div>;if(id==='dock')return <DockDemo/>;if(id==='menu')return <MenuDemo/>;if(id==='buttons')return <ButtonDemo/>;if(id==='input')return <InputDemo/>;if(id==='tabs')return <TabsDemo/>;return <ToastDemo/>;}
export default function ComponentPreview({sources}:{sources:Record<string,string>}){
 const destination=useRef<HTMLHeadingElement>(null);const[navigation,setNavigation]=useState(0);const[rail,setRail]=useState(false);useEffect(()=>{try{if(!localStorage.getItem('thinker-ui-theme')){document.documentElement.dataset.thinkerTheme='light';window.dispatchEvent(new Event('thinker-theme-change'))}}catch{}},[]);
 const[previewWidth,setPreviewWidth]=useState('fluid');const[previewKey,setPreviewKey]=useState(0);const[galleryCategory,setGalleryCategory]=useState('All');const[gallery,setGallery]=useState(false);const[browse,setBrowse]=useState(false);const[active,setActive]=useState('switch');const[query,setQuery]=useState('');const[openPacks,setOpenPacks]=useState<string[]>([packageOf('switch')]);const[tab,setTab]=useState('react');const[status,setStatus]=useState('');
 useEffect(()=>{function sync(){const id=location.hash.slice(1);setGallery(id===''||id==='gallery');if(catalog.some(c=>c.id===id)){setActive(id);setOpenPacks(o=>{const n=packageOf(catalog.find(c=>c.id===id)!.category);return o.includes(n)?o:[...o,n]});setTab('react');setStatus('')}}sync();function navigate(){sync();setBrowse(false);setNavigation(n=>n+1)}window.addEventListener('hashchange',navigate);return()=>window.removeEventListener('hashchange',navigate)},[]);
 useEffect(()=>{if(!navigation)return;destination.current?.focus({preventScroll:true});destination.current?.scrollIntoView({block:'start',behavior:'instant'})},[navigation]);
 const selected=catalog.find(c=>c.id===active)||catalog[0];const filtered=catalog.filter(c=>(c.name+' '+c.plain+' '+c.category+' '+c.description).toLowerCase().includes(query.trim().toLowerCase()));const galleryItems=filtered.filter(c=>galleryCategory==='All'?true:packageOf(c.category)===galleryCategory);
 const reference=(propsReference as Record<string,{exportName:string;props:{name:string;required:boolean;type:string}[]}>)[selected.id];
 function download(){const filename=tab==='css'?selected.css:selected.file;const url=URL.createObjectURL(new Blob([sources[filename]],{type:'text/plain;charset=utf-8'}));const anchor=document.createElement('a');anchor.href=url;anchor.download=filename;document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 async function copy(){try{await navigator.clipboard.writeText(sources[tab==='css'?selected.css:selected.file]);setStatus('Source copied.')}catch{setStatus('Copy failed. Select the source text to copy.')}}
 return <main className={`${styles.page} thinker-ui-surface`}>
 <div className={styles.mobileBrowse}><button type="button" aria-expanded={browse} aria-controls="collection-browser" onClick={()=>setBrowse(!browse)}>Browse {catalog.length} components <span aria-hidden="true">{browse?'−':'+'}</span></button><span>{gallery?'Collection overview':`${selected.category} / ${catalog.findIndex(c=>c.id===active)+1} of ${catalog.length}`}</span></div><div className={styles.library}><aside id="collection-browser" className={`${styles.sidebar} ${browse?styles.browseOpen:''} ${rail?styles.rail:''}`}><button type="button" className={styles.sheetClose} onClick={()=>setBrowse(false)} aria-label="Close the component list">Close</button><div className={styles.sideBrand}><Link href="/thinker-ui" className={styles.libraryBrand}><BrandMark/>Thinker UI</Link></div><button type="button" className={styles.railToggle} aria-pressed={rail} aria-label={rail?"Expand the component list":"Collapse the component list"} onClick={()=>setRail(!rail)}><span aria-hidden="true">{rail?"»":"«"}</span></button><div className={styles.sideIntro}><a href="#gallery" className={styles.galleryLink}>Collection overview ↗</a><h1>Components<span>{catalog.length}</span></h1></div><label className={`${styles.searchLabel} ${gallery?styles.searchMuted:""}`}>Find a component<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search collection"/></label><nav aria-label="Component collection">{packages.map(pack=>{const items=filtered.filter(c=>pack.categories.includes(c.category));if(!items.length)return null;const isOpen=query.trim()?true:openPacks.includes(pack.name);return <div key={pack.name} className={styles.pack} data-open={isOpen}><button type="button" className={styles.packHead} title={rail?pack.name:undefined} aria-label={pack.name} aria-expanded={isOpen} onClick={()=>setOpenPacks(o=>o.includes(pack.name)?o.filter(n=>n!==pack.name):[...o,pack.name])}><span className={styles.packLabel}><strong>{pack.name}</strong><small>{pack.blurb}</small></span><span className={styles.packInitial} aria-hidden="true">{pack.name.slice(0,2)}</span><em>{items.length}</em><i aria-hidden="true"/></button>{(isOpen||rail)&&<div className={styles.packItems}>{items.map(c=>{const Icon=componentIcons[c.id];return <a href={`#${c.id}`} key={c.id} title={c.plain} aria-label={c.plain} aria-current={!gallery&&active===c.id?'page':undefined}>{Icon?<Icon className={styles.itemIcon} size={15} strokeWidth={1.7} aria-hidden="true"/>:null}<span className={styles.itemLabel}>{c.plain}</span></a>})}</div>}</div>})}{!filtered.length&&<p className={styles.empty}>No matches. Try a different word.</p>}</nav><div className={styles.sideControls}><SoundToggle/><ThemeButton/></div><p className={styles.sideNote}>Early previews.<br/>Copy and adapt the source.</p></aside>
 {gallery?<section className={styles.gallery} aria-label="Component gallery"><p className={styles.galleryEyebrow}>The collection / {catalog.length} components</p><h2 ref={destination} tabIndex={-1}>The collection.</h2><p>Every component with a live preview and its full source.</p><div className={styles.galleryTools}><label className={styles.gallerySearch}>Search the collection<input type="search" aria-label="Search gallery" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try gallery, keyboard, motion..."/></label><label className={styles.galleryPurpose}>Browse by purpose<select aria-label="Gallery purpose" value={galleryCategory} onChange={e=>setGalleryCategory(e.target.value)}>{['All',...GROUP_NAMES].map(category=><option key={category} value={category}>{category}</option>)}</select></label><fieldset className={styles.galleryFilters}><legend>Browse by purpose</legend>{['All',...GROUP_NAMES].map(category=><button type="button" aria-pressed={galleryCategory===category} key={category} onClick={()=>setGalleryCategory(category)}>{category}</button>)}</fieldset><p role="status" className={styles.galleryCount}>{galleryItems.length} {galleryItems.length===1?'component':'components'}{query.trim()?` matching “${query.trim()}”`:galleryCategory==='All'?' in the collection':` in ${galleryCategory.toLowerCase()}`}</p></div>{!galleryItems.length?<div className={styles.galleryEmpty}><h3>No matches.</h3><p>Try another word or reset the filters.</p><button type="button" onClick={()=>{setQuery('');setGalleryCategory('All')}}>Reset gallery</button></div>:<div className={styles.galleryGrid}>{galleryItems.map(item=>{const id=item.id;return <section key={id} className={styles.galleryCard}><FitBox>{id==='settling-text'?<div className={styles.curatedHead}>An idea starts<br/>with a little room.</div>:<Preview id={id}/>}</FitBox><a href={`#${id}`}><span>{packageOf(item.category)}</span><strong>{item.plain}<span aria-hidden="true">↗</span></strong></a></section>})}</div>}</section>:<article className={styles.workspace} aria-label={`${selected.name} component`}><div className={styles.title}><div><p>{selected.category} / {selected.plain}</p><h2 ref={destination} tabIndex={-1}>{selected.plain}</h2>{selected.name!==selected.plain?<p className={styles.altName}>{selected.name}</p>:null}</div><span>React + CSS Modules</span></div><p className={styles.lead}>{selected.description}</p><section className={styles.previewBlock} aria-label="Live preview"><div className={styles.previewTools}><label>Preview width<select aria-label="Preview width" value={previewWidth} onChange={e=>setPreviewWidth(e.target.value)}><option value="fluid">Fill space</option><option value="320">Compact (320px)</option><option value="640">Wide (640px)</option></select></label><button type="button" onClick={()=>{setPreviewKey(k=>k+1);setStatus('Preview reset.')}}>Reset preview <span aria-hidden="true">↺</span></button></div><div className={styles.previewStage}><div className={styles.previewFrame} style={{maxWidth:previewWidth==='fluid'?'100%':`${previewWidth}px`}}><Preview key={`${active}-${previewKey}`} id={active}/></div></div><p className={styles.previewHint}>Real component width, contained in this page. This is not a device emulator.</p></section><details className={styles.detailsFold} open><summary>Use it in your app <span>Setup, usage and what you copy</span></summary><div className={styles.details}><div><h3>Use it in your app.</h3><ol className={styles.setupSteps}><li>Save both source files in the same folder. Keep the CSS Module filename unchanged.</li><li>Import the named component shown below. In Next.js, keep interactive parent state in a client component.</li><li>Pass your own state and callbacks. No package install command or backend is required by these previews.</li></ol><details className={styles.setupTheme}><summary>Start with light and dark tokens</summary><p>Optional base colors for a wrapper with <code>className=&quot;thinker-theme&quot;</code>. Set <code>data-theme=&quot;light&quot;</code> for light mode. Material-specific colors also have fallbacks in the component CSS. This snippet does not add a theme switch or save a preference.</p><pre tabIndex={0}><code>{starterTheme}</code></pre></details><h3>Usage.</h3><pre className={styles.usage}><code>{selected.usage}</code></pre><p>Controlled values belong to your app. The preview uses local state and does not save or send data.</p></div><div><h3>What you copy.</h3><p>Save <code>{selected.file}</code> and <code>{selected.css}</code> together. Requires React, TypeScript and CSS Modules. Shared source modules export related controls, so keep the named export you need. Theme tokens use CSS variables with standalone fallbacks.</p><p>Tested in Chrome with keyboard, touch-sized layouts and reduced motion. Broader browser and assistive-technology testing is still ahead. Not an npm release.</p></div></div></details><section className={styles.sourceBlock} aria-label="Source"><div className={styles.toolbar}><div role="group" aria-label="Source files">{['react','css'].map(t=><button type="button" key={t} aria-pressed={tab===t} onClick={()=>{setTab(t);setStatus('')}}>{t==='react'?'React source':'CSS source'}</button>)}</div></div><div className={styles.sourceTools}><span><code>{tab==='css'?selected.css:selected.file}</code><small>{tab==='css'?'CSS Module':'React · TypeScript'}</small></span><div><button type="button" onClick={copy}>Copy source</button><button type="button" onClick={download}>Save file <span aria-hidden="true">↓</span></button></div></div><pre className={styles.code} tabIndex={0}><code>{sources[tab==='css'?selected.css:selected.file]}</code></pre><p className={styles.copyStatus} role="status">{status}</p></section><details className={styles.apiDetails} open><summary>Props reference <span>{reference.exportName} · {reference.props.length} props</span></summary><p>From the component TypeScript definition. Required props need a value; callbacks connect it to your app.</p><div className={styles.apiTableWrap} tabIndex={0} role="region" aria-label="Scrollable props reference"><table className={styles.apiTable}><caption>{reference.exportName} props</caption><thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Required</th></tr></thead><tbody>{reference.props.map(prop=><tr key={prop.name}><th scope="row"><code>{prop.name}</code></th><td><code>{prop.type}</code></td><td>{prop.required?'Yes':'No'}</td></tr>)}</tbody></table></div><p>Item types and defaults are defined in <code>{selected.file}</code>. Shared modules may export more than this component.</p></details><nav className={styles.pager} aria-label="Explore components">{[-1,1].map(delta=>{const item=catalog[(catalog.findIndex(c=>c.id===active)+delta+catalog.length)%catalog.length];return <a key={delta} href={`#${item.id}`}><span>{delta<0?'← Previous':'Next →'}</span>{item.name}</a>})}</nav></article>}</div><footer className={styles.footer}>Thinker UI · In progress, built in the open.</footer></main>
}
