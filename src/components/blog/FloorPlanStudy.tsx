import ResponsiveImage from '@/components/blog-ui/ResponsiveImage';
import { primaryButton, secondaryButton, textLink } from '@/components/homepage/styles';
import type { BlogPost } from '@/lib/blog';
import ExampleActions from '@/components/ExampleActions';

type Project = NonNullable<BlogPost['projectFiles']>;

const option = 'flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-zinc-300 bg-white px-2 py-2 text-center text-sm font-semibold hover:border-zinc-600 sm:text-base';

// Both images share the same camera framing. Native radio inputs keep the comparison usable without JS.
export default function FloorPlanStudy({ project, render, renderAlt }: {
  project: Project & { comparison: NonNullable<Project['comparison']> };
  render: string;
  renderAlt: string;
}) {
  const { comparison } = project;
  const views = [
    { src: render, alt: renderAlt, caption: comparison.renderCaption, show: 'peer-checked/render:block', name: 'render' },
    { src: comparison.plan, alt: comparison.planAlt, caption: comparison.planCaption, show: 'peer-checked/plan:block', name: 'plan' },
  ];
  return (
    <section id="project-files" aria-label={project.name} className="mt-5 scroll-mt-24">
      <p className="text-[17px] leading-relaxed text-zinc-800 sm:text-lg">{project.description}</p>
      <ExampleActions example="floor_plan">
        <div className="my-4 grid grid-cols-2 items-stretch gap-2 sm:flex sm:gap-3">
          {project.files.map((file, index) => (
            <a href={file.href} key={file.href} download aria-label={`Download ${file.label}`}
              className={`${index ? secondaryButton : primaryButton} text-center max-sm:px-1 max-sm:text-sm`}>
              <svg aria-hidden="true" width="16" height="16" className="mr-1.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 1v9m-4-4 4 4 4-4M2 11v3h12v-3" />
              </svg>
              {file.label}
            </a>
          ))}
        </div>
        <fieldset className="min-w-0 rounded-2xl border border-zinc-200 bg-zinc-50 px-3 pt-3 pb-4 sm:px-5 sm:pt-5">
          <legend className="sr-only">{project.name}</legend>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <input type="radio" id="room-render" name="room-view" defaultChecked className="peer/render sr-only" />
            <label htmlFor="room-render" className={`${option} peer-checked/render:border-orange-700 peer-checked/render:bg-orange-50 peer-checked/render:text-orange-900 peer-checked/render:ring-1 peer-checked/render:ring-orange-700 peer-focus-visible/render:outline-2 peer-focus-visible/render:outline-offset-4`}>
              3D render
            </label>
            <input type="radio" id="room-plan" name="room-view" className="peer/plan sr-only" />
            <label htmlFor="room-plan" className={`${option} peer-checked/plan:border-orange-700 peer-checked/plan:bg-orange-50 peer-checked/plan:text-orange-900 peer-checked/plan:ring-1 peer-checked/plan:ring-orange-700 peer-focus-visible/plan:outline-2 peer-focus-visible/plan:outline-offset-4`}>
              2D measured plan
            </label>
            {views.map(view => (
              <figure key={view.src} className={`col-span-2 hidden ${view.show}`}>
                <a href={view.src} target="_blank" rel="noopener noreferrer" data-view={view.name}
                  className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700">
                  <picture>
                    {view.name === 'render' && <source media="(max-width: 719px)" srcSet={comparison.mobileRender} />}
                    <ResponsiveImage src={view.src} alt={view.alt} height={900} priority={view.name === 'render'} className="h-auto w-full rounded-lg" />
                  </picture>
                  <span className={`mt-2 inline-block text-sm ${textLink}`}>Open full size in a new tab</span>
                </a>
                <figcaption className="mt-2 text-[15px] leading-relaxed text-zinc-800">{view.caption}</figcaption>
              </figure>
            ))}
          </div>
        </fieldset>
      </ExampleActions>
    </section>
  );
}
