'use client';
// One place that turns a catalog id into its live demo. Shared by the component
// pages and the landing sections so a component never drifts between them.
import {useState} from 'react';
import {TextMotionDemo} from './TextMotion';
import {MediaDemo} from './MediaDemos';
import {DataDemo} from './DataDemos';
import {OverlayDemo} from './OverlayDemos';
import {MotionDemo} from './MotionDemos';
import {IdeaObject} from './IdeaObject';
import {PatternDemo} from './PatternDemos';
import {FeedbackDemo} from './FeedbackDemos';
import {FormDemo} from './FormDemos';
import {AgenticDemo} from './AgenticDemos';
import {MotionSetDemo} from './MotionSetDemos';
import {SeatPickerDemo} from './SeatPickerDemos';
import {AvatarDemo} from './AvatarDemos';
import {MaterialSwitch} from './MaterialSwitch';
import {DockDemo,MenuDemo} from './DemoGallery';
import {ButtonDemo,HoldDemo,InputDemo,TabsDemo,ToastDemo} from './ControlsDemos';
import styles from './components.module.css';
export function ComponentDemo({id}:{id:string}){const[checked,setChecked]=useState(false);if(id==='settling-text')return <div className={styles.demo}><TextMotionDemo/></div>;if(['scene-gallery','focus-image','kinetic-button'].includes(id))return <MediaDemo id={id}/>;if(['search-choices','material-calendar','material-table'].includes(id))return <DataDemo id={id}/>;if(['material-dialog','confirm-action','material-popover','quiet-tooltip'].includes(id))return <OverlayDemo id={id}/>;if(['thought-deck','material-compare','detail-surface'].includes(id))return <MotionDemo id={id}/>;if(id==='idea-object')return <div className={styles.demo}><IdeaObject title="Make room for a good idea." tags={['Design','Curiosity']} progress={68}/></div>;if(['agentic-badge','agentic-setting','agentic-actions','agentic-track','agentic-table','agentic-steps','agentic-avatars','agentic-stat','agentic-segments','agentic-usage','radius-scale'].includes(id))return <AgenticDemo id={id}/>;if(['scroll-reveal','number-pop','text-swap','success-check','error-shake','card-fan','sliding-tabs','marquee-row','skeleton-reveal'].includes(id))return <MotionSetDemo id={id}/>;if(id==='seat-picker')return <SeatPickerDemo/>;if(id==='thinker-avatar')return <div className={styles.demo}><AvatarDemo/></div>;if(['composer','plan','agent','receipt','commands','file'].includes(id))return <PatternDemo id={id}/>;if(['accordion','ring','meter','empty','notice','snippet','breadcrumbs','pagination'].includes(id))return <FeedbackDemo id={id}/>;if(['checkbox','choices','slider','stepper','select','note','tags','rating'].includes(id))return <FormDemo id={id}/>;if(id==='switch')return <div className={styles.demo}><MaterialSwitch checked={checked} onChange={setChecked} label="Warm lighting" description={checked?'Warm lighting is on':'Warm lighting is off'}/><p>Click, tap, or focus and press Space.</p></div>;if(id==='dock')return <DockDemo/>;if(id==='menu')return <MenuDemo/>;if(id==='buttons')return <ButtonDemo/>;if(id==='hold-confirm')return <HoldDemo/>;if(id==='input')return <InputDemo/>;if(id==='tabs')return <TabsDemo/>;return <ToastDemo/>;}
