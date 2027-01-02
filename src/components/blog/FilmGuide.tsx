import { ArticleTools, ReaderRail } from './ArticleTools';
import { topics, presentation } from './journal';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Image from 'next/image';
import Link from 'next/link';
import type { BlogPost } from '@/lib/blog';
import type { ContentNode } from '@/lib/markdown-parser';
import PostBody from './PostBody';
import PostFAQ from './PostFAQ';
import SoundDesk from './SoundDesk';
import RingBreakdown from './RingBreakdown';
import { Brief, FairCut, FilmStills, ShotFinder, type Shot } from './FilmControls';
import './film-guide.css';

const hub = '/blog/ai-for-blender';
const film = '/blog/claude-blender-animation';
const assistant = '/blog/blender-ai-addons-agents-python';
const library = film + '#shot-library';
const sound = '/blog/blender-animation-sound-sync';
export const filmRoutes = [hub, film, assistant, sound];
const cards = [
  [
    assistant,
    'motion',
    'Character motion check in the Blender sidebar',
    'Blender add-on · Private alpha',
    'Work inside Blender',
    'See how a button passed the framing check while its label fell outside the shot.',
    'Test the agent',
  ],
  [
    film + '#ring-breakdown',
    '01-fair',
    'Ring toss stall at the college fair in 100 Points',
    'Claude Code · Case study',
    'Direct an animated film',
    'Watch the wrist, the ring and the camera change from the rig to the final shot.',
    'Watch the breakdown',
  ],
  [
    library,
    '04-rope',
    'Students competing at tug of war',
    'Camera reference · 446 shots',
    'Choose a camera move',
    'Find a move by lens or framing. See how far the camera travelled and how long it took.',
    'Explore the shots',
  ],
  [
    '/blog/claude-vs-gpt-astra-blender',
    '03-gym',
    'Weightlifting scene from 100 Points',
    'Blender character test',
    'Will the rig hold up?',
    'In our separate Kabir test, watch the hands as the walk becomes a run.',
    'Compare the rigs',
  ],
  [
    '/blog/blender-camera-skill-preset#camera-lab',
    '01-fair',
    'Camera framing at the fair',
    'Camera practice · 64 videos',
    'See the moves in motion',
    'Compare a push with a zoom, then try one in your own scene.',
    'Browse camera moves',
  ],
];

function Cards({ indices }: { indices: number[] }) {
  return (
    <div className="cards">
      {indices.map((i) => {
        const [url, pic, alt, tag, title, detail, action] = cards[i];
        return (
          <a key={url} href={url} className="entry">
            <Image src={'/blog/100-points/' + pic + '.webp'} width={600} height={338} unoptimized alt={alt} />
            <div className="over">{tag}</div>
            <h3>{title}</h3>
            <p>{detail}</p>
            <span className="line">{action} →</span>
          </a>
        );
      })}
    </div>
  );
}

function Panels({ nodes }: { nodes: ContentNode[] }) {
  const chunks: ContentNode[][] = [[]];
  for (const node of nodes) {
    if (node.type === 'blockquote' || chunks.at(-1)?.[0]?.type === 'blockquote') chunks.push([]);
    chunks.at(-1)?.push(node);
  }
  return chunks.map((chunk, i) =>
    !chunk.length ? null : chunk[0].type === 'blockquote' ? (
      <Brief key={i} text={chunk[0].content} />
    ) : (
      <PostBody key={i} nodes={chunk} />
    )
  );
}

const labels: Record<string, string> = {
  'when-does-the-ring-leave-his-hand': 'Rig to render',
  'first-the-crowd-then-one-face': 'The fair sequence',
  'what-i-gave-claude-before-the-first-shot': 'The initial brief',
  'how-the-voice-set-the-cuts': 'Sound and timing',
  'the-rig-worked-the-acting-felt-wrong': 'Character acting',
  'why-i-kept-14-working-files': 'Parts and checks',
  'how-we-logged-the-camera-moves': 'Camera notes',
  'try-the-timing-on-a-72-frame-turntable': '72-frame exercise',
};
type Heading = Extract<ContentNode, { type: 'h2' }>;

export default function FilmGuide({ post, nodes }: { post: BlogPost; nodes: ContentNode[] }) {
  const route = '/blog/' + post.slug;
  const isFilm = route === film;
  const isSound = route === sound;
  const isHub = route === hub;
  const sections = nodes.flatMap((node, index) => (node.type === 'h2' ? [{ node, index }] : []));
  const headings = sections.map(({ node }) => ({
    id: node.id,
    text: isFilm ? labels[node.id] : node.text,
  }));
  if (isHub) headings.unshift({ id: 'choose-workflow', text: 'Choose your next step' });
  if (isFilm) {
    headings.splice(1, 0, { id: 'three-rings', text: 'Frame by frame' });
    headings.splice(headings.findIndex((h) => h.id === 'how-we-logged-the-camera-moves') + 1, 0, {
      id: 'shot-library',
      text: '446 shot records',
    });
  }
  const cameraData: Shot[] = isFilm
    ? JSON.parse(readFileSync(join(process.cwd(), 'public/blog/100-points/camera-index.json'), 'utf8'))
    : [];
  const artwork = isHub ? '03-gym' : 'motion';
  const kicker = isSound
    ? '100 Points   /   Sound edit'
    : isHub
    ? 'Blender AI   /   Start here'
    : isFilm
    ? 'Production notes   /   100 Points'
    : 'Studio   /   Blender AI agent';
  const dek = isSound
    ? 'Seven frames between a wrist flick and the sound of glass. Play the scene with the narrator, then take his voice out and listen to the throw.'
    : isHub
    ? 'Plan a shot, animate a story or inspect a scene in Blender. Start with the files you already have.'
    : isFilm
    ? 'I gave Claude the story, the voice track and the reference pictures. At the college fair, a flick of the wrist lasts less than two seconds. Here’s how we filmed it in Blender.'
    : 'There’s a camera in the Outliner. Blender says “No active camera.” Which one should your AI add-on believe?';
  const [primary, target, secondary, second] = isSound
    ? ['Compare the mixes', '#listen', 'Check a dub', '/tools/dubbing-sync-checker']
    : isHub
    ? ['Choose a workflow', '#choose-workflow', 'Watch the film breakdown', film + '#ring-breakdown']
    : isFilm
    ? ['Watch the breakdown', '#ring-breakdown', 'Inspect the throw', '#three-rings']
    : [
        'See the framing test',
        '#what-a-blender-ai-agent-should-show-before-you-save',
        'Check your scene',
        '#a-five-line-test-you-can-read-yourself',
      ];
  const intro = nodes.slice(0, sections[0].index).filter((n) => n.type !== 'toc-marker');
  function section(node: Heading, i: number) {
    const body = nodes.slice(sections[i].index + 1, sections[i + 1]?.index);
    const fairSplit = body.findIndex((n) => n.type === 'h3');
    const cameraNotes = isFilm && node.id === 'how-we-logged-the-camera-moves';
    const exercise = isFilm && !labels[node.id];
    return (
      <section key={node.id} id={node.id}>
        <div className="index">
          {String(i + 1).padStart(2, '0')} &nbsp; / &nbsp;{' '}
          {isFilm
            ? labels[node.id] || 'Turntable practice'
            : isSound
            ? 'Sound edit'
            : isHub
            ? 'Choosing a workflow'
            : 'Agent check'}
        </div>
        {exercise ? <h3>{node.text}</h3> : <h2>{node.text}</h2>}
        {isFilm && node.id === 'when-does-the-ring-leave-his-hand' ? (
          <>
            <PostBody nodes={body.slice(0, 1)} />
            <RingBreakdown />
            <Panels nodes={body.slice(1)} />
          </>
        ) : isFilm && node.id === 'first-the-crowd-then-one-face' ? (
          <>
            <PostBody nodes={body.slice(0, fairSplit)} />
            <FairCut />
            <Panels nodes={body.slice(fairSplit)} />
          </>
        ) : cameraNotes ? (
          <div id="what-the-film-kit-contains">
            <PostBody nodes={body.slice(0, 1)} />
          </div>
        ) : (
          <Panels nodes={body} />
        )}
        {isFilm && node.id === 'the-rig-worked-the-acting-felt-wrong' && (
          <figure>
            <Image
              unoptimized
              src="/blog/100-points/03-gym.webp"
              alt="The student and his classmates in the gym"
              width={1360}
              height={765}
            />
            <figcaption>
              Production still from the gym. Cover the faces and compare what each pair of shoulders tells you.
            </figcaption>
          </figure>
        )}
        {cameraNotes && (
          <div id="shot-library">
            <h3>Search the 446 camera records</h3>
            <Panels nodes={body.slice(1)} />
            <p className="fine">
              From 14 parts of 100 Points. Times use minutes:seconds:frames at 24 fps. Search S44 for both sides of
              the throw or S26, S27 and S28 for the opening of the fair. The index lists camera cues only.
            </p>
            <ShotFinder rows={cameraData} />
            <Link prefetch={false} className="line" href="/tools/blender-shot-list">
              Plan your own shots →
            </Link>
          </div>
        )}
      </section>
    );
  }
  return (
    <div className="filmGuide">
      <article lang="en" className="wrap">
        <ArticleTools slug={post.slug} title={post.title} showGuides>
          <Link prefetch={false} href="/blog">
            Field notes
          </Link>
          <span>/</span>
          {topics[presentation(post).topic]}
        </ArticleTools>
        <header className="hero">
          <div>
            <div className="kicker">{kicker}</div>
            <h1>{post.title.replace('18-minute', '18‑minute')}</h1>
            <p className="dek">{dek}</p>
            <div className="journalByline">
              {post.author} ·{' '}
              {post.dateModified ? (
                <>
                  Updated{' '}
                  <time dateTime={post.dateModified}>
                    {new Date(post.dateModified).toLocaleDateString('en-GB', {
                      timeZone: 'UTC',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </time>
                </>
              ) : (
                post.date
              )}
            </div>
            <div className="actions">
              <a className="btn" href={target}>
                {primary} <span>→</span>
              </a>
              <a className="line" href={second}>
                {secondary} →
              </a>
            </div>
          </div>
          {isFilm ? (
            <FilmStills />
          ) : isSound ? (
            <SoundDesk />
          ) : (
            <figure>
              <div className="picture">
                <Image
                  src={'/blog/100-points/' + artwork + '.webp'}
                  width={1360}
                  height={765}
                  unoptimized
                  loading="eager"
                  fetchPriority="high"
                  alt={
                    isHub
                      ? 'The hero attempts a lift in the gym'
                      : 'Character motion inspection in the TEELI Studio panel in Blender'
                  }
                />
                <span>{isHub ? '100 POINTS   /   FILM STILL' : 'TEELI STUDIO   /   PRIVATE ALPHA'}</span>
              </div>
              <figcaption>
                {isHub
                  ? 'From the gym sequence in our 18-minute Blender film.'
                  : 'The Studio panel inside Blender. Try the scene check below with any Blender file.'}
              </figcaption>
            </figure>
          )}
        </header>
        <div className="layout journalLayout">
          <ReaderRail slug={post.slug} headings={headings.filter((h) => h.text)} />
          <div className="story">
            {isHub && (
              <section className="content" id="choose-workflow">
                <h2>Choose your next step</h2>
                <Cards indices={[0, 1, 2]} />
              </section>
            )}
            {!isFilm && !isHub && !isSound && <PostBody nodes={intro.slice(1, -1)} />}
            {sections.map(({ node }, i) => section(node, i))}
            <PostFAQ faq={post.faq} />
            <p className="credit">
              {post.author} &nbsp; · &nbsp; Published {post.date}{' '}
              {post.dateModified && (
                <>
                  {' '}
                  · Updated <time dateTime={post.dateModified}>{post.dateModified}</time>
                </>
              )}
            </p>
          </div>
        </div>
        <section className="related">
          <div className="readLabel">Continue reading</div>
          <h2>What do you want to try next?</h2>
          <Cards indices={isFilm ? [4, 3, 0] : [1, 4, 3]} />
        </section>
      </article>
    </div>
  );
}
