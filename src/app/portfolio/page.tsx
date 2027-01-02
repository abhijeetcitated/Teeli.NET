/* eslint-disable @next/next/no-img-element -- All screenshots are pre-sized and compressed locally. */
import type { Metadata } from 'next';
import Link from 'next/link';
import { Estimate, Film, LensTest, Storyboard } from './Demos';
import s from './portfolio.module.css';

const name = 'Abhijeet Pratap Singh';
const title = name + ' — Product, Brand & Motion Design';
const description = 'Selected work by Abhijeet Pratap Singh. Play a Blender product film, explore a four-shot storyboard and try a video budget calculator built for TEELI.';
const url = 'https://teeli.net/portfolio';
const linkedin = 'https://www.linkedin.com/in/abhijeet-pratap-singh-teeli-net/';
const pdf = '/portfolio/Abhijeet-Pratap-Singh-Portfolio.pdf';
const card = { url: url + '/share.jpg', width: 1200, height: 630, alt: 'Abhijeet Pratap Singh, designer of the TEELI K1 camera film' };

export const metadata: Metadata = {
  title: { absolute: title }, description, authors: [{ name, url: linkedin }], creator: name,
  keywords: [name, 'product design', 'brand design', 'motion design', 'TEELI', 'Blender'],
  alternates: { canonical: url },
  openGraph: { title, description, type: 'website', url, images: [card] },
  twitter: { title, description, card: 'summary_large_image', images: [card] },
};

const profile = {
  '@context': 'https://schema.org', '@type': 'ProfilePage', url, name: title, description,
  mainEntity: {
    '@type': 'Person', name, url, sameAs: [linkedin], jobTitle: 'Founder and CTO',
    worksFor: { '@id': 'https://teeli.net/#organization' },
    knowsAbout: ['Product design', 'Brand design', 'Motion graphics', '3D animation', 'Frontend development'],
  },
};

const work = [
  { id: 'quote', title: 'TEELI · Pricing tool', alt: '3D print costs and quote summary displayed side by side',
    text: 'A print shop needs to see its margins. A customer needs a price. I separated the working estimate from the quote the shop can share.',
    href: '/tools/3d-printing-cost-calculator', link: 'Try the calculator', height: 666 },
  { id: 'study', title: 'TEELI · Editorial design', alt: 'A comparison of two AI models animating the same character in Blender',
    text: 'I set Claude and GPT the same Blender task. I paired the renders and walk cycles so readers could judge the motion before reading my verdict.',
    href: '/blog/claude-vs-gpt-astra-blender', link: 'Read the experiment', height: 754 },
  { id: 'citated', title: 'Citated · Search research', alt: 'BlogSpy keyword research workspace',
    text: 'I built BlogSpy for writers researching their next article. It brings gaps in competitor coverage, related search terms and slipping rankings into one workspace.',
    href: 'https://www.citated.com/', link: 'Explore BlogSpy', height: 657 },
  { id: 'oz', title: 'Ozmeum · Landing page', alt: 'An interactive roofing estimate on the Ozmeum landing page',
    text: 'I built four working demos for agencies. Visitors can change the size of a roof, see the estimate update and follow the same steps a potential customer would take.',
    href: 'https://ozmeum.com/', link: 'Try the demos', height: 655 },
];

function Arrow() {
  return <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11"/></svg>;
}

function Signature() {
  return <a href="#top" className={s.signature}>
    <svg width="40" height="24" viewBox="0 0 40 24" aria-hidden="true">
      <path fill="#aec8ff" d="M0 23 11 1h8L8 23z"/><path fill="#5787fc" d="M10.5 23 21.5 1h8l-11 22z"/><path fill="#174add" d="M21 23 32 1h8L29 23z"/>
    </svg>{name}
  </a>;
}

export default function Portfolio() {
  return (
    <div className={s.page} id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profile) }}/>
      <header className={s.header}>
        <Signature />
        <nav aria-label="Portfolio">
          <a href="#work">Work</a>
          <a href="#motion">Motion</a>
          <a href="#about">About</a>
          <a href={linkedin}>LinkedIn <Arrow /></a>
          <a className={s.download} href={pdf} download>Portfolio PDF
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M10 2v11m-5-5 5 5 5-5M3 13v4h14v-4"/></svg>
          </a>
        </nav>
      </header>
      <main>
        <section className={s.hero} aria-labelledby="headline">
          <div>
            <p className={s.kicker}>Design portfolio <span>/</span> Bhopal, India</p>
            <h1 id="headline">Product, <br/>brand &amp; <em>motion.</em></h1>
            <p className={s.intro}>I’m Abhijeet. I design and build tools for people who work in 3D. I also make the films and interactive demos that show how they work.</p>
            <a href="#work" className={s.jump}>Selected work <span aria-hidden="true">↓</span></a>
          </div>
          <Film />
        </section>
        <section id="work" className={s.section}>
          <div className={s.sectionHead}>
            <p className={s.kicker}>01 <span>/</span> TEELI.NET</p>
            <p>Brand identity, art direction &amp; web development</p>
          </div>
          <h2>One fox. Four shots.<br/><em>One last train.</em></h2>
          <p className={s.lead}>How do you show filmmakers that a character looks right across a whole scene? I built TEELI’s homepage around a fox with one letter left to deliver.</p>
          <figure className={s.devices}>
            <img src="/portfolio/teeli.webp" width="1640" height="838" alt="TEELI desktop homepage with the fox and train beside the headline" />
            <img src="/portfolio/mobile.webp" width="480" height="939" alt="Mobile layout keeping the entire illustrated scene below the buttons"/>
          </figure>
          <div className={s.deviceCaption}>
            <p>I simplified the ribbon logo for small screens and moved the scene below the headline so the phone layout keeps both the fox and the train in view.</p>
            <Link href="/" prefetch={false}>Visit TEELI <Arrow /></Link>
          </div>
          <div className={s.row}>
            <div>
              <h3>Give the visitor the camera.</h3>
              <p>I wrote a short chase and built a storyboard you can step through. I kept the train in view until the moment Finn slips the letter through the mail slot.</p>
              <p>Choose a frame to see how the lens and point of view change.</p>
              <Link href="/#workflow" prefetch={false}>Open the full storyboard <Arrow /></Link>
            </div>
            <Storyboard />
          </div>
          <div className={s.row}>
            <div>
              <h3>What does a retake cost?</h3>
              <p>A single total hides how much of a film budget goes to retries. I split the estimate into first takes and everything after.</p>
              <p>Try changing the number of takes for a film with 200 shots at 10 credits each.</p>
              <Link href="/#planner" prefetch={false}>Try the full planner <Arrow /></Link>
            </div>
            <Estimate />
          </div>
          <p className={s.tools}>Built with React, Next.js, TypeScript and CSS. I directed AI coding agents to prototype the interactions, then reviewed the changes in Git and tested the layouts on mobile.</p>
        </section>
        <section id="motion" className={s.section}>
          <div className={s.sectionHead}>
            <p className={s.kicker}>02 <span>/</span> TEELI Studio</p>
            <p>Motion design &amp; Blender tools · Private pilot</p>
          </div>
          <h2>“Tighten the <em>last shot.”</em></h2>
          <p className={s.lead}>I made a three-shot film with a prepared K1 camera model and soundtrack. Then I tested whether my Blender tool could tighten the final shot without changing a single frame of the first two.</p>
          <div className={s.revision}>
            <LensTest />
            <div>
              <h3>Same position, longer lens.</h3>
              <p>I changed the focal length from 60 to 66 mm. The tool checked that all 118 parts stayed in frame and rendered just the final 80 frames.</p>
              <div className={s.timeline} aria-hidden="true"><i/><i/><i/></div>
              <div className={s.counts}><strong>160 frames kept</strong><strong>80 revised</strong></div>
              <p>I compared both exports frame by frame. The first two shots matched pixel for pixel, and the stereo audio was identical.</p>
              <a href="#top" className={s.link}>Back to the film <span aria-hidden="true">↑</span></a>
            </div>
          </div>
          <p className={s.tools}>I used Blender and Python to control the shot, then FFmpeg to check the exports. When I deliberately changed the first shot, the tool caught it and rolled the edit back.</p>
        </section>
        <section className={s.section} id="interaction">
          <div className={s.sectionHead}>
            <p className={s.kicker}>03 <span>/</span> Product design</p>
            <p>Interaction design · React, TypeScript &amp; Python</p>
          </div>
          <h2>Let me see it <em>first.</em></h2>
          <p className={s.lead}>After hours spent building a model, even a small change can feel risky. I designed both tools to show people what would happen to their files before they commit.</p>
          <div className={s.pair}>
            <article>
              <img src="/portfolio/app.webp" alt="The TEELI upload area lists all six model checks before a file is chosen" width="1280" height="807" loading="lazy"/>
              <h3>Inspect before repair</h3>
              <p>I put six checks beside the upload area. Makers see what the app will inspect, read the report for free and decide whether a repair is worth paying for. Repairs produce a separate copy.</p>
              <a href="https://app.teeli.net/" className={s.link}>Open the web app <Arrow /></a>
            </article>
            <article>
              <img src="/portfolio/d1.webp" alt="Blender preview of the D1 power button with Save copy and Cancel actions" width="1086" height="667" loading="lazy"/>
              <h3>Preview before saving</h3>
              <p>“Power button ka close-up dikhao” means “Show me a close-up of the power button.” I built a local preview for this request in Blender. Changing the selection cancels the preview so the next edit can’t land on the wrong object.</p>
              <p className={s.result}>D1 pilot · Original file unchanged · No cloud call</p>
            </article>
          </div>
        </section>
        <section className={s.section} id="more">
          <div className={s.sectionHead}>
            <p className={s.kicker}>04 <span>/</span> More work</p>
            <p>Product marketing, editorial &amp; tools</p>
          </div>
          <h2>Try it <em>yourself.</em></h2>
          <div className={s.pair}>
            {work.map(({ id, title, text, height, href, alt, link }) => (
              <article key={id}>
                <img src={'/portfolio/' + id + '.webp'} alt={alt} width="1060" height={height} loading="lazy"/>
                <h3>{title}</h3>
                <p>{text}</p>
                <Link href={href} prefetch={false} className={s.link}>{link} <Arrow /></Link>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer id="about" className={s.footer}>
        <div>
          <p className={s.kicker}>About <span>/</span> {name}</p>
          <h2>From civil engineering<br/>to <em>creative tools.</em></h2>
        </div>
        <div>
          <p>Broken 3D files kept slowing down my civil engineering projects. That’s why I started TEELI. Today I work across product design, marketing and development, from the first sketch to the code that ships.</p>
          <p>Founder &amp; CTO, TEELI.NET · Since January 2025</p>
          <div><a href="mailto:abhijeet@teeli.net">abhijeet@teeli.net <Arrow /></a><a href={linkedin}>LinkedIn <Arrow /></a></div>
        </div>
      </footer>
    </div>
  );
}
