/* Mobile menu and gestures */
/* Native, keyboard-accessible bottom sheet. The caller owns the menu items. */
function attachTeeliSheet(button, sheet, onReset) {
  const media = matchMedia('(max-width: 980px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const content = sheet.querySelector('.ts-list');
  const head = sheet.querySelector('.ts-head');
  const close = head.querySelector('.ts-close');
  const lifetime = new AbortController();
  const opts = { signal: lifetime.signal };
  let timer,
    contact = null;

  function closeNow() {
    clearTimeout(timer);
    contact = null;
    if (!sheet.open) return;
    button.setAttribute('aria-expanded', 'false');
    sheet.close();
    sheet.classList.remove('ts-leaving');
    onReset?.();
  }
  function dismiss() {
    if (!sheet.open || sheet.classList.contains('ts-leaving')) return;
    if (reduced.matches) return closeNow();
    sheet.classList.add('ts-leaving');
    timer = setTimeout(closeNow, 250);
  }
  function show() {
    if (!media.matches || sheet.open) return;
    button.setAttribute('aria-expanded', 'true');
    sheet.showModal();
    close.focus({ preventScroll: true });
    content.scrollTop = 0;
  }
  function reveal(row) {
    requestAnimationFrame(() => {
      if (!sheet.open || !row.isConnected) return;
      const group = row.parentElement.getBoundingClientRect();
      const view = content.getBoundingClientRect();
      const delta =
        group.height >= view.height || group.top < view.top
          ? group.top - view.top
          : Math.max(0, group.bottom - view.bottom);
      if (delta) content.scrollBy({ top: delta, behavior: reduced.matches ? 'instant' : 'smooth' });
    });
  }
  button.addEventListener('click', show, opts);
  close.addEventListener('click', dismiss, opts);
  sheet.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      dismiss();
    },
    opts
  );
  sheet.addEventListener(
    'animationend',
    (e) => {
      if (e.target === sheet && e.animationName === 'ts-exit') closeNow();
    },
    opts
  );
  sheet.addEventListener(
    'click',
    (e) => {
      if (e.target !== sheet) return;
      const r = sheet.getBoundingClientRect();
      if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) dismiss();
    },
    opts
  );
  head.addEventListener(
    'pointerdown',
    (e) => {
      if (e.target.closest('button') || !e.isPrimary) return;
      contact = { id: e.pointerId, y: e.clientY };
      head.setPointerCapture(e.pointerId);
    },
    opts
  );
  head.addEventListener(
    'pointerup',
    (e) => {
      if (contact?.id === e.pointerId && e.clientY - contact.y > 46) dismiss();
      contact = null;
    },
    opts
  );
  head.addEventListener(
    'pointercancel',
    () => {
      contact = null;
    },
    opts
  );
  media.addEventListener('change', closeNow, opts);
  window.addEventListener('pagehide', closeNow, opts);
  return {
    media,
    closeNow,
    reveal,
    isOpen: () => sheet.open,
    destroy() {
      lifetime.abort();
      clearTimeout(timer);
      if (sheet.open) sheet.close();
    },
  };
}
/* Navigation, assets, tools and search */

// Bind the interactive tools to this page only. Route changes dispose all global shortcuts and observers.
export function mountLanding(root) {
  const lifetime = new AbortController();
  function listen(element, event, handler) {
    element.addEventListener(event, handler, { signal: lifetime.signal });
  }
  const $ = (q, el = root) => el.querySelector(q),
    $$ = (q, el = root) => [...el.querySelectorAll(q)];
  const icon = (name) => '<svg class="ico" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  const modal = $('#content-dialog'),
    body = $('.dialog-content');
  const web = '',
    app = 'https://app.teeli.net/',
    checkURL = app + 'check?source=home';
  const nav = $('#nav'),
    trigger = $('.mobile');
  function foldGroups() {
    nav.querySelectorAll('.navtoggle').forEach((b) => {
      b.setAttribute('aria-expanded', 'false');
      b.nextElementSibling.hidden = true;
    });
  }
  const mobileMenu = attachTeeliSheet(trigger, $('#mobile-menu'), foldGroups);
  function placeNavigation() {
    mobileMenu.closeNow();
    foldGroups();
    if (mobileMenu.media.matches) $('#mobile-menu .ts-list').append(nav);
    else $('.navact').before(nav);
  }
  listen(mobileMenu.media, 'change', placeNavigation);
  placeNavigation();
  function hideMenu(keepNav = false) {
    foldGroups();
    if (!keepNav) mobileMenu.closeNow();
  }
  function openPanel(html) {
    hideMenu();
    body.innerHTML = html;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    ($('input:not([type=file])', body) || $('.close')).focus({ preventScroll: true });
  }
  function setGroup(key, id) {
    for (const b of $$('[data-' + key + ']'))
      b.setAttribute('aria-pressed', Number(b.dataset[key]) === id ? 'true' : 'false');
  }
  let timeout;
  function toast(msg) {
    clearTimeout(timeout);
    $('.toast').textContent = msg;
    $('.toast').classList.add('show');
    timeout = setTimeout(() => $('.toast').classList.remove('show'), 2400);
  }
  function list(items) {
    return '<ul>' + items.map((s) => '<li>' + icon('check') + s + '</li>').join('') + '</ul>';
  }
  const tools = {
    check: [
      '3D model checker',
      'Open your model in the Teeli app to inspect the mesh and find out what needs fixing.',
      ['STL, GLB or an OBJ in a ZIP', 'Up to 200 MB per upload', 'No account needed for a check'],
      'Choose a file in the app',
      checkURL,
      'scan',
    ],
    repair: [
      'Mesh repair',
      'Start with the free check. Repairing a copy uses credits. Review open edges and intentional holes before choosing Repair in the app. Keep your original so you can compare both meshes.',
      ['Inspect the problem areas', 'Review the proposed repair', 'Check the repaired model again'],
      'Start with a check',
      checkURL,
      'wrench',
    ],
    convert: [
      'File converter',
      'Open a model in the Teeli app and check which formats are available in its download menu. Check that the new file keeps the parts your project depends on.',
      [
        'Compare scale and orientation',
        'Check material and texture links',
        'Test rig and motion in the destination app',
      ],
      'Open Teeli app',
      app,
      'box',
    ],
  };
  function tool(id) {
    const [name, desc, steps, cta, url, ico] = tools[id];
    openPanel(
      `<div class="detail"><div class="kicker">${icon(
        ico
      )} 3D tool</div><h2 id="dialog-title">${name}</h2><p>${desc}</p>${list(
        steps
      )}<div class="actions"><a class="btn primary" href="${url}">${cta}</a></div><a class="textlink" href="${web}/tools">Explore all tools</a></div>`
    );
  }
  const kits = [
    [
      'image-kit',
      'Image to 3D Kit',
      'reference',
      'Skills + prompts',
      'Turn a reference into a repeatable process for matching proportions, materials and movement.',
      [
        'Reference breakdown skill and multi-view templates',
        'Blockout, topology and material prompts with review steps',
        'Rig handoff, export presets and a filled example',
      ],
      'Creating a character from a reference',
      'image-to-3d',
    ],
    [
      'motion-kit',
      'Rig Rescue Kit',
      'stride',
      'Pose tests',
      'Find why a rig breaks in motion. Work from a failed pose to a targeted fix, then check the export.',
      [
        'Blink, grip, bend and foot contact pose files',
        'Joint placement and skin weight correction guides',
        'Before and after log with reimport checks',
      ],
      'Repairing motion on generated characters',
      'rig-check',
    ],
    [
      'test-kit',
      'AI Comparison Kit',
      'compare',
      'Test scenes',
      'Compare assistants with the same character and input files. Track repair time alongside generation cost.',
      [
        'Matched references and starting scenes',
        'Expression, motion and silhouette reviews',
        'Retry costs and time log with a worked example',
      ],
      'Choosing an assistant for recurring work',
      'model-test',
    ],
    [
      'setup-kit',
      'AI Connection Kit',
      'kit',
      'Setup guides',
      'Trace a failed assistant connection from the client to the scene. Keep a working configuration for your next project.',
      [
        'Client setup notes and version log',
        'Read-only scene checks and a connection fault guide',
        'Project handoff templates and recovery checklist',
      ],
      'Connecting an assistant to a 3D editor',
      'setup-test',
    ],
    [
      'story-kit',
      'Coastal Story Kit',
      'cut-1',
      'Blender files',
      'Build a chase with Finn, the coastal set and four planned camera angles.',
      [
        'Finn rig with scarf and backpack controls',
        'Coastal railway .blend with train path and camera markers',
        'Storyboard, voice timing sheet and shot prompts',
      ],
      'Short films and character animation',
      'board',
    ],
    [
      'story-prompts',
      'Story & Hook Prompts',
      'cut-2',
      'Prompt pack',
      'Turn a premise into a setup, a choice and a payoff that reads with the sound off.',
      [
        'Script development and character motivation prompts',
        'Short-form beat sheets with vertical framing notes',
        'Continuity review prompts for scene transitions',
      ],
      'Reels and narrative shorts',
      'script',
    ],
    [
      'episode-skill',
      'Episode Director Skill',
      'camera',
      'AI skill',
      'Break a long voiceover into chapters and reuse camera instructions across episodes.',
      [
        'Reusable SKILL.md for scene and shot planning',
        'Shot log and continuity checklist',
        'Chapter handoff and review templates',
      ],
      'Faceless channels and narrated episodes',
      'skill',
    ],
    [
      'product-kit',
      'Product Camera Kit',
      'light',
      'Skill + files',
      'Plan a clean product reveal with a controlled orbit and a readable label.',
      [
        'Practice .blend stage with camera and light setup',
        'Camera direction skill and move prompts',
        'Product detail and label review checklist',
      ],
      'Product demos and brand videos',
      'product',
    ],
  ];
  const packs = [
    ...kits.map(([key, title, , , description, items]) => [
      key,
      title,
      ['story-kit', 'story-prompts', 'episode-skill', 'product-kit'].includes(key) ? 5 : 0,
      description,
      items,
    ]),
    [
      'fox',
      'Finn the Aviator',
      1,
      'A young pilot with an oversized scarf, flying goggles and a travel pack. Use Finn in character-led travel shorts and dialogue scenes.',
      ['Character rig with facial controls', 'Walk, run and idle cycles', 'Scarf and backpack controls'],
    ],
    [
      'rue',
      'Old Town After Rain',
      3,
      'A narrow, rain-soaked street with a bakery, warm windows and a distant clock tower. Frame a quiet dialogue or a long tracking shot.',
      [
        'Street, storefronts and props',
        'Evening lighting and wet surfaces',
        'Wide and street-level camera setups',
      ],
    ],
    [
      'mika',
      'Mika the Courier',
      2,
      'A headphone-wearing city courier in a two-tone jacket. Plan a 2D delivery sequence with layered artwork and expressive poses.',
      ['Layered character artwork', 'Body and face controls', 'Idle, turn and walk animation'],
    ],
    [
      'coast',
      'Coastal Railway',
      3,
      'A miniature steam railway wraps around a lighthouse island. Start wide above the surf, then follow the train as it crosses the stone viaduct.',
      ['Lighthouse, rocks and arched bridge', 'Steam locomotive and carriages', 'Track path and camera positions'],
    ],
    [
      'orbit',
      'Orbit the Scout',
      1,
      'A tiny scouting robot with a luminous face and articulated arms. Use it to carry a playful reaction or a silent comedy beat.',
      ['Body and limb controls', 'Animated display expressions', 'Wave, idle and walk cycles'],
    ],
  ];
  const categories = ['Creator kit', '3D character', '2D character', 'Environment', 'Saved'];
  let filter = 0,
    saved = new Set();
  try {
    saved = new Set(JSON.parse(localStorage.getItem('teeli-picks') || '[]'));
  } catch {}
  function kitByKey(id) {
    return kits.find((k) => k[0] === id);
  }
  function showPacks(which = 0) {
    filter = Number(which);
    setGroup('collection', filter);
    const group = packs.filter(([key, , kind]) => (filter === 4 ? saved.has(key) : filter === kind));
    $('#products').innerHTML =
      group
        .map(
          ([key, title, kind]) =>
            `<article class="product"><button data-product="${key}" aria-haspopup="dialog"><span class="thumb"><img width="758" height="504" loading="lazy" src="/landing/v4/${
              kitByKey(key)?.[2] || (key === 'coast' ? 'coast-sm' : key)
            }.webp" alt=""></span><span class="type">${
              kitByKey(key)?.[3] || categories[kind]
            }<span class="attr"> · ${
              kitByKey(key) ? 'Paid kit' : kind === 3 ? 'Blender scene' : 'Rigged'
            }</span></span><b>${title}</b></button><button class="pin round" data-pin="${key}" aria-pressed="${saved.has(
              key
            )}" aria-label="Save ${title}">${icon('save')}</button></article>`
        )
        .join('') ||
      `<div class="empty"><h3>Your saved assets</h3><p>Use the bookmark on a pack to save it on this device.</p><button class="btn primary" data-collection="0">Browse creator kits</button></div>`;
  }
  function savePack(key, b) {
    if (saved.has(key)) saved.delete(key);
    else saved.add(key);
    let stored = true;
    try {
      localStorage.setItem('teeli-picks', JSON.stringify([...saved]));
    } catch {
      stored = false;
    }
    if (filter === 4) showPacks(4);
    else b.setAttribute('aria-pressed', saved.has(key));
    toast(
      saved.has(key) ? (stored ? 'Saved on this device' : 'Saved for this visit') : 'Removed from saved assets'
    );
  }
  function pack(key) {
    if (kitByKey(key)) {
      openKit(kitByKey(key));
      return;
    }
    const [, title, kind, desc, contents] = packs.find((p) => p[0] === key);
    openPanel(
      `<img class="cover" alt="${title} concept artwork" src="/landing/v4/${key}.webp"><div class="detail"><div class="kicker">${
        categories[kind]
      } · Paid pack preview</div><h2 id="dialog-title">${title}</h2><p>${desc}</p><p><strong>Planned contents</strong></p>${list(
        contents
      )}<p class="note">Concept artwork. Confirm the final files, compatibility, price and usage rights with Teeli before ordering.</p><div class="actions"><button class="btn primary" data-enquire="${key}">${icon(
        'mail'
      )} Request price</button><button class="btn secondary" data-dismiss>Keep browsing</button></div></div>`
    );
  }
  function enquire(key) {
    const [, title] = packs.find((p) => p[0] === key);
    openPanel(
      `<div class="detail"><div class="kicker">Store enquiry</div><h2 id="dialog-title">${title}</h2><p>Edit your request, then send it to <a href="mailto:work@teeli.net">work@teeli.net</a> in your email app.</p><textarea aria-label="Email message">Hi Teeli,\n\nI’m interested in ${title}. Could you send me a preview and confirm the price, file formats, software versions, commercial licence and delivery date?\n\nMy project is </textarea><div class="actions"><button type="button" class="btn primary" id="send-email" data-kit="${key}">Open email draft</button><button class="btn secondary" data-copy>Copy text</button></div><a class="textlink" href="/contact">Other contact options</a></div>`
    );
    // Keep the user's draft out of outbound link analytics.
    $('#send-email').onclick = () => {
      window.location.href =
        'mailto:work@teeli.net?subject=' +
        encodeURIComponent('Store enquiry – ' + title) +
        '&body=' +
        encodeURIComponent($('textarea', body).value);
    };
  }
  const rows = [
    [
      ['kit', 'Free practice scene', 'Practise a shot with the Blender camera kit', '/kits/blender-camera'],
      ['camera', 'Blender AI', 'Connect Blender to an AI assistant', '/blog/blender-mcp-setup'],
      ['turbine', 'Mesh repair', 'Fix non-manifold edges in Blender', '/blog/fix-non-manifold-edges-blender'],
      ['light', 'Lighting', 'Light a product shot with AI', '/blog/blender-ai-lighting-render'],
    ],
    [
      ['camera', 'Camera skill', 'Try 64 camera moves in Blender', '/blog/blender-camera-skill-preset'],
      ['kit', 'Animation', 'Break down the 100 Points animation', '/blog/claude-blender-animation'],
      ['light', 'Modelling', 'Build a 3D model with AI in Blender', '/blog/ai-3d-modeling-blender'],
      ['turbine', 'Workflow', 'Compare Blender AI assistants', '/blog/claude-vs-gpt-astra-blender'],
    ],
    [
      [
        'camera',
        'Camera prompt',
        'Plan a controlled orbit',
        '/blog/blender-camera-skill-preset',
        'Plan a 5-second, 24 fps camera orbit in Blender. Frame the selected object with a 50 mm lens. Keep the subject centred and move 35 degrees around its vertical axis at a constant radius. Ease in and out. First give me a shot plan and flag any possible clipping. Do not change the object.',
      ],
      [
        'kit',
        'Animation prompt',
        'Stage a prop handoff',
        '/blog/claude-blender-animation#ring-breakdown',
        'Plan a 48-frame Blender shot of a suitcase changing hands. Give me a pose at frames 1, 12, 24, 36 and 48. Explain how to switch attachment between the two hands while preserving the suitcase’s world transform. List three ways to spot sliding before export.',
      ],
      [
        'light',
        'Lighting prompt',
        'Light an amber glass bottle',
        '/blog/blender-ai-lighting-render',
        'Design a studio setup for an amber glass bottle on a matte stone plinth in Blender. Keep the label readable. Describe one broad key light, a narrow rim and two dark flags, with their positions relative to the bottle. Explain how to adjust each reflection separately.',
      ],
      [
        'turbine',
        'Mesh prompt',
        'Audit a mesh before repair',
        '/blog/fix-non-manifold-edges-blender',
        'In Blender, inspect only the selected mesh. Report open boundary loops, non-manifold edges, duplicate vertices and face orientation. Distinguish intentional openings from likely holes. Do not modify the object. Give me a repair checklist and a way to verify each change.',
      ],
    ],
    [
      [
        'light',
        'Lighting settings',
        'A soft product key light',
        '/blog/blender-ai-lighting-render',
        'Start with a large area light 45° to camera left and slightly above the subject. Set its width to twice the subject height. Add a white bounce on the right. Adjust the light power to hold detail in the brightest reflection.',
      ],
      [
        'camera',
        'Camera settings',
        'A five-second push-in',
        '/blog/blender-camera-skill-preset',
        'Set 24 fps and use frames 1–120. Start with a 50 mm lens. Move the camera towards the subject by 15% of its initial distance, keeping the focal length fixed. Use Bézier interpolation and review the first and last 12 frames.',
      ],
      [
        'kit',
        'Shot settings',
        'Block a dialogue close-up',
        '/tools/blender-shot-list',
        'Try a 16:9 frame, a 65 mm lens and eye-level framing. Focus on the nearer eye. Begin with depth of field disabled, check the headroom and eyeline through the shot, then enable depth of field if the background needs separation.',
      ],
      [
        'turbine',
        'Viewport settings',
        'Inspect faces and open edges',
        '/blog/fix-non-manifold-edges-blender',
        'In Solid shading, enable Face Orientation in Viewport Overlays. In Edit Mode use edge selection, deselect all and run Select Non-Manifold. Inspect boundaries before filling any holes. Open edges can be intentional.',
      ],
    ],
  ];
  function lessons(i = 0) {
    i = Number(i);
    setGroup('topic', i);
    $('.lessons').innerHTML = rows[i]
      .map(
        ([pic, cat, title, url], j) =>
          `<${
            i > 1 ? 'button data-read="' + i + '-' + j + '"' : 'a href="' + web + url + '"'
          } class="card"><span class="thumb"><img width="772" height="430" loading="lazy" alt="" src="/landing/v4/${pic}.webp"></span><span class="type">${cat}</span><b>${title}</b></${
            i > 1 ? 'button' : 'a'
          }>`
      )
      .join('');
  }
  function read(id) {
    const [i, j] = id.split('-'),
      [, cat, title, url, recipe] = rows[i][j];
    openPanel(
      `<div class="detail"><div class="kicker">${cat}</div><h2 id="dialog-title">${title}</h2><div class="recipe">${recipe}</div><div class="actions"><button class="btn primary" data-copy>${icon(
        'copy'
      )}Copy ${i === '2' ? 'prompt' : 'settings'}</button><a class="btn secondary" href="${
        web + url
      }">Related resource</a></div></div>`
    );
  }
  async function copy(b) {
    const el = $('textarea', body) || $('.recipe', body),
      txt = el.value || el.textContent,
      old = b.innerHTML;
    try {
      await navigator.clipboard.writeText(txt);
      b.innerHTML = icon('check') + 'Copied';
    } catch {
      if (el.select) el.select();
      else {
        const r = new Range();
        r.selectNodeContents(el);
        const s = getSelection();
        s.removeAllRanges();
        s.addRange(r);
      }
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {}
      b.textContent = ok ? 'Copied' : 'Selected · copy manually';
    }
    setTimeout(() => (b.innerHTML = old), 2200);
  }
  const entries = [
    ['Check my file free', 'Free tool', 'href="#free-check"', 'STL holes GLB repair OBJ'],

    ['Video planner', 'Free tool', 'href="#planner"', 'script shot brief plan credits cost calculator retakes'],
    ['The Last Letter', 'Storyboard', 'href="#workflow"', 'four camera moves scene example Finn'],
    ['How we planned an 18-minute film', 'Film', 'href="#film"', '100 Points case study'],
    ['AI + Blender workflow', 'Guide', 'href="#pipeline"', 'character location script animation direction tree'],
    ...Object.entries(tools).map(([key, [title, desc]]) => [
      title,
      'Free tool',
      'data-tool="' + key + '"',
      desc + ' STL GLB OBJ model file ' + (key === 'convert' ? 'conversion formats' : ''),
    ]),
    ...packs.map(([key, title, kind, desc]) => [
      title,
      kitByKey(key)?.[3] || categories[kind],
      'data-product="' + key + '"',
      desc +
        ' assets animation pack ' +
        (kitByKey(key)
          ? kitByKey(key).slice(3, 7).join(' ')
          : kind === 3
          ? 'scene environment location map'
          : 'rigged'),
    ]),
    ...rows.flatMap((group, i) =>
      group.map(([, kind, title, url], j) => [
        title,
        ['Article', 'Skill', 'Prompt', 'Settings'][i],
        i < 2 ? 'href="' + web + url + '"' : 'data-read="' + i + '-' + j + '"',
        kind + ' Blender',
      ])
    ),
    ...[
      ['Shot list planner', '/tools/blender-shot-list', 'Free tool'],
      ['Dubbing sync checker', '/tools/dubbing-sync-checker', 'Free tool'],
      ['3D printing cost calculator', '/tools/3d-printing-cost-calculator', 'Free tool'],
      ['AI for Blender', '/blog/ai-for-blender', 'Guide'],
      ['3D glossary', '/glossary', 'Learn'],
      ['All articles', '/blog', 'Blog'],
      ['All tools', '/tools', 'Directory'],
      ['Contact the studio', '/contact', 'Support'],
    ].map(([name, path, kind]) => [name, kind, 'href="' + web + path + '"', '']),
  ];
  function find() {
    openPanel(
      '<div class="finder"><h2 id="dialog-title">Search Teeli</h2><input type="search" aria-label="Search tools, assets and guides" placeholder="Search tools, assets and guides" autocomplete="off"><div class="results" aria-live="polite"></div></div>'
    );
    const input = $('.finder input');
    input.oninput = () => {
      const q = input.value.trim().toLowerCase().split(/\s+/);
      $('.results').innerHTML =
        entries
          .filter(([title, cat, , tags]) =>
            q.every((w) => (title + ' ' + cat + ' ' + tags).toLowerCase().includes(w.replace(/s$/, '')))
          )
          .map(([title, cat, attrs]) => {
            const tag = attrs.startsWith('href') ? 'a' : 'button';
            return '<' + tag + ' ' + attrs + '>' + title + '<span>' + cat + '</span></' + tag + '>';
          })
          .join('') || '<p>No matches. Try “mesh”, “camera” or “character”.</p>';
    };
    input.oninput();
    input.onkeydown = (e) => {
      if (e.isComposing) return;
      if (e.key === 'Enter' || e.key === 'ArrowDown') e.preventDefault();
      if (e.key === 'Enter') $('.results > :is(button,a)')?.click();
      if (e.key === 'ArrowDown') $('.results > :is(button,a)')?.focus();
    };
  }
  listen(root, 'click', (e) => {
    const b = e.target.closest('button,a');
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
    }
    if (b === trigger) return;
    if (e.target.closest('.teeli-sheet') && !b?.closest('nav')) return;
    if (b?.matches('.navtoggle')) {
      const active = b.getAttribute('aria-expanded') === 'false';
      hideMenu(true);
      b.nextElementSibling.hidden = !active;
      b.setAttribute('aria-expanded', active);
      if (active && mobileMenu.media.matches) mobileMenu.reveal(b);
      return;
    }
    if (!e.target.closest('nav') || b) hideMenu();
    if (!b) return;
    const d = b.dataset;
    if (b.matches('.search')) find();
    if (b.matches('.close,[data-dismiss]')) modal.close();
    if (d.mode) {
      const key = d.mode,
        pf = { color: $('#color-photo'), set: $('#set-photo'), mesh: $('#wire-photo') };
      const current = pf[key];
      if (!current.getAttribute('src')) {
        current.src = key === 'mesh' ? '/landing/v4/mesh.webp' : '/landing/v4/coast.webp';
        current.onerror = () => {
          current.removeAttribute('src');
          root.querySelector('[data-mode=color]').click();
          toast('Preview unavailable. Please retry.');
        };
      }
      for (const item of $$('[data-mode]')) item.setAttribute('aria-pressed', item === b);
      for (const item of Object.values(pf)) item.hidden = item !== current;
      $('.coast').dataset.layer = key;
    }
    if (b.matches('.results a[href^="#"]')) modal.close();
    if (d.tool) tool(d.tool);
    if (d.shop || d.collection) showPacks(d.shop || d.collection);
    if (d.pin) savePack(d.pin, b);
    if (d.product) pack(d.product);
    if (d.enquire) enquire(d.enquire);
    if (d.study || d.topic) lessons(d.study || d.topic);
    if (d.read) read(d.read);
    if ('copy' in d) copy(b);
  });
  listen(document, 'keydown', (e) => {
    if (e.key === 'Escape' && !modal.open && !mobileMenu.isOpen()) {
      const last = $('.navtoggle[aria-expanded="true"]');
      last?.focus();
      hideMenu();
    }
    if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      find();
    }
  });
  listen(document, 'focusin', (e) => {
    if (!e.target.closest('nav,.mobile,.teeli-sheet')) hideMenu();
  });
  showPacks();
  /* Video planner and film direction */

  const shots = [
    [
      'Establish the stakes',
      'Wide',
      '24 mm',
      '00:00',
      '00:03',
      3,
      'Finn has one letter left. The last train is already at the bridge. Keep both in frame so the deadline is clear without dialogue.',
      'Finn runs toward a red train on a seaside bridge.',
    ],
    [
      'Stay with the chase',
      'Side track',
      '35 mm',
      '00:03',
      '00:06',
      3,
      'Match the camera to Finn’s stride. The train slides past behind him while the red seal stays in view. A short glance at the carriage tells us where he’s headed.',
      'Finn runs beside the carriage with the sealed letter.',
    ],
    [
      'Show the decision',
      'Insert',
      '85 mm',
      '00:06',
      '00:08',
      2,
      'Cut on the reach. Hold the camera still as the letter slips through the slot. Check the paw, the seal and the envelope on either side of the cut.',
      'A fox paw pushes the sealed envelope into a brass mail slot.',
    ],
    [
      'Give the ending room',
      'Close-up',
      '65 mm',
      '00:08',
      '00:12',
      4,
      'Let the train recede before Finn smiles. Hold a beat on his face. His reaction and the departing train resolve the question from the first shot.',
      'Finn looks relieved as the red train pulls away.',
    ],
  ];
  const formats = [
    [
      'Animated film',
      1200,
      6,
      3,
      '16:9',
      'Give each scene a turning point.',
      'Time the dialogue first. Keep a cast list and location map for each chapter, and review a short test before committing to a long sequence.',
      'Coastal Story Kit',
      'story-kit',
      'Build chapters from the recording. Identify what each character wants, the obstacle, and the action that changes the outcome. Track props and screen direction between scenes.',
    ],
    [
      'Short or reel',
      30,
      3,
      2,
      '9:16',
      'Make the first frame a question.',
      'Open on the obstacle, cut to the attempt and hold on the result. Keep the action inside the centre of a vertical frame.',
      'Story & Hook Prompts',
      'story-prompts',
      'Start with a readable visual question. Keep one objective, one escalation and a clear payoff. Check the action without sound and leave safe space for subtitles.',
    ],
    [
      'Faceless channel',
      600,
      5,
      2,
      '16:9',
      'Turn a format into a series.',
      'Record the narration, then reuse your set and camera positions across episodes. Give every new claim a specific visual example.',
      'Episode Director Skill',
      'episode-skill',
      'Split the narration into claims, examples and reveals. Match each claim to one concrete image or demonstration. Flag unsupported claims. Keep title safe areas and a recurring visual motif across episodes.',
    ],
    [
      'Product film',
      15,
      3,
      3,
      '9:16',
      'Show the detail that sells it.',
      'Hold the product shape, label and lighting steady across shots. Move from the customer’s problem to a demonstration and a clean pack shot.',
      'Product Camera Kit',
      'product-kit',
      'Keep the approved product geometry, packaging and brand colours locked. Give the viewer a clear use case, a readable detail, a demonstration and a final hero frame. Do not invent product claims.',
    ],
  ];
  const exampleScript =
    'Finn has one last letter to post before the coastal train leaves. He spots it crossing the bridge, runs to the mail carriage, pushes the letter through its brass slot, and catches his breath as the train leaves.';
  const samplePrompts = {
    board: [
      'The Last Letter · scene prompt',
      `Plan a 12-second scene at 24 fps. Use a single approved fox rig, green aviator jacket, yellow scarf, red-sealed envelope and coastal railway set. Story: ${exampleScript}

${shots
  .map(([, move, lens, start, stop, , note]) => start + '–' + stop + ' / ' + move + ' / ' + lens + '\n' + note)
  .join('\n\n')}

Treat lenses as starting points. Work from one approved location with a named bridge, carriage and mail slot. For each cut, specify the subject, camera position, motion and what changes. Check which paw carries the envelope, the light direction, eye line and train travel. Flag conflicts before animating. Return a shot table and review frame numbers.`,
    ],
    script: [
      'Story development prompt',
      `Read my script once. State what the lead wants, what makes it urgent and which action resolves it. Rewrite the first five seconds as a visual question that works on mute. Keep my ending. Replace one line of explanation with a visible action. Name the prop or reaction that carries the payoff. Give me a table of beats, durations, actions and the new information in each shot. Flag any beat that only repeats the previous one.`,
    ],
    rig: [
      'Character continuity prompt',
      `Inspect a duplicate Blender scene. Find the approved rig and list its armature, linked meshes, materials, clothing and prop attachments. Reuse it across shots. Keep the scarf, jacket, goggles and body proportions unchanged. For the run, check planted feet against the ground, hand contact with the envelope and follow-through on the scarf. Compare the last pose of each shot to the next opening pose. Flag missing controls. Do not replace the rig.`,
    ],
    set: [
      'Location continuity prompt',
      `Take the approved coastal railway file as the master set. Record the world positions of the train track, lighthouse, platform edge and mail slot. Place cameras in the existing scene. Preserve the light direction, set scale and screen direction. Mark the route the character can actually run. If the bridge, carriage or railing blocks a camera, propose a different position. Keep the original scene untouched.`,
    ],
    skill: [
      'Camera direction skill · free sample',
      `Use the timed voice track and approved set. For each phrase, name one thing the audience must see. Choose a static camera first. Add movement only when it reveals information or follows a change of action. In a working copy, frame the start, middle and end of each move. Check eyeline, horizon, crop and occlusion. Give me one camera log with lens, start and end frames, target, reason and review notes. Flag missing objects instead of inventing names.`,
    ],
    product: [
      'Product film prompt',
      `Use the approved product model and a 15-second timeline at 24 fps. Frames 1–72 show the customer’s problem. Frames 73–216 show the product in use. Frames 217–312 reveal the key detail in a short arc. Frames 313–360 hold on a clean label. Preserve shape, colour, scale and packaging. Frame for 9:16. Give me camera positions and lighting notes, and flag any shot where the label would be unreadable. Use only approved claims.`,
    ],
    review: [
      'Sequence review prompt',
      `Review my low-resolution cut against the voice track and shot table. Compare each cut’s outgoing and incoming frame for costume, expression, prop hand, placement and screen direction. Inspect fast motion once at normal speed and once frame by frame. Flag missing files and timing gaps. List affected shot IDs, severity and a single fix for each. Preserve approved shots and schedule only failed shots for a new pass.`,
    ],
  };
  const steps = [
    [
      'Write the moment that matters',
      'Finn needs to post one letter before the train leaves. That deadline gives every camera move a reason. Match the beats to your recording before spending time on animation.',
      'Try the story prompt',
      'script',
    ],
    [
      'Keep one approved character',
      'Load the same rig, wardrobe and materials for each shot. Change the pose and expression. Check the paw that holds the letter, foot contact and the scarf as Finn runs.',
      'Try the character prompt',
      'rig',
    ],
    [
      'Return to the same place',
      'Keep the bridge, lighthouse, track and lights in one master scene. Change where the camera stands. Check distances and the direction of travel at each cut.',
      'Try the location prompt',
      'set',
    ],
    [
      'Give the camera a purpose',
      'Use the wide shot to show the deadline. Track the chase, stop for the mail slot and hold on the reaction. A skill saves these decisions as instructions for the next scene.',
      'Try the camera skill',
      'skill',
    ],
    [
      'Review a rough cut in batches',
      'Preview the sequence at low resolution with sound. Flag timing, character contact and cut errors by shot ID. Keep approved work and revise only the shots that missed.',
      'Get the review checklist',
      'review',
    ],
  ];
  let branchId = 0;
  function branch(n) {
    branchId = Number(n);
    setGroup('branch', branchId);
    const [title, txt, cta] = steps[branchId];
    $('.branch-info h3').textContent = title;
    $('.branch-info p').textContent = txt;
    $('#try-step').textContent = cta;
  }
  function downloadFile(name, content, type = 'text/plain;charset=utf-8') {
    const uri = URL.createObjectURL(new Blob([content], { type }));
    const dl = document.createElement('a');
    dl.href = uri;
    dl.download = name;
    root.append(dl);
    dl.click();
    dl.remove();
    setTimeout(() => URL.revokeObjectURL(uri), 45000);
  }
  function showPrompt(name, key = '') {
    const [title, txt] = samplePrompts[name];
    openPanel(`<div class="detail"><div class="kicker">${icon(
      'copy'
    )} Free sample</div><h2 id="dialog-title">${title}</h2><div class="recipe"></div>
 <div class="actions"><button class="btn primary" data-copy>${icon('copy')}Copy prompt</button>
 ${
   name === 'skill'
     ? '<a class="btn secondary" href="/downloads/teeli-camera-review/SKILL.md" download="SKILL.md">Download skill</a>'
     : '<button class="btn secondary" id="save-sample">Save sample</button>'
 }
 </div>${key ? '<button class="more return-kit" data-product="' + key + '">Back to kit</button>' : ''}</div>`);
    $('.recipe').textContent = txt;
    if (name === 'board') {
      const a = document.createElement('a');
      a.className = 'textlink';
      a.href = '/downloads/last-letter-24fps.csv';
      a.download = 'last-letter-24fps.csv';
      a.textContent = 'Download the four-shot example (.csv)';
      $('.detail .actions').after(a);
    }
    if ($('#save-sample')) $('#save-sample').onclick = () => downloadFile('teeli-' + name + '.txt', txt);
  }
  function openKit([id, title, src, type, desc, items, who, sample]) {
    openPanel(`<img src="/landing/v4/${src}.webp" class="cover" alt=""><div class="detail">
 <div class="kicker">${type} · Paid kit preview</div><h2 id="dialog-title">${title}</h2><p>${desc}</p>
 <p><strong>Planned for ${who.toLowerCase()}</strong></p>${list(items)}
 <p class="note">Request a quote to confirm availability, licence, supported software and delivery. The sample below is free.</p>
 <div class="actions"><button class="btn primary" data-enquire="${id}">${icon('mail')}Request price</button>
 <button class="btn secondary" data-sample="${sample}" data-key="${id}">Try free sample</button></div></div>`);
  }
  const startTimes = [0, 3, 6, 8];
  let currentShot = 0,
    position = 0,
    playing = false,
    tick = 0,
    mark = 0;
  function jump(t) {
    position = Math.max(0, Math.min(t, 12));
    const which = startTimes.filter((val) => val <= position).length - 1;
    if (which !== currentShot) {
      currentShot = which;
      const shot = shots[which];
      $('#filmframe').src = '/landing/v4/cut-' + which + '.webp';
      $('#filmframe').alt = shot[7];
      $('#cue').textContent = shot[3] + ' – ' + shot[4];
      $('#direction').textContent = shot[6];
      setGroup('cut', which);
    }
    $('#counter').textContent = '00:' + String(Math.floor(position)).padStart(2, '0');
    $('#seek').value = position;
    $('#seek').style.setProperty('--pos', (position / 12) * 100 + '%');
  }
  function controls(on) {
    playing = on;
    $('.play').innerHTML = icon(on ? 'pause' : 'play');
    $('.play').setAttribute(
      'aria-label',
      on ? 'Pause storyboard' : position >= 12 ? 'Replay storyboard' : 'Play storyboard'
    );
    if (!on) {
      cancelAnimationFrame(tick);
      return;
    }
    if (position >= 12) jump(0);
    mark = performance.now() - position * 1000;
    function loop(now) {
      if (!playing) return;
      jump((now - mark) / 1000);
      if (position >= 12) controls(false);
      else tick = requestAnimationFrame(loop);
    }
    tick = requestAnimationFrame(loop);
  }
  $('.play').onclick = () => controls(!playing);
  $('#seek').oninput = (e) => {
    jump(Number(e.target.value));
    controls(false);
  };
  listen(document, 'visibilitychange', () => {
    if (document.hidden) controls(false);
  });
  const visibility = new IntersectionObserver(
    ([v]) => {
      if (!v.isIntersecting && playing) controls(false);
    },
    { threshold: 0 }
  );
  visibility.observe($('.movie'));
  const nfmt = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 3 });
  const runtimeLabel = (n) => (n < 60 ? n + 's' : n / 60 + ' min');
  let activeFormat = 0,
    planResult = null;
  function chooseFormat(i) {
    activeFormat = Number(i);
    setGroup('format', activeFormat);
    const [name, time, avg, takes, ratio, hook, note, packName, id] = formats[activeFormat];
    $('#duration').value = time;
    $('#length').value = avg;
    $('#attempts').value = takes;
    $('#audience').textContent = hook;
    $('#approach').textContent = note;
    $('#matched-kit').dataset.product = id;
    $('#matched-kit').textContent = 'View ' + packName;
    $('#format-name').textContent = name;
    $('#ratio').textContent = ratio;
    calculate();
  }
  function calculate() {
    const [runtime, seconds, takes, rate] = ['duration', 'length', 'attempts', 'credits'].map((k) =>
      Number($('#' + k).value)
    );
    const invalid = ['attempts', 'credits'].find(
      (id) => $('#' + id).value.trim() === '' || !$('#' + id).validity.valid
    );
    $('#make-brief').disabled = !!invalid;
    $('#estimate-text').hidden = !!invalid;
    if (invalid) {
      planResult = null;
      $('#calc-status').textContent =
        invalid === 'attempts'
          ? 'Use a whole number from 1 to 100 for attempts.'
          : 'Enter a rate from 0 to 100,000 credits per attempt.';
      return;
    }
    const count = Math.ceil(runtime / seconds),
      base = count * rate,
      total = base * takes;
    planResult = { runtime, seconds, takes, rate, count, total };
    $('#total').textContent = nfmt(total);
    $('#calculation').textContent =
      count +
      ' shot' +
      (count === 1 ? '' : 's') +
      ' × ' +
      takes +
      ' attempt' +
      (takes === 1 ? '' : 's') +
      ' × ' +
      nfmt(rate) +
      ' credits';
    $('.bar div').style.width = (total ? 100 / takes : 0) + '%';
    $('.bar').hidden = !total;
    $('#first-cost').textContent = 'First takes · ' + nfmt(base);
    $('#retry-cost').textContent = 'Retries · ' + nfmt(total - base);
    $('#calc-status').textContent =
      'Estimated clip cost for ' +
      runtimeLabel(runtime) +
      '. ' +
      [
        'In Blender, retime the action and keep the rig and set.',
        'In Blender, recut the opening while keeping the later shots.',
        'In Blender, keep the set and update the timing for the next voice track.',
        'In Blender, adjust a camera keyframe while keeping the product geometry.',
      ][activeFormat] +
      ' Allow for setup, computing time and review.';
  }
  for (const field of $$('.fields input,.fields select')) listen(field, 'input', calculate);
  function timeline(p) {
    const fields = [
      'Shot',
      'In frame',
      'Out frame (inclusive)',
      'Duration (s)',
      'Scene',
      'Character or product',
      'Action',
      'Camera / lens',
      'Continuity',
      'Review',
    ];
    const lines = [fields.join(',')];
    for (let i = 0; i < p.count; i++) {
      const start = i * p.seconds,
        end = Math.min(start + p.seconds, p.runtime);
      lines.push(
        [
          'S' + String(i + 1).padStart(3, '0'),
          start * 24 + 1,
          end * 24,
          end - start,
          '',
          '',
          '',
          '',
          '',
          'To plan',
        ].join(',')
      );
    }
    return lines.join('\r\n') + '\r\n';
  }
  let scriptDraft = '';
  function briefText(p, format, text) {
    return `# Production brief • ${format[0]}

Target: ${runtimeLabel(p.runtime)} / ${format[4]} / 24 fps / frames 1–${p.runtime * 24} inclusive
Working estimate: ${p.count} shots at about ${
      p.seconds
    }s each. Adjust shot lengths to match the approved performance and narration. Flag any mismatch with the target duration.

## Story input
${
  text.trim() ||
  '[Insert script or approved narration here. Attach the voice track, character reference, location and available Blender files.]'
}

## Direction
${format[8]}

## Reusable instructions for my AI assistant
1. Read the entire script and timed narration. Identify the goal, obstacle and payoff. Break the story into scenes, with one sentence on why each exists. Flag any missing input or rights clearance.
2. Make a continuity sheet. Assign a stable name to each cast member, rig, wardrobe, prop, set, light setup and product variant. Record starting and ending states. Keep approved source files unchanged.
3. Make one shot list with shot ID, scene, first and last frame, action, camera, focal length, movement, dialogue cue and continuity handoff. Choose moves to reveal information. Keep cuts readable with the sound off.
4. Work in a duplicate Blender project if a compatible connection and approved assets are available. Reuse named assets. Build a short blocking pass, then stage approved shots in batches. Check planted feet, hand contact, gaze, easing and sound sync. If you lack Blender access, provide the directions and list what remains unexecuted.
5. Review first, middle, last and fastest frames in each shot, then play the cut at speed. Compare adjacent poses and camera axes. Report exceptions by ID. Save versions and resume from the last approved shot. Do not overwrite the master.

## Planning assumptions
If each shot is a separate generated clip, ${p.count} × ${p.takes} attempts × ${p.rate} credits = ${nfmt(
      p.total
    )} credits under the inputs supplied. Excludes production time, software, compute and asset costs.
`;
  }
  function openBrief() {
    if (!planResult) return;
    const p = { ...planResult },
      format = formats[activeFormat];
    openPanel(`<div class="detail brief"><div class="kicker">${format[0]} · ${runtimeLabel(p.runtime)} · ${
      format[4]
    }</div><h2 id="dialog-title">Your production brief</h2>
 <p>Add your story once. Take the instructions to your AI assistant and use the CSV as a starting timeline for ${
   p.count
 } planned shots at 24 fps.</p>
 <label for="script">Script or idea <span>(optional)</span></label><textarea id="script" placeholder="Paste your script or leave this blank for a reusable template."></textarea>
 <p class="note">This planner formats your text on this page. It doesn’t upload your script, generate footage or run Blender.</p>
 <details><summary>Preview the full brief${icon('chevron')}</summary><div class="recipe"></div></details>
 <div class="actions"><button class="btn primary" id="download-brief">Save brief (.md)</button><button class="btn secondary" id="copy-brief">Copy brief</button></div><button class="more" id="shot-file">Download timing sheet (.csv)</button></div>`);
    const input = $('#script'),
      preview = $('.brief .recipe');
    input.value = scriptDraft;
    const sync = () => {
      scriptDraft = input.value;
      preview.textContent = briefText(p, format, scriptDraft);
    };
    input.oninput = sync;
    sync();
    $('#download-brief').onclick = () => downloadFile('teeli-production-brief.md', preview.textContent);
    $('#shot-file').onclick = () =>
      downloadFile('teeli-timeline-24fps.csv', timeline(p), 'text/csv;charset=utf-8');
    $('#copy-brief').onclick = async (e) => {
      const target = e.currentTarget;
      try {
        await navigator.clipboard.writeText(preview.textContent);
        target.textContent = 'Copied';
      } catch {
        $('.brief details').open = true;
        const range = document.createRange();
        range.selectNodeContents(preview);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        target.textContent = 'Selected · copy manually';
      }
      setTimeout(() => (target.textContent = 'Copy brief'), 2000);
    };
  }
  $('#make-brief').onclick = openBrief;
  $('#view-direction').onclick = () => showPrompt('board');
  $('#try-step').onclick = () => showPrompt(steps[branchId][3]);
  listen(root, 'click', (event) => {
    const el = event.target.closest('button,a');
    if (!el) return;
    const d = el.dataset;
    if ('branch' in d) branch(d.branch);
    if ('cut' in d) {
      jump(startTimes[Number(d.cut)]);
      controls(false);
    }
    if ('sample' in d) {
      if (d.sample.includes('-')) openLab(d.sample);
      else showPrompt(d.sample, d.key);
    }
    if ('format' in d) chooseFormat(d.format);
    if (modal.open && playing) controls(false);
  });
  branch(0);
  chooseFormat(0);

  const repairNotes = [
    [
      'The location keeps changing',
      'Link the same coastal set into every shot. Mark the bridge, platform and track in one file. Move the camera until the train and the fox read clearly, then check the next cut against those landmarks.',
    ],
    [
      'The chase feels weightless',
      'Check the frames where each boot touches the platform. Adjust the stride to keep that foot planted. Track the torso and let the scarf trail behind to make speed visible.',
    ],
    [
      'The letter jumps between frames',
      'Check the last frame held in the paw and the first frame inside the slot. Match the envelope’s position and angle, then change the attachment on that frame. Leave the rest of the scene untouched.',
    ],
    [
      'The reaction feels mechanical',
      'Hold the camera still. Let Finn’s eyes follow the train before his smile starts. Preview the pause with the voice track and adjust the expression keys until the relief reads.',
    ],
  ];
  function shotHelp() {
    controls(false);
    const [title, reason] = repairNotes[currentShot],
      [name, move, lens, t0, t1] = shots[currentShot];
    openPanel(`<img class="cover" alt="${name}" src="/landing/v4/cut-${currentShot}.webp"><div class="detail"><div class="kicker">${move} · ${lens} · ${t0} – ${t1}</div>
 <h2 id="dialog-title">${title}</h2><p>${reason}</p><p class="note">Keep the approved rig and set. Preview the changed shot with the cut before and after it.</p>
 <div class="actions"><button class="btn primary" id="fix-prompt">Get fix prompt</button><button class="btn secondary" data-dismiss>Back to shots</button></div></div>`);
    $('#fix-prompt').onclick = () => {
      samplePrompts.fix = [
        name + ' · fix prompt',
        'Review only the ' +
          move.toLowerCase() +
          ' shot, ' +
          t0 +
          '–' +
          t1 +
          ' in a copy of the Blender scene. ' +
          reason +
          ' Preserve other shots. Show what needs to change, then give the exact frames to review. If you cannot inspect the file, mark your suggestions as untested.',
      ];
      showPrompt('fix');
    };
  }
  $('#fix-shot').onclick = shotHelp;
  /* Creator tools and AI comparisons */

  const caseInfo = [
    [
      'compare',
      'Claude Opus vs GPT Astra',
      'Talking close-up',
      'Opus 5.6 Max gave Kabir separate eyelid and mouth controls. A faint crescent remained in a closed blink.',
      'Recurring cast',
      'GPT-6.3 Astra reused a rig across three outfits with shared walk and run cycles.',
      'The starting files differed. These results describe two workflows and cannot establish a speed winner.',
      'Build a fair test',
      'model-test',
      'claude-vs-gpt-astra-blender',
      'Expression study with Finn. See the Kabir files in the article.',
    ],
    [
      'light',
      'Why did the last letter disappear?',
      'At 43°',
      'The final E wrapped out of view around the bottle. Generating a new label would change the artwork.',
      'At 18°',
      'The same letter came back into view after adjusting the camera angle.',
      'These angles apply to the bottle in this test. Check your packaging at delivery size.',
      'Get the shot checklist',
      'product-test',
      'ai-product-video-vs-blender',
      'Lighting study. See the actual bottle test in the article.',
    ],
    [
      'kit',
      'Can the assistant see your scene?',
      'The connection',
      'First check that the editor and the client share the same connection settings.',
      'The proof',
      'Rename a test object by hand. Ask the assistant for its new name without telling it what you changed.',
      'A read-only check helps isolate connection problems before you ask for edits.',
      'Try the connection test',
      'setup-test',
      'blender-mcp-gemini-other-clients',
      'Practice scene. See the client setup guide for exact steps.',
    ],
  ];
  function switchCase(index) {
    setGroup('studycase', index);
    const [image, title, a, x, b, y, note, cta, route, article, caption] = caseInfo[index];
    $(
      '#casecontent'
    ).innerHTML = `<figure><img alt="" src="/landing/v4/${image}.webp" width="720" height="478" loading="lazy"><figcaption>${caption}</figcaption></figure>
 <div class="findings"><h3>${title}</h3><dl><dt>${a}</dt><dd>${x}</dd><dt>${b}</dt><dd>${y}</dd></dl><p>${note}</p><div class="actions"><button class="btn primary" data-lab="${route}">${cta}</button><a class="textlink" href="/blog/${article}">Read the full article</a></div></div>`;
  }
  switchCase(0);
  const labs = {
    'image-to-3d': ['Image to 3D brief', 'image-kit', 'character reference prompt skill Claude Opus Astra Fable'],
    'rig-check': [
      'Character rig check',
      'motion-kit',
      'pose skin weights skeleton GLB test blink broken animation',
    ],
    'model-test': ['Compare AI models', 'test-kit', 'Claude Opus vs GPT Astra Fable scorecard'],
    'product-test': ['Product shot checklist', 'product-kit', 'label orbit brand accuracy bottle video camera'],
    'setup-test': ['AI connection test', 'setup-kit', 'MCP Gemini Claude connection setup server Blender'],
    'mesh-test': ['Mesh inspection prompt', 'image-kit', 'GPT Ada holes materials mesh audit'],
    'camera-test': ['Camera framing test', 'episode-skill', 'camera navigation practice shot Blender'],
  };
  entries.unshift(
    ...Object.entries(labs).map(([route, [title, , keywords]]) => [
      title,
      'Free tool',
      `data-lab="${route}"`,
      keywords,
    ])
  );
  const sources = [
    'kabir',
    'product',
    'claude-de',
    'mcp',
    'mcp-fix',
    'image',
    'ada',
    'camera',
    'claude',
    'rig',
    'home',
  ];
  const originTag = new URLSearchParams(location.search).get('from');
  const source = sources.includes(originTag) ? originTag : 'home';
  let current = '',
    imageUrl = '',
    glbText = '';
  function releasePreview() {
    if (imageUrl) {
      URL.revokeObjectURL(imageUrl);
      imageUrl = '';
    }
  }
  function signal(action, kit = '') {
    window.dispatchEvent(new CustomEvent('teeli:journey', { detail: { action, source, tool: current, kit } }));
  }
  function panel(title, desc, inner, label = 'Free tool') {
    openPanel(
      `<div class="detail lab"><div class="kicker">${icon(
        'sparkle'
      )}${label}</div><h2 id="dialog-title">${title}</h2><p>${desc}</p>${inner}</div>`
    );
  }
  function select(id, label, options, start = 0) {
    return `<label>${label}<select id="${id}">${options
      .map((v, i) => `<option${i === start ? ' selected' : ''}>${v}</option>`)
      .join('')}</select></label>`;
  }
  const assistants = ['GPT Astra', 'Claude Opus', 'Claude Fable', 'Other assistant'];
  const skillBtn =
    '<a class="btn secondary" data-skilled href="/downloads/teeli-reference-brief/SKILL.md" download="SKILL.md">Download sample skill</a>';
  const cardTests = [
    [
      'Blink and speak',
      'Check both lids at full closure and the lip corners on an open vowel.',
      'Separate lid motion from jaw controls. Inspect lid intersections and cheek weights, then retest a blink with the jaw open.',
    ],
    [
      'Bend an elbow',
      'Bend past 90° and check the sleeve and inside crease.',
      'Check elbow pivot placement, supporting edge loops and the forearm weight transition. Correct the smallest pinched area.',
    ],
    [
      'Grip a prop',
      'Close the fingers and rotate the wrist. Watch the fingertips.',
      'Check finger axes, thumb opposition and local skin weights. Retest on the same prop with the wrist turned.',
    ],
    [
      'Plant a foot',
      'Play a stride side-on and watch the heel against a fixed marker.',
      'Mark contact frames. Compare the planted foot in world space to the root motion and check IK target drift before editing weights.',
    ],
  ];
  function result(title, text, lead, extra = '', redo = 'Edit inputs') {
    const kit = labs[current][1];
    const [, name, , , desc] = kitByKey(kit);
    signal('sample_ready');
    panel(
      title,
      lead,
      `<div class="recipe" role="region" aria-label="Free sample" tabindex="0"></div>
 <div class="actions"><button class="btn primary" data-copy>${icon(
   'copy'
 )}Copy text</button><button class="btn secondary" id="save-lab">Save .md</button>${extra}</div>
 ${redo ? `<button class="more rerun" data-lab="${current}">${redo}</button>` : ''}
 <div class="nextkit"><div><strong>${name}</strong><p>${desc}</p></div><button class="btn secondary" data-product="${kit}">View paid kit</button></div>`,
      'Your free sample'
    );
    $('.lab .recipe').textContent = text;
    $('#save-lab').onclick = () => {
      signal('sample_save');
      downloadFile('teeli-' + current + '.md', text);
    };
  }
  const formMemory = {};
  function remember() {
    for (const el of $$('.lab input:not([type=file]),.lab select')) formMemory[el.id] = el.value;
  }
  function restore() {
    for (const el of $$('.lab input:not([type=file]),.lab select'))
      if (el.id in formMemory) el.value = formMemory[el.id];
  }
  function imageBrief() {
    panel(
      'Image to 3D brief',
      'Use Finn or add your own reference. Describe it below to get a prompt and a sample skill. Your image stays on this device.',
      `<form id="image-form">
 <div class="pickrow"><img src="${
   imageUrl || '/landing/v4/reference.webp'
 }" id="ref-preview" alt="Reference preview"><div><label>Optional reference<input id="local-image" type="file" accept="image/jpeg,image/webp,image/png"></label><button type="button" class="more" id="use-finn">Use Finn’s example</button></div></div>
 <div class="labfields"><label class="full">Character and defining details<input required maxlength="320" id="features" placeholder="Subject, proportions, colours, accessories" value="Fox pilot with brass goggles, a yellow scarf and a green jacket"></label>
 ${select('movement', 'First action', ['Walk and run', 'Speak and blink', 'Grip a prop', 'Turn in place'])}
 ${select('deliver', 'Target format', ['GLB', 'FBX', 'Editable .blend', 'USD'])}
 ${select('assistant', 'Brief for', assistants)}
 ${select('startfile', 'Starting material', [
   'Single reference',
   'Multiple views',
   'Reference and existing rig',
 ])}</div>
 <p class="note" id="reference-note" aria-live="polite">This tool uses your description. Attach the original image to your assistant when you run the brief.</p>
 <div class="actions"><button class="btn primary">Create free brief</button>${skillBtn}</div></form>`
    );
    restore();
    const input = $('#local-image'),
      details = $('#features'),
      preview = $('#ref-preview'),
      note = $('#reference-note');
    input.onchange = () => {
      const f = input.files[0];
      if (!f) return;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 12000000) {
        note.textContent = 'Choose a PNG, JPEG or WebP up to 12 MB.';
        input.value = '';
        return;
      }
      releasePreview();
      imageUrl = URL.createObjectURL(f);
      preview.onerror = () => {
        releasePreview();
        preview.src = '/landing/v4/reference.webp';
        note.textContent = 'Preview unavailable. Describe the reference or try another file.';
        input.value = '';
      };
      preview.src = imageUrl;
      details.value = '';
      note.textContent = 'Describe the image above. This page does not analyse or upload the image.';
      details.focus();
    };
    $('#use-finn').onclick = () => {
      releasePreview();
      input.value = '';
      preview.src = '/landing/v4/reference.webp';
      details.value = details.defaultValue;
      note.textContent = 'Example selected. Edit the details to match your own reference.';
    };
    $('#image-form').onsubmit = (e) => {
      e.preventDefault();
      if (!details.value.trim()) {
        details.focus();
        return;
      }
      remember();
      const { features, assistant, deliver, movement, startfile } = formMemory;
      const test = [
        cardTests[3],
        cardTests[0],
        cardTests[2],
        ['Turn', 'Check shoulder width, coat clearance and accessory drift at 0°, 90° and 180°.'],
      ][$('#movement').selectedIndex];
      result(
        'Your image to 3D brief',
        `# Character assignment for ${assistant}
Reference supplied separately · ${startfile}
Subject · ${features.trim()}
Action · ${movement}
Delivery · ${deliver} plus an editable source copy

1. Match the reference. Separate visible facts from assumptions about hidden surfaces. Identify scale, silhouette, palette and the details that must survive a change of angle.
2. ${
          startfile.includes('existing')
            ? 'Inspect the supplied rig before changing anything. Preserve rest pose, names, controls and actions.'
            : 'Make a low-detail blockout first. Match proportions in front, side and three-quarter views. Label any invented view.'
        } Show a grey preview for review before detailing.
3. Plan articulation for the requested motion. Separate rigid parts from bending areas. ${
          test[1]
        } Inspect the start, extreme and return frames.
4. Reopen the ${deliver} version and check scale, facing, materials, weights and exported animation. List anything lost in conversion. Provide file names, evidence and corrections needed.

Work in a copy. If the reference, editor or export support is missing, report the gap and give me an actionable plan. Never claim an unrun test passed.`,
        'Attach your reference and this brief to an assistant with access to your 3D editor. The sample skill adds review steps before export.',
        skillBtn,
        'Edit my brief'
      );
    };
  }

  async function inspectGLB(file) {
    const fail = () => {
      throw Error('Unreadable GLB 2.0 header');
    };
    if (file.size < 24) fail();
    const h = new DataView(await file.slice(0, 20).arrayBuffer());
    const read = (pos) => h.getUint32(pos, true),
      length = read(12);
    if (
      read(0) !== 0x46546c67 ||
      read(4) !== 2 ||
      read(8) !== file.size ||
      !length ||
      length % 4 ||
      length > 8388608 ||
      length + 20 > file.size ||
      read(16) !== 0x4e4f534a
    )
      fail();
    const data = JSON.parse(await file.slice(20, 20 + length).text());
    if (data?.asset?.version !== '2.0') fail();
    const { nodes = [], meshes = [], skins = [], animations = [] } = data;
    if (![nodes, meshes, skins, animations].every(Array.isArray)) fail();
    let bound = 0;
    const joints = new Set(),
      seen = new Set();
    const valid = (n, arr) => Number.isInteger(n) && n >= 0 && n < arr.length && arr[n];
    for (const n of nodes) {
      if (!valid(n?.skin, skins) || !valid(n?.mesh, meshes)) continue;
      const skin = skins[n.skin];
      if (!Array.isArray(skin.joints) || !skin.joints.length) continue;
      bound++;
      if (seen.has(n.skin)) continue;
      seen.add(n.skin);
      for (const j of skin.joints) if (valid(j, nodes)) joints.add(j);
    }
    return (
      `Mesh nodes with skin references · ${bound}   /   Referenced joints · ${joints.size}   /   Animation entries · ${animations.length}. ` +
      (bound && joints.size
        ? 'Try the pose checks below.'
        : 'No linked skeleton detected. Check the source file and the skin export settings.')
    );
  }
  function rigCheck() {
    panel(
      'Will the rig hold up?',
      'Optionally read a GLB’s rig metadata locally. Then try these poses in your editor. A skeleton alone cannot tell you how the mesh bends.',
      `<div class="glb"><label>Inspect a GLB file<input type="file" accept=".glb,model/gltf-binary" id="glb"></label><p class="note" id="rig-info" aria-live="polite"></p></div>
 <form id="pose-form">${cardTests
   .map(
     ([title, desc], i) =>
       `<div class="testrow"><label for="pose-${i}">${title}<span>${desc}</span></label><select id="pose-${i}"><option>Untested</option><option>Pass</option><option>Fail</option><option>Skip</option></select></div>`
   )
   .join('')}
 <div class="actions"><button class="btn primary">Build my fix plan</button><a class="textlink" href="${checkURL}">Check mesh geometry</a></div></form>`
    );
    restore();
    const note = $('#rig-info');
    note.textContent = glbText || 'No upload. This reads file structure only.';
    $('#glb').onchange = async (e) => {
      const input = e.target,
        f = input.files[0];
      if (!f) return;
      const submit = $('#pose-form button');
      submit.disabled = true;
      note.textContent = 'Reading GLB metadata…';
      let msg;
      try {
        msg = await inspectGLB(f);
      } catch {
        msg = 'Unable to read this file. Use a GLB 2.0 file with a JSON section up to 8 MB or continue manually.';
      }
      if (f !== input.files[0] || !input.isConnected) return;
      glbText = note.textContent = msg;
      submit.disabled = false;
    };
    $('#pose-form').onsubmit = (e) => {
      e.preventDefault();
      remember();
      const rows = cardTests.map(([title, what, fix], i) => {
        const status = formMemory['pose-' + i];
        return [
          status,
          `${title} · ${status}\n${
            status === 'Fail'
              ? fix
              : status === 'Pass'
              ? 'Keep this pose as a reference and compare after reimport.'
              : status === 'Skip'
              ? 'Outside the scope of this shot.'
              : what
          }`,
        ];
      });
      const count = (val) => rows.filter(([v]) => v === val).length;
      result(
        'Your rig review',
        `# Motion review\n${
          glbText || 'Manual review only'
        }\n\nWork on a duplicate. Start with any failed pose and preserve passing motion. If a check is untested, show the test poses before suggesting an edit.\n\n${rows
          .map((r) => r[1])
          .join(
            '\n\n'
          )}\n\nRecord the failing frame, apply one change and compare at the same camera angle. Reopen the export and repeat. Do not close intentional mesh openings or rebuild a working rig.`,
        `Your observations · ${count('Fail')} failed, ${count('Pass')} passed, ${count(
          'Untested'
        )} untested, ${count('Skip')} skipped. Use this checklist in your editor or hand it to an assistant.`,
        '',
        'Edit pose results'
      );
    };
  }
  function modelTest() {
    panel(
      'Compare on the same file',
      'Pick two assistants and one task. Use the same references, starting file and retry limit for both. This creates a prompt and a scorecard you can fill in.',
      `<form id="compare-form"><div class="labfields">
 ${select('modela', 'Assistant A', assistants, 1)}${select('modelb', 'Assistant B', assistants, 0)}
 ${select('challenge', 'Test scene', ['Talking close-up', 'Walk and run', 'Image to 3D', 'Product label'])}
 ${select('attempts', 'Attempts per model', ['1', '2', '3', '4'], 1)}</div>
 <p class="note" id="compare-note" aria-live="polite">Opus and Astra started with different files in our <a href="/blog/claude-vs-gpt-astra-blender">Kabir study</a>. Fable is available here for your own test.</p>
 <div class="actions"><button class="btn primary">Create my test</button></div></form>`
    );
    restore();
    $('#compare-form').onsubmit = (e) => {
      e.preventDefault();
      remember();
      const { modela, modelb, challenge, attempts } = formMemory;
      if (modela === modelb) {
        $('#compare-note').textContent = 'Choose two different assistants.';
        $('#modelb').focus();
        return;
      }
      const [task, checks] = [
        [
          'Animate one blink and a short open vowel over 48 frames. Keep the approved neutral expression.',
          ['Lids fully close', 'Lips return to neutral', 'No cheek clipping'],
        ],
        [
          'Use the supplied rig for one walk and one run loop. Apply both to the supplied outfit variants.',
          ['Planted heel stays fixed', 'Loops meet smoothly', 'Clothes clear elbows'],
        ],
        [
          'Block out the reference in a new file, list hidden details and show front, side and three-quarter views.',
          ['Silhouette matches', 'Proportions hold', 'Unseen areas flagged'],
        ],
        [
          'Orbit the product using the original label. Return a front frame, a quarter turn and a final readable pack shot.',
          ['Original spelling', 'Silhouette holds', 'Label readable at end'],
        ],
      ][$('#challenge').selectedIndex];
      const csv = [
        'Assistant,Task,Version,Input file ID,Attempt,Minutes,Cost (same currency),' +
          checks.join(',') +
          ',Repair minutes,Usable (yes or no),Evidence',
      ];
      for (const name of [modela, modelb])
        for (let i = 1; i <= +attempts; i++)
          csv.push([name, challenge, '', '', i, ...Array(8).fill('')].join(','));
      result(
        'Your comparison test',
        `# ${challenge} · ${modela} / ${modelb}\n\nGive both assistants the same prompt below in fresh sessions with matching tool access, a copy of the same input and the same time limit. Allow ${attempts} attempt(s) each.\n\n“${task} Use a clean working copy. Keep the reference and framing fixed. Show evidence for each check. Mark steps you cannot perform as untested.”\n\n${checks
          .map((c) => '[ ] ' + c)
          .join(
            '\n'
          )}\n\nLog the version, attempts, cost and manual cleanup for each output. Compare total cost per accepted result, including failed attempts. If none passes, record “no usable result”.`,
        'Download the blank CSV to log your own attempts. No models run on this page.',
        '<button class="btn secondary" id="scorecard">Save scorecard</button>',
        'Change test'
      );
      $('#scorecard').onclick = () => {
        signal('scorecard_save');
        downloadFile('teeli-scorecard.csv', csv.join('\r\n'), 'text/csv;charset=utf-8');
      };
    };
  }
  const guides = {
    'product-test': [
      'Product shot checklist',
      'Before generating another take, isolate the label, geometry and camera angle.',
      `# Product accuracy review

1. Keep the approved artwork and packaging mesh fixed. Make one straight-on reference frame with readable type.
2. Compare the same frame with the proposed camera angle at final delivery size. If a letter disappears, rotate back toward the front before editing the label.
3. If text changes shape while the surface stays visible, compare the source texture, UV mapping and any generated frames.
4. Inspect the opening, fastest turn and end hold for reflections, silhouette changes and small print.
5. Record the last usable angle. Save that camera as the starting point for the next size or colour.`,
      'ai-product-video-vs-blender',
    ],
    'setup-test': [
      'Can your assistant see the scene?',
      'Try a read-only connection test on an empty practice file before starting a paid run.',
      `# Connection check

Open a scratch scene in the intended editor. Rename one visible object to a unique name and keep it private for this test.

Ask your assistant:
“Use the connected scene reader. List the current scene and visible object names. Report the active object and frame. Do not modify anything, run scripts or infer default names. If unavailable, report the exact connection failure.”

Compare the names to your editor. Change the frame manually and repeat. If they match twice, scene reading works. This does not establish write access.

If the response is stale or missing, check the open project, enabled add-on, tool permissions, host and port in that order. Retry one change at a time. Keep credentials and private project paths out of shared logs.`,
      'blender-mcp-gemini-other-clients',
    ],
    'mesh-test': [
      'Protect intentional openings',
      'A handle, a socket and a missing face need different treatment. Start with a read-only inspection.',
      `# Mesh inspection task

Inspect the selected object without modifying the scene. List material slots and open boundary loops. Give each loop an identifier, position and a close-up reference. Separate visible design features from possible holes. Mark ambiguous edges for review.

Suggest the smallest fix for confirmed defects. Keep sockets and deliberate gaps intact. If the task is a material change only, leave geometry untouched. Work in a duplicate and compare topology, scale and materials before and after export.`,
      'gpt-ada-blender',
    ],
    'camera-test': [
      'Frame the shot before the move',
      'Practice a camera move in a duplicate scene and save these checks for your next episode.',
      `# Camera practice

1. Lock the subject, lens and output aspect ratio. Save a reference frame.
2. Check whether you are moving the viewport or the shot camera. In Blender, enter camera view with Numpad 0 and check Lock Camera to View if you want navigation to move that camera.
3. Frame the start and end. Add a move only when it reveals a new detail or follows an action.
4. Check the midpoint for a clipped face, horizon jumps, text cropping and blocked sight lines.
5. Disable the camera view lock after framing. Save a playblast before committing to a longer shot.`,
      'blender-free-camera-navigation',
    ],
  };
  function openLab(route) {
    if (!Object.hasOwn(labs, route)) return;
    current = route;
    signal('tool_open');
    if (route === 'image-to-3d') imageBrief();
    else if (route === 'rig-check') rigCheck();
    else if (route === 'model-test') modelTest();
    else {
      const [title, lead, text, article] = guides[route];
      result(title, text, lead, `<a class="textlink" href="/blog/${article}">Read the guide</a>`, '');
    }
  }
  listen(root, 'click', (e) => {
    const el = e.target.closest('a,button');
    if (!el) return;
    const d = el.dataset;
    if (d.lab) openLab(d.lab);
    if ('studycase' in d) switchCase(+d.studycase);
    if ('skilled' in d) signal('skill_click');
    if ('copy' in d && el.closest('.lab')) signal('sample_copy_click');
    if (d.product) signal('kit_view', d.product);
    if (d.enquire) signal('quote_open', d.enquire);
    if (el.id === 'send-email') signal('draft_open', d.kit || '');
  });
  listen(modal, 'close', () => {
    if (modal.open) return;
    current = '';
    releasePreview();
    glbText = '';
    for (const k of Object.keys(formMemory)) delete formMemory[k];
    body.replaceChildren();
    if (Object.hasOwn(labs, location.hash.slice(1)))
      history.replaceState(history.state, '', location.pathname + location.search);
  });
  function fromHash() {
    const target = location.hash.slice(1);
    if (target === 'free-check') $('#free-check').open = true;
    if (Object.hasOwn(labs, target)) openLab(target);
    else if (modal.open) modal.close();
  }
  // A native hash jump clears the router's history entry. Preserve it so Back
  // can restore the landing page after following a guide from any section.
  listen(root, 'click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target || !root.contains(target)) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    fromHash();
    target.scrollIntoView({ block: 'start' });
    if (!target.hasAttribute('tabindex')) {
      target.tabIndex = -1;
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
    target.focus({ preventScroll: true });
  });
  listen(window, 'hashchange', fromHash);
  fromHash();

  return () => {
    lifetime.abort();
    mobileMenu.destroy();
    clearTimeout(timeout);
    visibility.disconnect();
    playing = false;
    cancelAnimationFrame(tick);
    releasePreview();
    if (modal.open) modal.close();
    if (nav.parentElement !== $('.topbar')) $('.navact').before(nav);
  };
}
