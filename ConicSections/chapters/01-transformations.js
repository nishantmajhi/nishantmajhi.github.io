window.CONIC_CHAPTERS = window.CONIC_CHAPTERS || [];

window.CONIC_CHAPTERS.push({
  id: "transformations",
  label: "Chapter 1",
  title: "Coordinate Transformations",
  pages: [
    {
      id: "core-idea",
      tocLabel: "The Core Idea",
      isChapterStart: true,
      html: `
        <h2>Coordinate Transformations</h2>
        <p>
          Every shifted or tilted conic comes from a standard equation under two
          plane operations:
        </p>
        <table class="book-table">
          <thead>
            <tr>
              <th>Operation</th>
              <th>Geometric Effect</th>
              <th>Substitution</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Translation</strong> by $(h, k)$</td>
              <td>Moves the origin to $(h, k)$</td>
              <td>$x \\to x - h,$<br />$y \\to y - k$</td>
            </tr>
            <tr>
              <td><strong>Rotation</strong> by $\\theta$</td>
              <td>Turns both axes counterclockwise by $\\theta$</td>
              <td>Apply the rotation formulas below</td>
            </tr>
          </tbody>
        </table>
        <p>
          Every non-standard equation in this book is obtained by applying these
          two substitutions to a standard form.
        </p>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="transformCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 1.</strong> Translation shifts a curve's center to
              $(h, k)$ and rotation tilts its axes counterclockwise by $\\theta$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "rotation-45",
      tocLabel: "1.1 Rotation by 45°",
      html: `
        <h3>1.1 Rotation by $45^\\circ$</h3>
        <p>
          Measure a fixed point $P$ in $(x, y)$ and in axes $(X, Y)$ rotated
          $45^\\circ$ counterclockwise. The rotated unit vectors are:
        </p>
        <div class="eq-block">
          $$\\hat{X} = \\left(\\frac{1}{\\sqrt{2}},\\; \\frac{1}{\\sqrt{2}}\\right),
          \\quad
          \\hat{Y} = \\left(-\\frac{1}{\\sqrt{2}},\\; \\frac{1}{\\sqrt{2}}\\right)$$
        </div>
        <p>Projecting $\\overrightarrow{OP} = (x, y)$ onto each axis:</p>
        <div class="derivation">
          <span class="box-label">Projection</span>
          $$\\begin{aligned}
          X &= \\overrightarrow{OP} \\cdot \\hat{X} = \\frac{x + y}{\\sqrt{2}} \\\\[12pt]
          Y &= \\overrightarrow{OP} \\cdot \\hat{Y} = \\frac{y - x}{\\sqrt{2}}
          \\end{aligned}$$
        </div>
        <p>
          Solving $x + y = X\\sqrt{2}$ and $y - x = Y\\sqrt{2}$ simultaneously
          gives the inverse:
        </p>
        <div class="result">
          <span class="box-label">Inverse $45^\\circ$ Rotation</span>
          $$x = \\frac{X - Y}{\\sqrt{2}}, \\qquad y = \\frac{X + Y}{\\sqrt{2}}$$
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="rotCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 2.</strong> Point $P$ projected onto $(x, y)$ and
              onto the $45^\\circ$ rotated axes $(X, Y)$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "rotation-general",
      tocLabel: "1.2 General Angle θ",
      html: `
        <h3>1.2 General Angle $\\theta$</h3>
        <p>
          For any angle $\\theta$, the rotated unit vectors are
          $(\\cos\\theta, \\sin\\theta)$ and $(-\\sin\\theta, \\cos\\theta)$.
          Taking dot products with $(x, y)$ gives:
        </p>
        <div class="eq-block">
          $$X = x\\cos\\theta + y\\sin\\theta$$
          $$Y = -x\\sin\\theta + y\\cos\\theta$$
        </div>
        <p>Solving this linear system for $x$ and $y$ yields the inverse:</p>
        <div class="result">
          <span class="box-label">General Rotation</span>
          $$x = X\\cos\\theta - Y\\sin\\theta$$
          $$y = X\\sin\\theta + Y\\cos\\theta$$
          <p class="result-meta">
            At $\\theta = 45^\\circ$,<br />$\\cos\\theta = \\sin\\theta = 1/\\sqrt{2}$,<br />which recovers Section 1.1
          </p>
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="rotGenCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 3.</strong> Projections of $P$ onto axes rotated by
              an arbitrary angle $\\theta$.
            </div>
          </div>
        </div>
      `,
    },
  ],
});
