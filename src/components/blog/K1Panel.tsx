'use client';

import { useRef, useState } from 'react';

const models = [
  {
    id: 'Astra',
    name: 'GPT-6.3 Astra Ultra',
    views: [
      'The TEELI name sits on the front plate. A thin orange band peeks out behind the focus ring.',
      'A nearly head-on view catches a highlight on the top edge and the left side of the glass.',
    ],
  },
  {
    id: 'Opus',
    name: 'Claude Opus 5.6 Max',
    views: [
      'The TEELI name sits above the body. The orange band wraps around the front of the lens.',
      'The top housing stays in view. The orange ring stands out against the dark lens.',
    ],
  },
];

const rounds = [
  { name: 'Camera build', meta: '7-minute brief · Frame 90 of 180' },
  { name: 'Commercial', meta: '5-minute brief · Frame 180 of 180' },
];

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700';
const action = `inline-flex min-h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-2 text-center text-xs font-semibold text-zinc-900 hover:border-orange-700 hover:text-orange-800 sm:px-3 sm:text-sm ${focus}`;
const option = `cursor-pointer rounded-md px-2 py-2 text-sm font-semibold text-zinc-700 hover:text-orange-800 aria-pressed:bg-orange-700 aria-pressed:text-white sm:px-3 ${focus}`;

export default function K1Panel({ prompts }: { prompts: [string, string] }) {
  const [index, setIndex] = useState(0);
  const [dark, setDark] = useState(false);
  const [status, setStatus] = useState('');
  const disclosure = useRef<HTMLDetailsElement>(null);
  const promptText = useRef<HTMLPreElement>(null);
  const request = useRef(0);
  const round = index + 1;
  const prompt = prompts[index];

  async function copyPrompt() {
    const id = ++request.current;
    try {
      await navigator.clipboard.writeText(prompt);
      if (id === request.current) setStatus(`Round ${round} prompt copied.`);
    } catch {
      if (id !== request.current) return;
      if (disclosure.current) disclosure.current.open = true;
      const text = promptText.current;
      const selection = window.getSelection();
      if (text && selection) {
        text.focus();
        selection.selectAllChildren(text);
      }
      setStatus('Use your device’s Copy command on the prompt below, or download the text file.');
    }
  }

  async function copyImage(model: string, url: string) {
    const id = ++request.current;
    setStatus(`Copying the ${model} PNG…`);
    try {
      if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') throw new Error('Clipboard unavailable');
      // Start the write during the click, even if the PNG is still loading.
      const item = new ClipboardItem({
        'image/png': fetch(url).then(async (response) => {
          if (!response.ok) throw new Error('Image unavailable');
          const data = await response.blob();
          if (data.type !== 'image/png') throw new Error('Invalid PNG');
          return data;
        }),
      });
      await navigator.clipboard.write([item]);
      if (id === request.current) setStatus(`${model} round ${round} PNG copied.`);
    } catch {
      if (id === request.current) setStatus(`Copy unavailable. Use Download PNG under ${model} to save the transparent image.`);
    }
  }

  return (
    <section aria-label="TEELI K1 camera comparison" className="my-7 rounded-2xl border border-zinc-200 bg-white p-3 text-zinc-900 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Choose a round" className="flex rounded-lg bg-zinc-100 p-1">
          {rounds.map(({ name }, i) => (
            <button type="button" className={option} key={name} aria-pressed={index === i}
              onClick={() => {
                if (i === index) return;
                request.current++;
                setStatus('');
                setIndex(i);
              }}>
              <span className="sr-only">Round </span><span className="mr-1.5 text-xs">0{i + 1}</span>{name}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Image background" className="flex rounded-lg bg-zinc-100 p-1">
          {['Grid', 'Dark'].map((label, i) => (
            <button type="button" key={label} className={option} aria-pressed={dark === Boolean(i)}
              onClick={() => setDark(Boolean(i))}>{label}</button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="my-3 text-sm font-medium text-zinc-600">
        Round {round} · {rounds[index].meta}
      </p>
      <div className="grid grid-cols-2 gap-2 sm:gap-4">
        {models.map(({ id, name, views }) => {
          const file = `${id}-R${round}`;
          const url = `/downloads/k1/${file}.png`;
          return (
            <figure key={id} className="flex min-w-0 flex-col rounded-xl border border-zinc-200">
              <div className="relative aspect-[4/3] overflow-hidden rounded-t-xl sm:aspect-[8/5]"
                style={{ background: dark ? 'radial-gradient(ellipse, #52525b, #18181b)' : 'repeating-conic-gradient(#e4e4e7 0 25%, white 0 50%) 0 / 18px 18px' }}>
                {/* Camera previews are pre-sized transparent files. Downloads keep the full PNG. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/blog/k1/${file}.webp`}
                  srcSet={`/blog/k1/${file}-400.webp 400w, /blog/k1/${file}.webp 880w`}
                  sizes="(max-width: 768px) 43vw, 330px"
                  width={880} height={round === 1 ? (id === 'Astra' ? 583 : 611) : (id === 'Astra' ? 557 : 605)}
                  loading="lazy" decoding="async"
                  alt={`TEELI K1 by ${name}, round ${round}. ${views[index]}`}
                  className="absolute inset-0 h-full w-full object-contain p-1.5 sm:p-3" />
              </div>
              <figcaption className="flex flex-1 flex-col gap-2 p-2 sm:p-3">
                <strong className="text-sm leading-snug sm:text-base">{name}</strong>
                <div className="mt-auto flex flex-wrap gap-1.5">
                  <button type="button" className={`${action} grow cursor-pointer`}
                    aria-label={`Copy PNG of ${id} round ${round}`} onClick={() => copyImage(id, url)}>Copy PNG</button>
                  <a className={`${action} grow`} download href={url}
                    aria-label={`Download PNG of ${id} round ${round} with transparency`}>Download PNG</a>
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-zinc-600">
        We re-rendered both Blender scenes in Cycles and cropped the transparent margins. GPT-Ada was not used.
      </p>
      <div className="mt-3 flex flex-wrap gap-2 border-t border-zinc-200 pt-3">
        <button type="button" className={`${action} cursor-pointer`} onClick={copyPrompt}>Copy full prompt</button>
        <a className={action} download href={`/downloads/k1/Round-${round}-prompt.txt`}>Download prompt</a>
      </div>
      <p role="status" aria-atomic="true" className="mt-2 text-sm text-orange-900">{status}</p>
      <details ref={disclosure} key={round} className="mt-2">
        <summary className={`w-fit cursor-pointer py-2 text-sm font-semibold text-orange-800 ${focus}`}>
          Read the round {round} prompt
        </summary>
        <pre ref={promptText} tabIndex={0} aria-label={`Original round ${round} prompt`}
          className={`max-h-80 overflow-auto rounded-lg bg-zinc-50 p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] ${focus}`}>{prompt}</pre>
      </details>
    </section>
  );
}
