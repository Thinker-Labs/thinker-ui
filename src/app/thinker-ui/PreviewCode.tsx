'use client';
import { useState } from 'react';
import Link from 'next/link';
import { catalog } from './components/catalog';
import WallDemo from './components/WallDemo';
import Fit from './Fit';
import s from './previewcode.module.css';

type Sources = Record<string, string>;
const picks = ['switch', 'hold-confirm', 'dock'];

/** The pitch, proven: the component on the left of the panel, its real source on the right. */
export default function PreviewCode({ sources }: { sources: Sources }) {
  const [pick, setPick] = useState(picks[0]);
  const [tab, setTab] = useState('preview');
  const [status, setStatus] = useState('');

  const item = catalog.find(c => c.id === pick) || catalog[0];
  const files = [
    { id: 'tsx', name: item.file, code: sources[item.file] || '' },
    { id: 'css', name: item.css, code: sources[item.css] || '' },
  ];
  const active = files.find(f => f.id === tab);
  const code = active ? active.code : '';
  const lines = code ? code.split('\n').length : 0;

  async function copy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setStatus(`${active!.name} copied.`);
    } catch {
      setStatus('Copy failed. Select the source and copy it by hand.');
    }
  }

  return (
    <section className={s.section} id="source" aria-labelledby="source-title">
      <div className={s.copy}>
        <p className={s.eyebrow}>Copy, not install</p>
        <h2 id="source-title">
          See it.
          <br />
          <span>Then take the file.</span>
        </h2>
        <p className={s.lede}>
          Every component is two files: the React component and its CSS Module. No package, no provider, no build step.
          Look at one here, copy it, and own it.
        </p>
        <ul className={s.picks}>
          {picks.map(id => {
            const entry = catalog.find(c => c.id === id)!;
            return (
              <li key={id}>
                <button type="button" aria-pressed={pick === id} onClick={() => { setPick(id); setTab('preview'); setStatus(''); }}>
                  <span>{entry.name}</span>
                  <small>{entry.file} · {entry.css}</small>
                </button>
              </li>
            );
          })}
        </ul>
        <Link className={s.link} href={`/thinker-ui/components#${item.id}`}>
          Open this one in the collection <span aria-hidden="true">↗</span>
        </Link>
      </div>

      <div className={s.panel}>
        <div className={s.toolbar}>
          <div className={s.tabs} role="group" aria-label="Preview or source">
            <button type="button" aria-pressed={tab === 'preview'} onClick={() => setTab('preview')}>Preview</button>
            {files.map(file => (
              <button key={file.id} type="button" aria-pressed={tab === file.id} onClick={() => setTab(file.id)}>
                {file.name}
              </button>
            ))}
          </div>
          <button className={s.copyButton} type="button" onClick={copy} disabled={tab === 'preview'}>
            {status.startsWith('Copy failed') ? 'Select and copy' : 'Copy'}
          </button>
        </div>

        {tab === 'preview' ? (
          <div className={s.stage}>
            <Fit><WallDemo id={item.id} /></Fit>
          </div>
        ) : (
          <pre className={s.code} tabIndex={0} aria-label={active!.name}>
            <code>{code}</code>
          </pre>
        )}

        <p className={s.foot} role="status">
          {status || (tab === 'preview'
            ? 'The real component, not a screenshot. Click it.'
            : `${lines} lines · ${active!.name}`)}
        </p>
      </div>
    </section>
  );
}
