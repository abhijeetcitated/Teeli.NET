import Link from 'next/link';
import ResponsiveImage from '@/components/blog-ui/ResponsiveImage';
import styles from './guide.module.css';

export default function Guide() {
  return (
    <article id="guide" className={styles.guide} aria-labelledby="print-guide-title">
      <div className={styles.intro}>
        <div>
          <p className={styles.kicker}>Slicer guide</p>
          <h2 id="print-guide-title">Which numbers go into the calculator?</h2>
          <p>
            Slice one full plate with your actual printer, filament, infill and support settings.
            Enter the total grams and time for that plate.
          </p>
          <dl className={styles.slicers}>
            <dt>Bambu Studio</dt>
            <dd>
              Choose <strong>Slice plate</strong>. In <strong>Preview</strong>, read the filament
              total in grams and the total time, including preparation. Count supports, brim and
              purge only once.
            </dd>
            <dt>PrusaSlicer 2.9.8</dt>
            <dd>
              Choose <strong>Slice now</strong>. In <strong>Sliced Info</strong>, copy <strong>Used
              Filament (g)</strong> and <strong>Estimated printing time</strong> for the mode
              you plan to run.
            </dd>
          </dl>
          <p>
            Multiply only identical plates. If the last plate is half full, slice and cost it
            separately. Combine production costs before applying the order fee once.
          </p>
        </div>
        <figure className={styles.example}>
          <ResponsiveImage
            src="/blog/vortex-92-social.webp"
            alt="Illustration of the orange Vortex wheel assembled with screws and a bearing."
            width={1200}
            height={630}
            className={styles.wheel}
          />
          <figcaption>
            <h3>One Vortex 92 wheel body</h3>
            <p>
              Our <Link href="/blog/fix-non-manifold-edges-blender">wheel repair test</Link> gave
              the same 28.75 g before and after patching the gap. The patched slice took an
              estimated <strong>1 h 9 min 42 s</strong> in total, 7 min 16 s longer than model
              time alone.
            </p>
            <p>
              At a sample rate of $20/kg, the plastic costs <strong>$0.575</strong> ($0.58 rounded).
              Hardware and printer time cost extra.
            </p>
            <p className={styles.source}>
              Bambu Studio 2.9.2.65 · X1 Carbon · 0.4 mm nozzle · 0.20 mm layers · PLA Basic ·
              15% grid · supports off. These are slicer estimates. We did not print or weigh this part.
            </p>
          </figcaption>
        </figure>
      </div>

      <div className={styles.questions}>
        <div>
          <h2>From print cost to customer price</h2>
          <p>
            These examples use US dollars. Enter all your costs in one currency.
            You can quote the total in a different currency.
          </p>
          <p>
            Follow the <Link href="/blog/how-much-does-it-cost-to-3d-print-something">cost of one printed wheel</Link>
            {' '}or see <Link href="/blog/how-to-price-3d-prints">how to price eight parts and a repeat order</Link>.
          </p>
        </div>
        <div>
          <details>
            <summary>How do I price printer time and hands-on work?</summary>
            <p>
              Subtract the expected resale value from the printer price, divide by its expected
              productive hours, then add maintenance per hour. Price electricity separately using
              average watts during a run. Count only the minutes you spend setting up, removing
              parts and cleaning up. Add finishing per accepted piece once.
            </p>
          </details>
          <details>
            <summary>What does a failed plate add to my cost?</summary>
            <p>
              If each attempt independently fails with probability <em>p</em> and you retry until
              success, budget <strong>p ÷ (1 − p) × average loss per failure</strong> for every
              good plate. A 20% failure rate and $8 lost per failed plate add $2 per good plate.
            </p>
            <p>
              Include wasted plastic, power, machine time and cleanup in the loss. Use this model
              for whole-plate failures only. For a completed job, count the actual losses once
              and leave out the allowance.
            </p>
          </details>
          <details>
            <summary>Why does a 25% margin need more than a 25% markup?</summary>
            <p>
              Markup uses cost as its base. Margin uses the selling price. With $52.50 in costs
              and no selling fees, a 25% markup gives $65.625 before rounding. To keep 25% of the sale, charge
              $70 before tax.
            </p>
            <p>
              For a fixed order fee and a percentage of the pre-tax price, use <strong>(cost +
              fixed fee) ÷ (1 − fee rate − margin)</strong>. With a $0.30 fee, 5% commission and
              25% margin, round $52.80 ÷ 0.70 up to $75.43.
            </p>
          </details>
          <details>
            <summary>When can a repeat order cost less?</summary>
            <p>
              Charge the first order its share of billed AI attempts and mesh repair, including
              billed drafts you discarded. If the same file can be reused and you already recovered
              $4.50 for design and $5 for repair, the next batch costs $9.50 less to make. Include
              any new edits. Count manual repair time in just one place.
            </p>
          </details>
          <details>
            <summary>What happens when the dollar exchange rate changes?</summary>
            <p>
              Changing <strong>Cost currency</strong> opens a separate draft for your local costs.
              To convert a finished estimate, choose <strong>Prepare customer quote</strong> and
              change <strong>Quote currency</strong>. The calculator applies the dated Frankfurter
              reference rate to the pre-tax total and rounds up in the selected currency.
            </p>
            <p>
              Reference rates can lag the market over weekends and holidays. Refresh before sending.
              If rates are unavailable, more than four days old or dated differently for the two
              currencies, enter your payment provider’s rate. Exchange fees are excluded. A copied estimate or
              PDF keeps the rate shown when you made it. If a supplier changes the price of a spool,
              update that price in your cost currency.
            </p>
          </details>
        </div>
      </div>
      <aside className={styles.repair} aria-labelledby="print-repair-title">
        <div>
          <h3 id="print-repair-title">Seeing a slicer warning?</h3>
          <p>
            Check for <Link href="/glossary/non-manifold-edges">non-manifold edges</Link> before
            quoting. The optional file check runs free on TEELI servers. Repairs use credits.
            After a repair, inspect the openings, slice again and update the grams and time.
          </p>
        </div>
        <Link href="/tools/repair-stl-online" data-print-check="guide" className={styles.check}>
          Check an STL file <span aria-hidden="true">→</span>
        </Link>
      </aside>
    </article>
  );
}
