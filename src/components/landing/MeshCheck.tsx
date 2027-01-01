import CheckCard from '@/components/homepage/CheckCard';

const REPORTED_CHECKS = [
  { name: 'Watertight', meaning: 'open holes or non-manifold edges' },
  { name: 'Normals', meaning: 'faces pointing inward' },
  { name: 'Duplicate vertices', meaning: 'points a weld would merge' },
  { name: 'Degenerate triangles', meaning: 'zero-area faces' },
  {
    name: 'Self-intersections',
    meaning: 'faces crossing each other (skipped above 200k triangles and shown as "not checked")',
  },
  { name: 'Scale / units', meaning: 'model-size sanity' },
];

const LINKS = [
  { href: '/tools/fix-non-manifold-stl', label: 'Fix non-manifold STL' },
  { href: '/tools/repair-stl-online', label: 'Repair STL online' },
  { href: '/tools/3d-printing-cost-calculator', label: '3D printing cost calculator' },
  { href: '/glossary/non-manifold-edges', label: 'Non-manifold edges' },
  { href: '/glossary/watertight-mesh', label: 'Watertight mesh' },
  { href: '/blog/bambu-studio-non-manifold-edges-troubleshooting-2026', label: 'Bambu Studio non-manifold edges' },
];

export default function MeshCheck() {
  return (
    <details id="free-check">
      <summary>
        Check my file free{' '}
        <svg className="ico" aria-hidden="true">
          <use href="#i-chevron" />
        </svg>
      </summary>
      <div className="mesh-content">
        <div>
          <CheckCard />
          <a href="https://app.teeli.net/check?source=home" className="textlink">
            Open the full checker
          </a>
        </div>
        <div>
          <h3>What the free check reports</h3>
          <ul>
            {REPORTED_CHECKS.map(({ name, meaning }) => (
              <li key={name}>
                <strong>{name}</strong> · {meaning}
              </li>
            ))}
          </ul>
          <p>Repairing a copy uses credits. Review the report before choosing a repair.</p>
        </div>
      </div>
      <div className="mesh-links">
        {LINKS.map(({ href, label }) => (
          <a className="textlink" key={href} href={href}>
            {label}
          </a>
        ))}
      </div>
    </details>
  );
}
