export const directions = ['Unspecified', 'Screen left', 'Screen right', 'To camera', 'Away', 'Eyes closed'];
export type Shot = {
  id: number;
  label: string;
  beat: string;
  start: string;
  frames: string;
  actor: string;
  from: string;
  to: string;
  aim: string;
  look: string;
  cue: string;
};

export function empty(id: number, start: number, count: number): Shot {
  return {
    id, label: 'S' + String(id).padStart(2, '0'), start: String(start), frames: String(count),
    beat: '', actor: '', from: '', to: '', aim: '', look: directions[0], cue: '',
  };
}

export const opening: Shot[] = [
  {
    ...empty(1, 1, 131), beat: 'Through the bedroom window', actor: 'Student',
    from: 'Outside the window · 35 mm', to: 'Inside, by the clock · 56 mm',
    aim: 'The clock and the sleeper', look: 'Eyes closed', cue: 'Establish the time before the buzz.',
  },
  {
    ...empty(2, 132, 45), beat: 'Follow the mosquito', actor: 'Mosquito',
    from: 'Behind the insect · 24 mm', to: '1.69 m right, 0.29 m lower · 24 mm',
    aim: 'The mosquito in flight', cue: 'Bring the buzz closer.',
  },
  {
    ...empty(3, 177, 34), label: 'S03a', beat: 'Cover one ear', actor: 'Student',
    from: 'Tight on the face · 78 mm', to: 'Push forward 8 cm · 78 mm',
    aim: 'Hand against ear', cue: 'Let the hand reach the ear before cutting.',
  },
];

export const fair: Shot[] = [
  {
    ...empty(26, 2118, 87), beat: 'Find the stall', actor: 'Crowd',
    from: 'High over the fair · 28 mm', to: 'Crane down 2.20 m · 28 mm',
    aim: 'Red striped stall', cue: 'Introduce the college fair.',
  },
  {
    ...empty(27, 2205, 61), beat: 'Follow their gaze', actor: 'Two students',
    from: 'Waist up · 42 mm', to: 'Push forward 53 cm · 42 mm',
    aim: 'Student in yellow', look: 'Screen right', cue: 'Ask whose stall has the biggest crowd.',
  },
  {
    ...empty(28, 2266, 60), beat: 'Aarushi turns', actor: 'Aarushi',
    from: 'Behind the stall · 75 mm', to: 'Push forward 44 cm · 75 mm',
    aim: 'Her face as she turns', cue: 'Say her name on the cut.',
  },
];

export function whole(value: string) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 1 && n <= 1_048_574 ? n : 0;
}

export function details(shots: Shot[]) {
  let last = 0;
  const names = new Set<string>();
  return shots.map((shot, i) => {
    const start = whole(shot.start);
    const count = whole(shot.frames);
    const end = start + count - 1;
    const previous = shots[i - 1];
    const issues: string[] = [];
    const label = shot.label.trim().toLowerCase();
    if (!label) issues.push('Add a shot name.');
    else if (names.has(label)) issues.push('Choose a unique shot name.');
    names.add(label);
    const valid = !!start && !!count && end <= 1_048_574;
    if (!valid) issues.push('Use whole frames from 1 to 1,048,574, including the last frame.');
    else if (last && start > last + 1) issues.push('Gap of ' + (start - last - 1) + ' frames. Start at ' + (last + 1) + '.');
    else if (last && start <= last) issues.push('Overlap or out of order. Start at ' + (last + 1) + '.');
    if (valid) last = Math.max(end, last);
    const axis = !!previous && !!shot.actor.trim() && previous.actor.trim().toLowerCase() === shot.actor.trim().toLowerCase()
      && ((previous.look === 'Screen right' && shot.look === 'Screen left')
        || (previous.look === 'Screen left' && shot.look === 'Screen right'));
    return { ...shot, end, count, valid, axis, issues };
  });
}

export function formatCsv(shots: ReturnType<typeof details>, fps: number) {
  const rows = [
    ['Shot', 'Beat', 'FPS', 'Start frame', 'End frame', 'Frames', 'Seconds', 'Actor', 'Camera start', 'Camera end', 'Aim', 'Look', 'Voice or sound cue', 'Continuity'],
    ...shots.map(shot => [
      shot.label, shot.beat, fps, whole(shot.start), shot.end, shot.count, (shot.count / fps).toFixed(4),
      shot.actor, shot.from, shot.to, shot.aim, shot.look, shot.cue, shot.axis ? 'Review direction change' : '',
    ]),
  ];
  return '\ufeff' + rows.map(row => row.map(value => {
    const text = String(value).replace(/[\r\n\t]/g, ' ').replace(/"/g, '""');
    // Keep user-entered labels inert when opened by a spreadsheet.
    return '"' + (/^[\s\u0000-\u001F]*[=+@-]/u.test(text) ? "'" : '') + text + '"';
  }).join(',')).join('\r\n');
}
