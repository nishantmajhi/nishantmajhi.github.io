window.CONIC_CHAPTERS = window.CONIC_CHAPTERS || [];

window.CONIC_CHAPTERS.push({
  id: "hyperbola",
  label: "Chapter 4",
  title: "The Hyperbola",
  pages: [
    {
      id: "hyperbola-def",
      tocLabel: "Definition",
      isChapterStart: true,
      html: `
        <h2>The Hyperbola</h2>
        <div class="definition">
          <span class="box-label">Definition</span>
          <p>
            A <strong>hyperbola</strong> is the locus of points $P$ whose
            distances to two fixed foci $F_1$ and $F_2$ have a constant
            difference:
          </p>
          $$|PF_1 - PF_2| = 2a \\qquad (0 < 2a < F_1F_2)$$
        </div>
        <p>
          The absolute value produces two separate branches: $PF_1 - PF_2 = 2a$
          and $PF_2 - PF_1 = 2a$.
        </p>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="hypDefCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 17.</strong> Two branches satisfying
              $|PF_1 - PF_2| = 2a$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "hyperbola-standard",
      tocLabel: "4.1 Standard Equation",
      html: `
        <h3>4.1 Standard Equation</h3>
        <p>
          Place foci at $(\\pm c, 0)$ with $c > a > 0$, and let $b^2 = c^2 - a^2$.
        </p>
        <div class="derivation">
          <span class="box-label">Derivation</span>
          $$\\begin{aligned}
          \\left|\\sqrt{(x+c)^2+y^2} - \\sqrt{(x-c)^2+y^2}\\right| &= 2a \\\\[8pt]
          (c^2 - a^2)x^2 - a^2 y^2 &= a^2(c^2 - a^2) \\\\[11pt]
          \\frac{x^2}{a^2} - \\frac{y^2}{b^2} &= 1
          \\end{aligned}$$
        </div>
        <div class="result">
          <span class="box-label">Center at Origin</span>
          $$\\frac{x^2}{a^2} - \\frac{y^2}{b^2} = 1$$
          <p class="result-meta">
            <span class="here-label">Here,</span>Vertices: $(\\pm a, 0)$<br />Foci: $(\\pm c, 0)$ with $c^2 = a^2 + b^2$<br />Asymptotes: $y = \\pm \\frac{b}{a}x$
          </p>
        </div>
        <div class="result">
          <span class="box-label">Translated to $(h, k)$</span>
          $$\\frac{(x-h)^2}{a^2} - \\frac{(y-k)^2}{b^2} = 1$$
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="hypStdCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 18.</strong> Standard hyperbola with asymptotes
              $y = \\pm(b/a)x$ and foci $(\\pm c, 0)$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "hyperbola-rotate",
      tocLabel: "4.2 Rotation by 90°",
      html: `
        <h3>4.2 Rotation by $90^\\circ$</h3>
        <p>
          Applying $X = y, Y = -x$ to $\\dfrac{X^2}{a^2} - \\dfrac{Y^2}{b^2} = 1$
          places the transverse axis along $y$. Translating the center to
          $(h, k)$:
        </p>
        <div class="result">
          <span class="box-label">Vertical Transverse Axis</span>
          $$\\frac{(y - k)^2}{a^2} - \\frac{(x - h)^2}{b^2} = 1$$
          <p class="result-meta">
            The positive term sets the opening direction: here the branches open
            upward and downward.
          </p>
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="hypBothCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 19.</strong> Horizontal (left) and vertical (right)
              transverse axes.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "hyperbola-rect",
      tocLabel: "4.3 Rotation by 45° & xy = k",
      html: `
        <h3>4.3 Rectangular Hyperbola $xy = k$</h3>
        <p>
          With $X = \\frac{x+y}{\\sqrt{2}}$ and $Y = \\frac{y-x}{\\sqrt{2}}$,
          the $45^\\circ$ hyperbola is:
        </p>
        <div class="eq-block">
          $$\\frac{(x+y)^2}{2a^2} - \\frac{(y-x)^2}{2b^2} = 1$$
        </div>
        <div class="derivation">
          <span class="box-label">Derivation $(a = b)$</span>
          $$\\begin{aligned}
          \\frac{(x+y)^2 - (y-x)^2}{2a^2} &= 1 \\\\[9pt]
          \\frac{4xy}{2a^2} &= 1 \\\\[9pt]
          xy &= \\frac{a^2}{2}
          \\end{aligned}$$
        </div>
        <div class="result">
          <span class="box-label">Rectangular Hyperbola</span>
          $$xy = k \\qquad \\left(k = \\frac{a^2}{2}\\right)$$
          <p class="result-meta">
            $x^2 - y^2 = 2k$ rotated $45^\\circ$;<br />asymptotes are the axes
            (e.g. Boyle's law $PV = \\text{const}$).
          </p>
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="hypRectCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 20.</strong> $xy = k$ (solid) obtained by rotating
              $x^2 - y^2 = 2k$ (dashed) by $45^\\circ$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "hyperbola-general",
      tocLabel: "4.4 General Axis Ax + By = C",
      html: `
        <h3>4.4 General Axis $Ax + By = C$</h3>
        <p>
          With coordinates along and perpendicular to $Ax + By = C$:
        </p>
        <div class="eq-block">
          $$P = \\frac{-Bx + Ay}{\\sqrt{A^2 + B^2}}$$
          $$Q = \\frac{Ax + By - C}{\\sqrt{A^2 + B^2}}$$
        </div>
        <div class="result">
          <span class="box-label">General Axis</span>
          $$\\frac{P^2}{a^2} - \\frac{Q^2}{b^2} = 1$$
          <p class="result-meta">
            Both foci and vertices lie on $Ax + By = C$.
          </p>
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="hypGenCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 21.</strong> Hyperbola with transverse axis along
              $x + 2y = 1.5$.
            </div>
          </div>
        </div>
      `,
    },
  ],
});
