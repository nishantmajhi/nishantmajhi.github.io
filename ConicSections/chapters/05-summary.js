window.CONIC_CHAPTERS = window.CONIC_CHAPTERS || [];

window.CONIC_CHAPTERS.push({
  id: "summary",
  label: "Chapter 5",
  title: "Unified Summary",
  pages: [
    {
      id: "grand-summary",
      tocLabel: "Unified Equations",
      isChapterStart: true,
      html: `
        <h2>Unified Summary</h2>
        <p>Relative to any axis line $Ax + By = C$:</p>
        <div class="eq-block">
          $$P = \\frac{-Bx + Ay}{\\sqrt{A^2 + B^2}}, \\qquad Q = \\frac{Ax + By - C}{\\sqrt{A^2 + B^2}}$$
        </div>
        <table class="book-table">
          <thead>
            <tr>
              <th>Conic</th>
              <th>Equation in $(P, Q)$</th>
              <th>Shape</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Parabola</strong></td>
              <td>$Q^2 = 4pP$</td>
              <td>One open branch</td>
            </tr>
            <tr>
              <td><strong>Ellipse</strong></td>
              <td>$\\dfrac{P^2}{a^2} + \\dfrac{Q^2}{b^2} = 1$</td>
              <td>Closed, two unequal axes</td>
            </tr>
            <tr>
              <td><strong>Circle</strong></td>
              <td>$P^2 + Q^2 = r^2$</td>
              <td>Closed, rotation-invariant</td>
            </tr>
            <tr>
              <td><strong>Hyperbola</strong></td>
              <td>$\\dfrac{P^2}{a^2} - \\dfrac{Q^2}{b^2} = 1$</td>
              <td>Two unbounded branches</td>
            </tr>
          </tbody>
        </table>
        <h4>Derivation Sequence</h4>
        <div class="pipeline">
          <span class="pipeline-step" style="grid-area: 1 / 1">Definition</span>
          <span class="pipeline-step" style="grid-area: 1 / 5">General $(P, Q)$</span>
          <span class="pipeline-arrow" style="grid-area: 2 / 1" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v11M4.5 9.5L8 13l3.5-3.5"/></svg>
          </span>
          <span class="pipeline-arrow" style="grid-area: 2 / 5" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14V3M4.5 6.5L8 3l3.5 3.5"/></svg>
          </span>
          <span class="pipeline-step" style="grid-area: 3 / 1">Standard</span>
          <span class="pipeline-arrow" style="grid-area: 3 / 2" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h11M9.5 4.5L13 8l-3.5 3.5"/></svg>
          </span>
          <span class="pipeline-step" style="grid-area: 3 / 3">Shift $(h, k)$</span>
          <span class="pipeline-arrow" style="grid-area: 3 / 4" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h11M9.5 4.5L13 8l-3.5 3.5"/></svg>
          </span>
          <span class="pipeline-step" style="grid-area: 3 / 5">Rotate $(\\theta)$</span>
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="allConicsCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 22.</strong> All four conics on shared axes
            </div>
          </div>
        </div>
      `,
    },
  ],
});
