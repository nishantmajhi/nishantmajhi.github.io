window.CONIC_CHAPTERS = window.CONIC_CHAPTERS || [];

window.CONIC_CHAPTERS.push({
  id: "parabola",
  label: "Chapter 2",
  title: "The Parabola",
  pages: [
    {
      id: "parabola-def",
      tocLabel: "Definition",
      isChapterStart: true,
      html: `
        <h2>The Parabola</h2>
        <div class="definition">
          <span class="box-label">Definition</span>
          <p>
            A <strong>parabola</strong> is the locus of points $P$ equidistant
            from a fixed point $F$ (the <em>focus</em>) and a fixed line $\\ell$
            (the <em>directrix</em>):
          </p>
          $$PF = d(P, \\ell)$$
        </div>
        <p>
          The <strong>axis</strong> passes through $F$ perpendicular to $\\ell$.
          The <strong>vertex</strong> is the midpoint on the axis between $F$
          and $\\ell$.
        </p>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="parDefCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 4.</strong> Any point $P$ on the parabola satisfies
              $PF = d(P, \\ell)$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "parabola-standard",
      tocLabel: "2.1 Standard Equation",
      html: `
        <h3>2.1 Standard Equation</h3>
        <p>
          Place the vertex at $(0, 0)$, focus at $F = (p, 0)$, and directrix at
          $x = -p$. For $P = (x, y)$:
        </p>
        <div class="derivation">
          <span class="box-label">Derivation</span>
          $$\\begin{aligned}
          \\sqrt{(x - p)^2 + y^2} &= |x + p| \\\\[6pt]
          (x - p)^2 + y^2 &= (x + p)^2 \\\\[6pt]
          x^2 - 2px + p^2 + y^2 &= x^2 + 2px + p^2 \\\\[6pt]
          y^2 &= 4px
          \\end{aligned}$$
        </div>
        <div class="result">
          <span class="box-label">Opens Right</span>
          $$y^2 = 4px$$
          <p class="result-meta">
            <span class="here-label">Here,</span>Vertex: $(0, 0)$<br />Focus: $(p, 0)$<br />Directrix: $x = -p$<br />Latus rectum: $4p$
          </p>
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="parStdCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 5.</strong> Standard parabola $y^2 = 4px$ widens as
              $p$ increases.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "parabola-translate",
      tocLabel: "2.2 Translation to (h, k)",
      html: `
        <h3>2.2 Translation to $(h, k)$</h3>
        <p>
          To move the vertex from $(0, 0)$ to $(h, k)$, replace $x$ with $x - h$
          and $y$ with $y - k$ in $y^2 = 4px$.
        </p>
        <div class="result">
          <span class="box-label">Translated Parabola</span>
          $$(y - k)^2 = 4p(x - h)$$
          <p class="result-meta">
            <span class="here-label">Here,</span>Vertex: $(h, k)$<br />Focus: $(h + p, k)$<br />Directrix: $x = h - p$<br />Axis: $y = k$
          </p>
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="parTransCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 6.</strong> Original curve $y^2 = 4px$ (dashed) and
              its shift to vertex $(h, k)$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "parabola-90",
      tocLabel: "2.3 Rotation by 90°",
      html: `
        <h3>2.3 Rotation by $90^\\circ$</h3>
        <p>
          Setting $\\theta = 90^\\circ$ in the rotation formulas gives $X = y$
          and $Y = -x$. Substituting into $Y^2 = 4pX$:
        </p>
        <div class="derivation">
          <span class="box-label">Derivation</span>
          $$\\begin{aligned}
          (-x)^2 &= 4p(y) \\\\[6pt]
          x^2 &= 4py
          \\end{aligned}$$
        </div>
        <p>Translating the vertex to $(h, k)$ gives the upward-opening form:</p>
        <div class="result">
          <span class="box-label">Opens Upward</span>
          $$(x - h)^2 = 4p(y - k)$$
          <p class="result-meta">
            <span class="here-label">Here,</span>Axis: $x = h$<br />Focus: $(h, k + p)$<br />Directrix: $y = k - p$
          </p>
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="parUpCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 7.</strong> Upward parabola $(x - h)^2 = 4p(y - k)$
              with focus above the vertex.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "parabola-180",
      tocLabel: "2.4 Rotation by 180°",
      html: `
        <h3>2.4 Rotation by $180^\\circ$</h3>
        <p>
          At $\\theta = 180^\\circ$, $X = -x$ and $Y = -y$. Applying this to
          $Y^2 = 4pX$ and $X^2 = 4pY$, then translating to $(h, k)$:
        </p>
        <div class="result">
          <span class="box-label">Opens Left</span>
          $$(y - k)^2 = -4p(x - h)$$
        </div>
        <div class="result">
          <span class="box-label">Opens Downward</span>
          $$(x - h)^2 = -4p(y - k)$$
        </div>
        <div class="note">
          The four forms<br />$(y-k)^2 = \\pm 4p(x-h)$<br />and $(x-h)^2 = \\pm 4p(y-k)$<br />cover all axis-aligned parabolas.
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="parFourCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 8.</strong> All four axis-aligned parabolas sharing
              vertex $(0, 0)$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "parabola-45",
      tocLabel: "2.5 Rotation by 45°",
      html: `
        <h3>2.5 Rotation by $45^\\circ$</h3>
        <p>
          Substitute $X = \\dfrac{x+y}{\\sqrt{2}}$ and
          $Y = \\dfrac{y-x}{\\sqrt{2}}$ into $Y^2 = 4pX$:
        </p>
        <div class="derivation">
          <span class="box-label">Derivation</span>
          $$\\begin{aligned}
          \\left(\\frac{y - x}{\\sqrt{2}}\\right)^2 &= 4p\\,\\frac{x + y}{\\sqrt{2}} \\\\[12pt]
          \\frac{(y - x)^2}{2} &= \\frac{4p(x + y)}{\\sqrt{2}} \\\\[12pt]
          (y - x)^2 &= 4p\\sqrt{2}\\,(x + y)
          \\end{aligned}$$
        </div>
        <div class="result">
          <span class="box-label">Vertex at Origin, Axis $y = x$</span>
          $$(y - x)^2 = 4p\\sqrt{2}\\,(x + y)$$
        </div>
        <p>Translating the vertex to $(h, k)$<br />replaces $x \\to x - h$<br />and $y \\to y - k$:</p>
        <div class="result">
          <span class="box-label">Vertex at $(h, k)$</span>
          $$\\bigl(y - x - (k - h)\\bigr)^2 = 4p\\sqrt{2}\\,(x + y - h - k)$$
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="par45Canvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 9.</strong> Parabola with vertex $(0, 0)$ and axis
              $y = x$.
            </div>
          </div>
        </div>
      `,
    },
    {
      id: "parabola-general",
      tocLabel: "2.6 General Axis Ax + By = C",
      html: `
        <h3>2.6 General Axis $Ax + By = C$</h3>
        <p>
          The line $Ax + By = C$ has normal $(A, B)$ and direction $(-B, A)$.
          Define coordinates along and perpendicular to the line:
        </p>
        <div class="eq-block">
          $$P = \\frac{-Bx + Ay}{\\sqrt{A^2 + B^2}}$$
          $$Q = \\frac{Ax + By - C}{\\sqrt{A^2 + B^2}}$$
        </div>
        <div class="result">
          <span class="box-label">General Axis</span>
          $$Q^2 = 4pP$$
          $$\\left(\\frac{Ax + By - C}{\\sqrt{A^2 + B^2}}\\right)^2
          = 4p\\left(\\frac{-Bx + Ay}{\\sqrt{A^2 + B^2}}\\right)$$
        </div>
        <div class="note">
          <p>Check for $x - y = 0$<br />with $A = 1,\\; B = -1,\\; C = 0$</p>
          $$P = \\frac{x + y}{\\sqrt{2}}, \\qquad Q = \\frac{x - y}{\\sqrt{2}}$$
          $$Q^2 = 4pP$$
          $$(y - x)^2 = 4p\\sqrt{2}\\,(x + y)$$
        </div>
        <div class="figure">
          <div class="figure-frame">
            <div class="figure-canvas-wrap">
              <canvas id="parGenCanvas"></canvas>
            </div>
            <div class="figure-caption">
              <strong>Figure 10.</strong> Parabola $Q^2 = 4pP$ with axis
              $x + 2y = 2$.
            </div>
          </div>
        </div>
      `,
    },
  ],
});
