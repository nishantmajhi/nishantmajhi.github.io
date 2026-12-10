window.CONIC_CHAPTERS = window.CONIC_CHAPTERS || [];

window.CONIC_CHAPTERS.push({
  id: "ellipse",
  label: "Chapter 3",
  title: "Ellipse & Circle",
  pages: [
    {
      id: "ellipse-def",
      tocLabel: "Definition",
      isChapterStart: true,
      html: `
        <h2>The Ellipse &amp; Circle</h2>
        <div class="definition">
          <span class="box-label">Definition</span>
          <p>
            An <strong>ellipse</strong> is the locus of points $P$ whose sum of
            distances to two fixed points $F_1$ and $F_2$ (the <em>foci</em>) is
            constant:
          </p>
          $$PF_1 + PF_2 = 2a \\qquad (2a > F_1F_2)$$
        </div>
        <p>
          The line through $F_1$ and $F_2$ meets the ellipse along its
          <strong>major axis</strong> of length $2a$. The perpendicular chord
          through the center is the <strong>minor axis</strong> of length $2b$.
        </p>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="ellDefCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 11.</strong> Every point $P$ on the ellipse
              satisfies $PF_1 + PF_2 = 2a$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "ellipse-standard",
      tocLabel: "3.1 Standard Equation",
      html: `
        <h3>3.1 Standard Equation</h3>
        <p>
          Place foci at $(\\pm c, 0)$ with $a > c > 0$, and let $b^2 = a^2 - c^2$.
        </p>
        <div class="derivation">
          <span class="box-label">Derivation</span>
          $$\\begin{aligned}
          \\sqrt{(x+c)^2+y^2} + \\sqrt{(x-c)^2+y^2} &= 2a \\\\[7pt]
          \\sqrt{(x+c)^2+y^2} &= 2a - \\sqrt{(x-c)^2+y^2} \\\\[7pt]
          4cx - 4a^2 &= -4a\\sqrt{(x-c)^2+y^2} \\\\[7pt]
          a^2(x-c)^2 + a^2 y^2 &= (a^2 - cx)^2 \\\\[7pt]
          (a^2 - c^2)x^2 + a^2 y^2 &= a^2(a^2 - c^2) \\\\[11pt]
          \\frac{x^2}{a^2} + \\frac{y^2}{b^2} &= 1
          \\end{aligned}$$
        </div>
        <div class="result">
          <span class="box-label">Horizontal Major Axis</span>
          $$\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1 \\qquad (a > b > 0)$$
          <p class="result-meta">
            <span class="here-label">Here,</span>Center: $(0, 0)$<br />Vertices: $(\\pm a, 0)$<br />Foci: $(\\pm c, 0)$ with $c^2 = a^2 - b^2$
          </p>
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="ellStdCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 12.</strong> Semi-axes $a, b$ and focal distance
              $c = \\sqrt{a^2 - b^2}$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "circle-natural",
      tocLabel: "3.2 The Circle",
      html: `
        <h3>3.2 The Circle</h3>
        <p>
          When the two foci coincide at the origin ($c = 0$), the relation
          $b^2 = a^2 - c^2$ gives $a = b = r$:
        </p>
        <div class="eq-block">
          $$\\frac{x^2}{r^2} + \\frac{y^2}{r^2} = 1$$
          $$x^2 + y^2 = r^2$$
        </div>
        <div class="result">
          <span class="box-label">Circle $(a = b = r)$</span>
          $$x^2 + y^2 = r^2$$
          <p class="result-meta">
            Translated to center $(h, k)$:<br />$(x - h)^2 + (y - k)^2 = r^2$.
          </p>
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="circleCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 13.</strong> As $c \\to 0$ (dashed), the foci merge
              and the ellipse becomes a circle.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "ellipse-translate",
      tocLabel: "3.3 Translation & 90° Rotation",
      html: `
        <h3>3.3 Translation and $90^\\circ$ Rotation</h3>
        <p>
          Translating the center to $(h, k)$ shifts the horizontal ellipse.
          Applying $X = y, Y = -x$ ($90^\\circ$ rotation) swaps $a$ and $b$:
        </p>
        <div class="result">
          <span class="box-label">Horizontal Major Axis $(a > b)$</span>
          $$\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1$$
        </div>
        <div class="result">
          <span class="box-label">Vertical Major Axis $(a > b)$</span>
          $$\\frac{(x-h)^2}{b^2} + \\frac{(y-k)^2}{a^2} = 1$$
        </div>
        <div class="note">
          Setting $a = b = r$,<br />leaves $(x-h)^2 + (y-k)^2 = r^2$<br />unchanged under any rotation.
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="ellVertCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 14.</strong> Original ellipse (dashed) rotated
              $90^\\circ$ and shifted to $(h, k)$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "ellipse-45",
      tocLabel: "3.4 Rotation by 45°",
      html: `
        <h3>3.4 Rotation by $45^\\circ$</h3>
        <p>
          Substitute $X = \\dfrac{x+y}{\\sqrt{2}}$ and
          $Y = \\dfrac{y-x}{\\sqrt{2}}$ into
          $\\dfrac{X^2}{a^2} + \\dfrac{Y^2}{b^2} = 1$:
        </p>
        <div class="derivation">
          <span class="box-label">Derivation</span>
          $$\\frac{1}{a^2}\\left(\\frac{x+y}{\\sqrt{2}}\\right)^2
          + \\frac{1}{b^2}\\left(\\frac{y-x}{\\sqrt{2}}\\right)^2 = 1$$
        </div>
        <div class="result">
          <span class="box-label">Major Axis Along $y = x$</span>
          $$\\frac{(x + y)^2}{2a^2} + \\frac{(y - x)^2}{2b^2} = 1$$
        </div>
        <p>Check for the circle $(a = b = r)$:</p>
        <div class="eq-block">
          $$\\frac{(x+y)^2 + (y-x)^2}{2r^2} = 1$$
          $$\\frac{2x^2 + 2y^2}{2r^2} = 1$$
          $$x^2 + y^2 = r^2$$
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="ell45Canvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 15.</strong> Ellipse rotated $45^\\circ$ with major
              axis along $y = x$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "ellipse-general",
      tocLabel: "3.5 General Axis Ax + By = C",
      html: `
        <h3>3.5 General Axis $Ax + By = C$</h3>
        <p>
          Using coordinates along and perpendicular to $Ax + By = C$:
        </p>
        <div class="eq-block">
          $$P = \\frac{-Bx + Ay}{\\sqrt{A^2 + B^2}}$$
          $$Q = \\frac{Ax + By - C}{\\sqrt{A^2 + B^2}}$$
        </div>
        <div class="result">
          <span class="box-label">General Axis</span>
          $$\\frac{P^2}{a^2} + \\frac{Q^2}{b^2} = 1$$
          <p class="result-meta">
            For $a = b = r$,<br />$P^2 + Q^2 = r^2$ simplifies to<br />$(x-h)^2 + (y-k)^2 = r^2$.
          </p>
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="ellGenCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 16.</strong> Ellipse with major axis and foci along
              $x + 2y = 1.5$.
            </div>
          </div>
        </div>
      `,
    },
  ],
});
