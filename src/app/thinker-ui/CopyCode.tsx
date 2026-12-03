'use client';
import { useState } from 'react';
import s from './source.module.css';

/** A code block with a Copy button. */
export default function CopyCode({ code, label }: { code: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className={s.codeWrap}>
      <pre className={s.code} tabIndex={0} aria-label={label}><code>{code}</code></pre>
      <button
        type="button"
        className={s.copyBtn}
        onClick={() => {
          navigator.clipboard?.writeText(code).then(() => { setDone(true); setTimeout(() => setDone(false), 1600); }).catch(() => {});
        }}
      >
        {done ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}
