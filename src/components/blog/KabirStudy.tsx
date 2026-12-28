import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Image from 'next/image';
import type { ContentNode } from '@/lib/markdown-parser';
import { primaryButton, textLink } from '@/components/homepage/styles';
import PostBody from './PostBody';
import { CopyText, StudyPlayer } from './KabirControls';

const faces = [
  { label: 'Reference', detail: 'Classroom', file: 'reference-face', full: 'classroom', size: 620,
    alt: 'Classroom still of Kabir looking up with his mouth open' },
  { label: 'Opus 5.6 Max', detail: 'v03 pose', file: 'opus-face', full: 'opus-pose', size: 620,
    alt: 'Claude’s Blender pose with raised eyebrows and a small open mouth' },
  { label: 'Astra Ultra', detail: 'Later still', file: 'ultra-face', full: 'ultra-portrait', size: 542,
    alt: 'Astra’s revised portrait with a smile, a knit jacket and striped collar' },
];

const clients = [
  { name: 'Claude Code', id: 'claude', task: 'Build from a reference image', folder: '.claude/skills/', call: '/blender-character-from-reference' },
  { name: 'Codex', id: 'codex', task: 'Adapt a rig for the supporting cast', folder: '.agents/skills/', call: '$blender-cast-from-rig' },
];

function resource(name: string) {
  return readFileSync(join(process.cwd(), 'public/downloads/kabir', name), 'utf8').trim();
}

function Portraits() {
  return (
    <figure className="mt-6">
      <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl bg-zinc-700">
        {faces.map(face => (
          <a key={face.file} href={'/blog/kabir/' + face.full + '.webp'}
            className="group bg-zinc-950 text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-orange-300">
            <picture>
              <source media="(max-width: 640px)" srcSet={'/blog/kabir/' + face.file.replace('-face', '-small') + '.webp'} />
              <Image unoptimized src={'/blog/kabir/' + face.file + '.webp'} alt={face.alt}
                width={face.size} height={face.size} loading="eager" fetchPriority="high" className="w-full" />
            </picture>
            <div className="flex flex-col items-center gap-x-2 px-1 py-3 text-center md:flex-row md:justify-center">
              <span className="text-xs font-semibold group-hover:underline sm:text-base">{face.label}</span>
              <span className="text-xs text-zinc-300 sm:text-sm">{face.detail}</span>
            </div>
          </a>
        ))}
      </div>
      <figcaption className="mt-2 text-sm leading-relaxed text-zinc-600">
        Open a portrait for the full view. Compare the brow height and the shape of the mouth.
      </figcaption>
    </figure>
  );
}

function Motion() {
  return (
    <section id="motion" className="mt-8 grid scroll-mt-24 items-center gap-5 rounded-2xl bg-zinc-900 p-3 text-zinc-100 sm:p-6 md:grid-cols-[1fr_1fr] md:gap-8">
      <StudyPlayer />
      <div className="px-2 pb-3 md:p-0">
        <p className="text-sm font-semibold text-orange-200">8 seconds · 24 fps · Silent</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Watch Kabir walk and run</h2>
        <p className="mt-3 leading-relaxed" id="kabir-playback">
          On the left, the Opus camera shows Kabir at an angle. On the right, the Astra replay shows him head-on.
          Both switch to a run at four seconds. Try half speed and follow the gap between the shoes and the floor.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-zinc-300">
          We cropped the Opus loop preview, made before the final v03 save. For Astra we rendered
          four walks and six runs from the xhigh file. The cut between loops skips the acceleration in the Opus timeline.
        </p>
        <div className="mt-5 flex flex-col items-start gap-3 text-sm font-semibold text-orange-200 underline underline-offset-4">
          <a href="/blog/kabir/opus.mp4">Open the Opus preview in full frame ↗</a>
          <a href="/blog/kabir/astra.mp4">Open the Astra xhigh replay ↗</a>
        </div>
      </div>
    </section>
  );
}

// Read the same measured observations that readers can download.
function FlightFrames() {
  const run = resource('shoe-clearance.csv').split(/\r?\n/).slice(1)
    .map(line => line.split(',')).filter(row => row[2] === 'run');
  return (
    <figure className="rounded-xl bg-zinc-100 p-4 sm:p-6">
      <figcaption className="mb-4">
        <strong className="text-lg text-zinc-900">The first 16 running frames</strong>
        <p className="mt-1 text-sm leading-relaxed text-zinc-700">Each raised orange mark means both shoes cleared 10 mm in the saved scene. The two actions start on different steps.</p>
      </figcaption>
      {['travel shot', 'loop'].map(source => {
        const sample = run.filter(row => row[1] === source).slice(0, 16);
        if (sample.length !== 16) throw new Error('Missing Kabir running frames');
        const flight = sample.filter(row => row[5] === '1').map(row => row[3]);
        return (
          <div className="mt-4" key={source}>
            <div className="text-sm text-zinc-700"><strong>{sample[0][0]}</strong> · Airborne at {flight.join(', ')}</div>
            <div className="mt-2 flex h-8 gap-1" aria-hidden="true">
              {sample.map(row => (
                <span key={row[3]} title={'Frame ' + row[3] + ' · ' + row[4] + ' mm'}
                  className={'h-3 flex-1 rounded-sm ' + (row[5] === '1' ? 'self-start bg-orange-700' : 'self-end bg-zinc-400')} />
              ))}
            </div>
            <div className="mt-1 flex justify-between text-xs text-zinc-600"><span>Frame {sample[0][3]}</span><span>{sample[15][3]}</span></div>
          </div>
        );
      })}
    </figure>
  );
}

function Downloads() {
  return (
    <>
      <div className="grid items-start gap-4 md:grid-cols-2">
        {clients.map(client => (
          <section key={client.id} className="min-w-0 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
            <p className="text-sm font-semibold text-orange-800">{client.name}</p>
            <h3 className="mb-4 mt-1 text-xl font-bold leading-snug text-zinc-900">{client.task}</h3>
            {['prompt', 'skill'].map(type => {
              const file = client.id + (type === 'prompt' ? '-brief.txt' : '.md');
              const id = client.id + '-' + type;
              return (
                <details key={id} className="mb-3 rounded-lg border border-zinc-200 bg-white">
                  <summary className="cursor-pointer p-3 font-semibold text-zinc-900">{type === 'prompt' ? 'English prompts' : 'Reusable skill'}</summary>
                  <div className="flex flex-wrap items-center gap-4 px-3 pb-3 text-sm">
                    <CopyText label={type} id={id} />
                    <a download href={'/downloads/kabir/' + file} className={textLink}>Save {type === 'skill' ? 'Markdown' : 'text'}</a>
                  </div>
                  <pre id={id} tabIndex={0} aria-label={client.name + ' ' + type}
                    className="max-h-80 overflow-auto whitespace-pre-wrap border-t border-zinc-200 p-4 text-sm leading-relaxed text-zinc-800 [overflow-wrap:anywhere]">{resource(file)}</pre>
                </details>
              );
            })}
            <a href={'/downloads/kabir/' + client.id + '.zip'} download className={primaryButton + ' mt-2 text-center'}>{client.name} skill + checker (ZIP)</a>
            <p className="mt-4 text-sm leading-relaxed text-zinc-700 [overflow-wrap:anywhere]">
              Extract into <code>{client.folder}</code> in your project. Start a new session and use <code>{client.call}</code>.
            </p>
          </section>
        ))}
      </div>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-zinc-700">
        Each ZIP includes a local Blender inspection script and instructions. Review the files before running them.
        Use your own character or reference image. The film’s project files stay private.
      </p>
    </>
  );
}

export default function KabirStudy({ nodes }: { nodes: ContentNode[] }) {
  const sections = ['from-a-reference-image-to-a-3d-character', 'which-blender-rig-would-we-animate',
    'do-the-feet-leave-the-floor', 'how-long-did-the-blender-work-take',
    'blender-prompts-and-skills-for-claude-code-and-codex', 'how-to-repeat-this-test-with-one-image',
    'earlier-camera-test-with-claude-opus-55-and-gpt-63-astra'];
  const offsets = sections.map(id => nodes.findIndex(n => n.type === 'h2' && n.id === id));
  if (offsets.some((start, i) => start <= (offsets[i - 1] ?? 0))) throw new Error('Check Kabir article headings');
  const [intro, , , timing, , retest] = offsets;

  return (
    <>
      <div className="max-w-4xl"><PostBody nodes={nodes.slice(0, intro)} /></div>
      <Portraits />
      <nav aria-label="Character comparison" className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
        <a href="#motion" className={primaryButton + ' gap-2'}><span aria-hidden="true">▶</span> Watch the test</a>
        <a className={textLink} href={'#' + sections[1]}>Rig comparison</a>
        <a className={textLink} href={'#' + sections[3]}>Build times</a>
        <a className={textLink} href={'#' + sections[4]}>Prompts &amp; skills</a>
        <a className={textLink} href={'#' + sections[6]}>Opus 5.5 camera test</a>
      </nav>
      <Motion />
      <div className="max-w-3xl">
        <PostBody nodes={nodes.slice(intro, timing)} />
        <FlightFrames />
        <PostBody nodes={nodes.slice(timing, retest)} />
      </div>
      <Downloads />
      <div className="max-w-3xl">
        <PostBody nodes={nodes.slice(retest)} deferSections />
        <a className={textLink} href="#motion">Back to the walk and run ↑</a>
      </div>
    </>
  );
}
