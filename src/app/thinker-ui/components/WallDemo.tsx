'use client';
import { useState } from 'react';
import { Home, LayoutGrid, BookOpen, UserRound } from 'lucide-react';
import { MaterialButton, MaterialInput, MaterialTabs, MaterialToast } from './MaterialControls';
import { MaterialSwitch } from './MaterialSwitch';
import { HoldToConfirm } from './HoldToConfirm';
import { MaterialCheckbox, ChoiceCards, MaterialSlider, QuantityStepper, MaterialSelect, NoteField, TagPicker, RatingControl } from './FormControls';
import { MaterialDock } from './MaterialDock';
import { MaterialMenu } from './MaterialMenu';
import { MaterialCalendar, MaterialTable, SearchChoices } from './DataControls';
import { SoftAccordion, ProgressRing, StorageMeter, EmptyState, InlineNotice, CopySnippet, BreadcrumbTrail, PageControl } from './FeedbackControls';
import { ChatComposer, PlanSteps, AgentState, CheckReceipt, CommandPalette, FileDropzone } from './WorkspacePatterns';
import { IdeaObject } from './IdeaObject';
import { MaterialDialog, ConfirmAction, MaterialPopover, QuietTooltip } from './OverlayControls';
import { FocusImage, KineticButton, SceneGallery } from './MediaControls';
import { ThoughtDeck, MaterialCompare, DetailSurface } from './MotionControls';
import { ScrollReveal, CountUp, TextSwap, SuccessCheck, ShakeOnError, CardFan, SlidingTabs, MarqueeRow, SkeletonReveal } from './AgenticMotion';
import { AgenticBadge, AgenticSetting, AgenticButton, AgenticSlider, AgenticTable, GuideSteps, AvatarStack, StatDelta, SegmentControl, UsageMeter } from './AgenticControls';
import { RadiusScale } from './RadiusScale';
import { SeatPicker } from './SeatPicker';
import { SettlingText } from './TextMotion';
import { ThinkerAvatar } from './ThinkerAvatar';
import { thinkerCast } from './avatar-cast';
import type { AvatarDefinition } from '@/vendor/open-bot-avatar';
import s from './walldemo.module.css';

const fox = thinkerCast.find(c => c.id === 'fox') as AvatarDefinition;
const materials = [
  { id: 'graphite', label: 'Graphite', detail: 'Quiet depth, cool to the touch.' },
  { id: 'limestone', label: 'Limestone', detail: 'Soft light with a little warmth.' },
  { id: 'clay', label: 'Clay', detail: 'Earthy, imperfect, made by hand.' },
];
const ideas = [
  { id: '1', name: 'A place to begin', category: 'Limestone', progress: 80 },
  { id: '2', name: 'Small rituals', category: 'Clay', progress: 35 },
  { id: '3', name: 'Notes on quiet', category: 'Graphite', progress: 60 },
];
const projects = [
  { name: 'Northwind', status: 'active' as const, statusLabel: 'Active', progress: 100, due: 'Oct 14', people: ['Maya Chen', 'Ben Ito'] },
  { name: 'Acme Co', status: 'pending' as const, statusLabel: 'Pending', progress: 50, due: 'Oct 18', people: ['Ben Ito', 'Carla Ruiz'] },
];
const thoughts = [
  { id: 'notice', title: 'Notice the small things.', description: 'A quieter interface starts with attention.', label: '01 / Notice' },
  { id: 'shape', title: 'Give an idea some shape.', description: 'Make a small thing people understand.', label: '02 / Shape' },
  { id: 'keep', title: 'Keep what feels right.', description: 'Leave only what earns its place.', label: '03 / Keep' },
];
const dockItems = [
  { id: 'home', label: 'Home', icon: <Home />, description: 'Your starting point' },
  { id: 'library', label: 'Library', icon: <LayoutGrid />, description: 'Explore the collection' },
  { id: 'docs', label: 'Docs', icon: <BookOpen />, description: 'Read the source' },
  { id: 'you', label: 'Profile', icon: <UserRound />, description: 'Your preferences' },
];

/** Compact, real renders of every component for the landing wall. Each one is the
 *  component itself at the size a tile can hold, never a screenshot or a mock. */
export default function WallDemo({ id }: { id: string }) {
  const [on, setOn] = useState(true);
  const [num, setNum] = useState(3);
  const [slider, setSlider] = useState(46);
  const [text, setText] = useState('A new idea');
  const [note, setNote] = useState('');
  const [sel, setSel] = useState('calm');
  const [tags, setTags] = useState<string[]>(['Design']);
  const [date, setDate] = useState('2026-11-24');
  const [seats, setSeats] = useState<string[]>([]);
  const [tickets, setTickets] = useState(2);
  const [steps, setSteps] = useState<string[]>(['shape']);
  const [file, setFile] = useState<File | null>(null);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('tabs');
  const [view, setView] = useState('home');
  const [thought, setThought] = useState('notice');
  const [scene, setScene] = useState('coast');
  const [period, setPeriod] = useState('Week');
  const [busy, setBusy] = useState(false);
  const [signal, setSignal] = useState(0);
  const [loading, setLoading] = useState(false);

  switch (id) {
    case 'switch':
      return <MaterialSwitch checked={on} onChange={setOn} label="Warm lighting" description={on ? 'Warm lighting is on' : 'Warm lighting is off'} />;
    case 'buttons':
      return <div className={s.row}><MaterialButton onClick={() => setNum(n => n + 1)}>Get started</MaterialButton><MaterialButton variant="graphite" busy={busy} onClick={() => { setBusy(true); setTimeout(() => setBusy(false), 900) }}>Save</MaterialButton></div>;
    case 'hold-confirm':
      return <HoldToConfirm holdMs={1200} onConfirm={() => setSignal(v => v + 1)}>Hold to delete</HoldToConfirm>;
    case 'input':
      return <MaterialInput label="Project name" value={text} onChange={setText} description="Up to 40 characters" />;
    case 'checkbox':
      return <MaterialCheckbox checked={on} onChange={setOn} label="Include notes" description="In the local preview" />;
    case 'choices':
      return <ChoiceCards label="Working style" value={sel} onChange={setSel} items={[{ id: 'calm', label: 'Calm focus', description: 'One thing at a time.' }, { id: 'flow', label: 'Open flow', description: 'Keep ideas in view.' }]} />;
    case 'slider':
      return <MaterialSlider label="Warmth" value={slider} onChange={setSlider} unit="%" />;
    case 'stepper':
      return <QuantityStepper label="Seats" value={num} onChange={setNum} min={1} max={6} />;
    case 'select':
      return <MaterialSelect label="Working style" value={sel} onChange={setSel} items={[{ id: 'calm', label: 'Calm focus' }, { id: 'flow', label: 'Open flow' }, { id: 'review', label: 'Review together' }]} />;
    case 'note':
      return <NoteField label="A note for later" value={note} onChange={setNote} maxLength={240} />;
    case 'tags':
      return <TagPicker label="Interests" items={['Design', 'Code', 'Writing', 'Motion']} value={tags} onChange={setTags} max={3} />;
    case 'rating':
      return <RatingControl label="How does it feel?" value={num} onChange={setNum} />;
    case 'kinetic-button':
      return <KineticButton onClick={() => setSignal(v => v + 1)}>Begin an idea</KineticButton>;
    case 'tabs':
      return <MaterialTabs label="Views" value={tab} onChange={setTab} items={[{ id: 'tabs', label: 'Design', content: 'Shape it first.' }, { id: 'build', label: 'Build', content: 'Then make it work.' }, { id: 'ship', label: 'Ship', content: 'Then let it go.' }]} />;
    case 'dock':
      return <MaterialDock items={dockItems} value={view} onChange={setView} />;
    case 'menu':
      return <MaterialMenu items={dockItems.slice(0, 3)} value={view} onChange={setView} />;
    case 'breadcrumbs':
      return <BreadcrumbTrail items={[{ label: 'Thinker UI', href: '/thinker-ui' }, { label: 'Components', href: '/thinker-ui/components' }, { label: 'Breadcrumbs' }]} />;
    case 'pagination':
      return <PageControl value={num} onChange={setNum} total={5} />;
    case 'toast':
      return <MaterialToast title="Preview ready" description="Nothing was saved." onDismiss={() => setSignal(v => v + 1)} />;
    case 'accordion':
      return <SoftAccordion items={[{ id: 'purpose', title: 'What makes a control feel right?', content: 'A clear purpose, room to breathe, a response you can feel.' }, { id: 'motion', title: 'What about reduced motion?', content: 'The same function, without the movement.' }]} />;
    case 'ring':
      return <ProgressRing value={68} label="Progress" />;
    case 'meter':
      return <StorageMeter used={24} total={50} label="Example storage" />;
    case 'empty':
      return <EmptyState title="A little room" description="An honest next step." action="Create" onAction={() => setSignal(v => v + 1)} />;
    case 'notice':
      return <InlineNotice title="A small thing to check" description="A demo notice, no action needed." tone="warning" />;
    case 'snippet':
      return <CopySnippet text="Make something worth using." label="Copy example text" />;
    case 'composer':
      return <ChatComposer value={note} onChange={setNote} onSubmit={() => setNote('')} />;
    case 'plan':
      return <PlanSteps value={steps} onChange={setSteps} items={[{ id: 'shape', label: 'Find the shape', description: 'Start with the useful interaction.' }, { id: 'build', label: 'Make it work', description: 'Pointer, keyboard and touch.' }]} />;
    case 'agent':
      return <AgentState state="working" message="Illustrative state, not a live agent." onPause={() => { }} onResume={() => { }} />;
    case 'receipt':
      return <CheckReceipt title="The details, checked." checks={[{ label: 'Interaction', passed: true }, { label: 'Keyboard path', passed: true }, { label: 'Browsers', passed: false }]} onInspect={() => setSignal(v => v + 1)} />;
    case 'commands':
      return <CommandPalette items={[{ id: 'idea', label: 'Start an idea', hint: 'Open a new thought' }, { id: 'review', label: 'Review the details', hint: 'A second look' }]} onSelect={() => setSignal(v => v + 1)} />;
    case 'file':
      return <FileDropzone file={file} onChange={setFile} accept=".txt,.md" />;
    case 'idea-object':
      return <IdeaObject title="Make room for a good idea." tags={['Design', 'Curiosity']} progress={68} />;
    case 'material-calendar':
      return <MaterialCalendar value={date} onChange={setDate} label="A day for an idea" />;
    case 'seat-picker':
      return <SeatPicker title="Evening screening" session="Fri 18 Dec · 21:15" poster="/placeholders/poster.webp" screenImg="/placeholders/screen.jpg" tickets={tickets} onTicketsChange={setTickets} value={seats} onChange={setSeats} />;
    case 'thinker-avatar':
      return <ThinkerAvatar definition={fox} state="idle" color="#b9ae97" size={132} />;
    case 'material-dialog':
      return <><MaterialButton onClick={() => setOpen(true)}>Rename this idea</MaterialButton><MaterialDialog open={open} onOpenChange={setOpen} side="center" title="Give it a name." description="A good name is a useful place to start."><p className={s.note}>The dialog opens over the page, the way it will in your app.</p></MaterialDialog></>;
    case 'confirm-action':
      return <><MaterialButton onClick={() => setOpen(true)}>Clear draft</MaterialButton><ConfirmAction open={open} onOpenChange={setOpen} title="Make room for a new thought?" description="This clears an example draft. Nothing else is affected." confirmLabel="Clear preview" onConfirm={() => setSignal(v => v + 1)} /></>;
    case 'material-popover':
      return <MaterialPopover label="A little context" title="A note on materials"><p>Soft depth gives a small action weight.</p></MaterialPopover>;
    case 'quiet-tooltip':
      return <div className={s.big}><QuietTooltip label="Save idea" tip="Keep this idea close.">⌑</QuietTooltip></div>;
    case 'focus-image':
      return <FocusImage src="/placeholders/stairway.webp" alt="Worn stone stairway rising toward a tree" caption="A stone stairway." />;
    case 'search-choices':
      return <SearchChoices items={materials} value={sel} onChange={setSel} label="Choose a material" />;
    case 'material-table':
      return <MaterialTable rows={ideas} caption="Ideas, taking shape." />;
    case 'scene-gallery':
      return <SceneGallery label="Material studies" value={scene} onChange={setScene} items={[
        { id: 'coast', src: '/placeholders/scene-1.webp', alt: 'Fog rolling across a rocky coast at dawn', title: 'The coast', description: 'A little room for possibility.' },
        { id: 'courtyard', src: '/placeholders/scene-2.webp', alt: 'Sunlit courtyard wall with pots and an olive tree', title: 'The courtyard', description: 'Light, texture, a slower pace.' },
      ]} />;
    case 'agentic-table':
      return <AgenticTable caption="Sample projects, sample people." rows={projects} />;
    case 'agentic-avatars':
      return <AvatarStack names={['Maya Chen', 'Ben Ito', 'Carla Ruiz', 'David Okafor', 'Nadia Ali']} max={4} />;
    case 'agentic-stat':
      return <StatDelta label="Components shipped" value="67" delta="14.8%" trend="up" />;
    case 'agentic-usage':
      return <UsageMeter label="Context" total="200K" segments={[{ label: 'Chat', value: 96 }, { label: 'Files', value: 41 }, { label: 'Tools', value: 22 }]} />;
    case 'radius-scale':
      return <RadiusScale />;
    case 'settling-text':
      return <SettlingText as="p" text="An idea starts with a little room." effect="rise" pace={45} />;
    case 'thought-deck':
      return <ThoughtDeck items={thoughts} value={thought} onChange={setThought} />;
    case 'material-compare':
      return <MaterialCompare value={slider} onChange={setSlider} beforeLabel="Graphite" afterLabel="Limestone" before={<div className={s.sample}>Aa</div>} after={<div className={s.sample}>Aa</div>} />;
    case 'detail-surface':
      return <DetailSurface title="There is more to it." summary="A quiet surface with something worth opening."><p>Useful depth, not hidden instructions.</p></DetailSurface>;
    case 'scroll-reveal':
      return <div className={s.stack}><ScrollReveal><div className={s.line}>First line rises in.</div></ScrollReveal><ScrollReveal delay={120}><div className={s.line}>Second follows.</div></ScrollReveal></div>;
    case 'number-pop':
      return <CountUp value={1280} label="Components viewed" />;
    case 'text-swap':
      return <p className={s.swap}>Transaction <TextSwap items={['processing…', 'confirming…', 'settled.']} /></p>;
    case 'success-check':
      return <div className={s.stack}><SuccessCheck on={on} label="Payment sent" /><AgenticButton variant="secondary" onClick={() => setOn(v => !v)}>{on ? 'Reset' : 'Run'}</AgenticButton></div>;
    case 'error-shake':
      return <div className={s.stack}><ShakeOnError signal={signal}><div className={s.field}>John</div></ShakeOnError><AgenticButton variant="secondary" onClick={() => setSignal(v => v + 1)}>Submit with an error</AgenticButton></div>;
    case 'card-fan':
      return <CardFan items={[{ title: 'Stone', subtitle: 'The cover shot' }, { title: 'Linen', subtitle: 'Second pick' }, { title: 'Clay', subtitle: 'Third pick' }]} />;
    case 'sliding-tabs':
      return <SlidingTabs label="Working mode" items={['Plan', 'Debug', 'Ask']} value={tab === 'tabs' ? 'Plan' : 'Debug'} onChange={v => setTab(v === 'Plan' ? 'tabs' : 'debug')} />;
    case 'marquee-row':
      return <MarqueeRow items={['Design systems', 'Motion', 'Radius scale', 'Semantic tokens', 'Keyboard first']} />;
    case 'skeleton-reveal':
      return <div className={s.stack}><SkeletonReveal loading={loading} lines={3}><div className={s.line}>The invoice settled on Oct 14.</div></SkeletonReveal><AgenticButton variant="secondary" busy={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500) }}>Reload</AgenticButton></div>;
    case 'agentic-badge':
      return <div className={s.row}><AgenticBadge tone="active" label="Active" /><AgenticBadge tone="review" label="In review" /><AgenticBadge tone="blocked" label="Blocked" /></div>;
    case 'agentic-setting':
      return <div className={s.stack}><AgenticSetting label="Payment alerts" description="Notify me when a payment clears." checked={on} onChange={setOn} /><AgenticSetting label="Email receipts" description="Send a receipt every time." checked={!on} onChange={v => setOn(!v)} /></div>;
    case 'agentic-actions':
      return <div className={s.row}><AgenticButton onClick={() => setSignal(v => v + 1)}>Get started</AgenticButton><AgenticButton variant="secondary" disabled>Invite sent</AgenticButton></div>;
    case 'agentic-track':
      return <AgenticSlider label="Review progress" value={slider} onChange={setSlider} />;
    case 'agentic-steps':
      return <GuideSteps title="Publishing a component" steps={['Open the collection and choose one.', 'Write the React source and its CSS side by side.', 'Check three widths, light and dark.']} />;
    case 'agentic-segments':
      return <SegmentControl label="Period" options={['Day', 'Week', 'Month', 'Year']} value={period} onChange={setPeriod} />;
    default:
      return null;
  }
}
