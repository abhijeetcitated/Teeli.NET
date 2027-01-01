'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';
import evidence from '../../../public/downloads/ai-blender/scene-checks.json';

const paths = [
  {
    symptom: 'Connected, but the scene read fails',
    title: 'Check the add-on inside Blender',
    step: 'In the community add-on, press N in the 3D Viewport and open MCP for Blender. If it says Not connected, click Connect to MCP server. In our practice file the button changed to Disconnect.',
    expect: 'Request a new scene read. The reply should include the name of the object you just selected in Blender.',
  },
  {
    symptom: 'Blender tools are missing',
    title: 'Check the current client and project',
    step: 'Open the client’s list of MCP servers. In Claude Code, use /mcp in the project where you installed the server. If Blender is disabled, enable the existing trusted entry. Check that the client and the Blender add-on belong to the same integration.',
    expect: 'Find a scene inspection tool in the current session before trying a scene read.',
  },
  {
    symptom: 'Windows shows spawn uvx ENOENT',
    title: 'Find the launcher first',
    step: 'In a fresh PowerShell window, run Get-Command uvx -CommandType Application. Compare the path it returns with your client’s launcher. If the command fails, check the uv installation. After a path change, quit the client completely and reopen it.',
    expect: 'The launcher should start and the client should list Blender tools. Then check the listener in Blender.',
  },
  {
    symptom: 'The port or address is different',
    title: 'Compare the two local endpoints',
    step: 'Read the address in Blender and compare it with the address the server tried in the error. For a local setup, match the two loopback ports. The 9876 shown below was our test port. Keep your service local.',
    expect: 'The next read should reach the intended Blender window. Check the active object to distinguish two open files.',
  },
  {
    symptom: 'Old scene or wrong selection',
    title: 'Make the second result unpredictable',
    step: 'Select one object in the Outliner, ask for a fresh read, then select another object in that window. Repeat the same prompt without telling the assistant either name. If the first name keeps coming back, check for another Blender window or a stale client session.',
    expect: 'The active name should change. A blank selection alone can be valid, so compare the active field too.',
  },
  {
    symptom: 'A camera or import request timed out',
    title: 'Look for a partial edit before retrying',
    step: 'Check the Outliner for the new object, then the timeline for keys. A timed-out request may already have changed the file. Wait until Blender responds, then ask for a small read.',
    expect: 'If the read succeeds, compare the existing result with the requested change. Retry only the missing work.',
  },
];

const prompt = 'Use the connected Blender tool to read the live scene now. Return only the scene name, active object and selected object names. If a field is unavailable, say so. If the read fails, return the first error. Do not edit, run a script, save or reuse an earlier response.';

export default function ConnectionCheck() {
  const [index, setIndex] = useState(0);
  const [copy, setCopy] = useState('Copy test');
  const [confirmed, setConfirmed] = useState(false);
  const text = useRef<HTMLParagraphElement>(null);
  const item = paths[index];

  async function copyTest() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopy('Copied');
    } catch {
      if (text.current) {
        const selection = window.getSelection();
        selection?.selectAllChildren(text.current);
      }
      setCopy('Copy the selected prompt');
    }
  }

  return (
    <section id="connection-check" className="mt-6 mb-10 scroll-mt-24 text-zinc-800" aria-labelledby="check-heading">
      <h2 id="check-heading" className="text-xl font-bold tracking-tight">Where did the read stop?</h2>
      <p className="mt-2 text-sm leading-6 text-zinc-600">
        Choose the message you see. This guide never connects to your computer.
      </p>
      <label className="mt-4 block text-sm font-semibold">
        Symptom
        <select
          className="mt-1 block min-h-12 w-full rounded-lg border border-zinc-400 bg-white px-2 text-base font-normal focus-visible:outline-2 focus-visible:outline-emerald-700"
          value={index}
          onChange={event => {
            setIndex(Number(event.target.value));
            setConfirmed(false);
            setCopy('Copy test');
          }}
        >
          {paths.map((path, i) => <option value={i} key={path.symptom}>{path.symptom}</option>)}
        </select>
      </label>
      <div className="mt-3 rounded-xl bg-[#f0f5ed] p-4 leading-7 sm:p-5" aria-live="polite" aria-atomic="true">
        <h3 className="font-bold text-emerald-950">{item.title}</h3>
        <p className="mt-1">{item.step}</p>
        <p className="mt-3"><strong>Next check.</strong> {item.expect}</p>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold">Read once, change selection, read again</h3>
        <button type="button" onClick={copyTest} aria-live="polite"
          className="min-h-11 cursor-pointer rounded-lg bg-[#08624f] px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900">
          {copy}
        </button>
      </div>
      <p ref={text} className="mt-3 border-l-2 border-emerald-700 pl-4 text-[15px] leading-6">{prompt}</p>
      <p className="mt-4 text-sm leading-6 text-zinc-600">
        We stopped the listener in one practice scene. For the retry we opened a fresh one,
        which is why the mesh changes from Opal to Kiwi. These are the saved Blender screenshots and tool replies.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          { file: 'mcp-08', width: 620, height: 189, title: 'Listener stopped', alt: 'Blender sidebar showing Not connected on port 9876', result: evidence.stopped },
          { file: 'mcp-recovery', width: 634, height: 259, title: 'Read recovered', alt: 'Blender sidebar connected with Kiwi-4551 selected', result: evidence['claude-recovery'] },
        ].map(example => (
          <figure className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-200" key={example.file}>
            <a href={'/blog/ai-blender/' + example.file + '.webp'}
              className="flex aspect-[2.35] items-center bg-[#282828]" aria-label={'Enlarge screenshot of ' + example.title.toLowerCase()}>
              <Image unoptimized className="h-auto w-full" width={example.width} height={example.height} src={'/blog/ai-blender/' + example.file + '.webp'} alt={example.alt} />
            </a>
            <figcaption className="p-3 text-sm leading-6">
              <strong>{example.title}</strong>
              <code className="mt-1 block text-xs leading-5 text-zinc-700 [overflow-wrap:anywhere]">{example.result}</code>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-4 text-sm leading-6">
        In the live Codex test, the active name went from <b>Kiwi-4551</b> to <b>Light</b> after we clicked the light.{' '}
        <a className="font-semibold text-emerald-800 underline underline-offset-4" href="/downloads/ai-blender/scene-checks.json">Read all saved responses</a>
      </p>
      <button type="button" disabled={confirmed} onClick={() => {
        setConfirmed(true);
        trackEvent('fix_confirm', { guide: 'blender_mcp', symptom: item.symptom });
      }} className="mt-3 min-h-11 cursor-pointer rounded-lg border border-emerald-700 px-3 text-sm font-semibold text-emerald-900 enabled:hover:bg-emerald-50 disabled:cursor-default">
        {confirmed ? 'Confirmed by you' : 'My second read matched the new selection'}
      </button>
      {confirmed && <p role="status" className="mt-2 text-sm">That confirms a fresh scene read. Keep the working settings and save a separate copy before testing edits.</p>}
    </section>
  );
}
