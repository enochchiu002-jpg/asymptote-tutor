const curriculum = [
  {
    id: 0, unit: 'Unit 1: Core AoPS Drawing', type: 'code', badge: 'Skill 1.1', title: 'The AoPS Canvas, Coordinates & Closed Polygons', ep: 100,
    content: `<p>Welcome to <strong>Asymptote</strong>—the vector graphics language built into the Art of Problem Solving (AoPS) community, wiki, and contests! Whenever you post a diagram on AoPS, your code lives inside <code>[asy] ... [/asy]</code> tags.</p>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">1. How the Asymptote Coordinate Plane Works</div>
        <p class="text-xs sm:text-sm">Asymptote uses standard Cartesian coordinates <code>(x, y)</code>, where <code>x</code> increases to the right and <code>y</code> increases upward—just like standard algebra graphing! By default, 1 unit in Asymptote is only 1 PostScript point (1/72 of an inch), so a triangle of side 4 would be tiny (4 pixels wide) unless you scale the canvas.</p>
        <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
          <li><code>size(150);</code> automatically scales your entire drawing so its largest dimension is 150 PostScript points (~2 inches), regardless of whether your coordinates are <code>4</code> or <code>400</code>.</li>
          <li><code>unitsize(1cm);</code> sets an exact physical scale where 1 coordinate unit equals 1 centimeter.</li>
        </ul>
      </div>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">2. Path Connectors: <code>--</code> vs. <code>..</code> and <code>--cycle</code></div>
        <p class="text-xs sm:text-sm">In Asymptote, a <strong>path</strong> is a sequence of points joined by connectors:</p>
        <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
          <li><code>(0,0)--(4,0)</code> connects two points with a <strong>straight line segment</strong>.</li>
          <li><code>(0,0)..(2,3)..(4,0)</code> connects points with a <strong>smooth cubic Bezier curve</strong>.</li>
          <li><strong>Why <code>--cycle</code> matters:</strong> If you draw a triangle with <code>(0,0)--(4,0)--(0,3)--(0,0)</code>, the start and end points meet as two separate line ends, leaving a tiny notch at the corner. Writing <code>(0,0)--(4,0)--(0,3)--cycle</code> tells Asymptote the polygon is closed so it joins the corner cleanly!</li>
        </ul>
      </div>
      <div class="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 space-y-1.5">
        <div class="font-bold text-blue-950 text-xs">Worked Example: A 3-4-5 Right Triangle</div>
        <pre class="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto">size(150); // Scales the diagram cleanly\ndraw((0,0)--(4,0)--(0,3)--cycle); // Closed right triangle</pre>
        <p class="text-xs text-blue-900">Every statement in Asymptote ends with a semicolon <code>;</code>, and comments start with <code>//</code>.</p>
      </div>`,
    challengeHeading: 'Skill Practice: Construct a Closed Square',
    challengePrompt: 'Using <code>size(150);</code> and <code>draw(...);</code>, draw a square with vertices at <code>(0,0)</code>, <code>(4,0)</code>, <code>(4,4)</code>, and <code>(0,4)</code>, closing the loop with <code>--cycle</code>.',
    hints: [
      'List all four vertices in counterclockwise order separated by double hyphens <code>--</code>: <code>(0,0)--(4,0)--(4,4)--(0,4)</code>.',
      'Append <code>--cycle</code> right after <code>(0,4)</code> inside <code>draw( ... );</code> and end the line with a semicolon <code>;</code>.'
    ],
    starterCode: 'size(150);\n// Draw a closed 4x4 square starting at (0,0)\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      const poly = p.paths.find(x => x.closed && x.points.length >= 4);
      if (!poly) return { pass: false, msg: 'No closed 4-sided path found. Make sure you connect all 4 vertices with <code>--</code> and close with <code>--cycle</code>.' };
      const xs = poly.points.map(pt => pt.x), ys = poly.points.map(pt => pt.y);
      const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
      if (Math.abs(w - 4) < 0.01 && Math.abs(h - 4) < 0.01 && poly.points.length === 4) {
        return { pass: true, msg: 'Exact match! Your closed 4×4 square rendered cleanly with proper corner joins via <code>--cycle</code>.' };
      }
      return { pass: false, msg: `Your closed shape has width ${w} and height ${h} with ${poly.points.length} vertices. Verify all 4 vertices form a 4×4 square.` };
    }
  },
  {
    id: 1, unit: 'Unit 1: Core AoPS Drawing', type: 'code', badge: 'Skill 1.2', title: 'Circles & Pen Styling (Colors, Dashes & Linewidth)', ep: 120,
    content: `<p>Euclidean geometry problems on AoPS almost always feature circles, auxiliary lines, and dashed construction segments. Asymptote separates <strong>geometry</strong> (a <code>path</code>) from <strong>appearance</strong> (a <code>pen</code>).</p>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">1. Creating Circles with <code>circle(center, radius)</code></div>
        <p class="text-xs sm:text-sm">The function <code>circle((h, k), r)</code> creates a circular path centered at <code>(h, k)</code> with radius <code>r</code>. Because it is a path, you render it by passing it to <code>draw(...)</code>:</p>
        <pre class="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto">draw(circle((0,0), 3)); // Circle at origin with radius 3</pre>
      </div>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">2. Customizing Pens with the <code>+</code> Operator</div>
        <p class="text-xs sm:text-sm">Pass a <code>pen</code> as the second argument of <code>draw(path, pen)</code>. You can add multiple pen attributes together with <code>+</code> in any order:</p>
        <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
          <li><strong>Built-in Colors:</strong> <code>red</code>, <code>blue</code>, <code>green</code>, <code>heavygreen</code>, <code>orange</code>, <code>purple</code>, <code>gray</code>, <code>black</code>.</li>
          <li><strong>Dash Patterns:</strong> <code>dashed</code> (for auxiliary lines, radii, altitudes, or hidden edges) and <code>dotted</code>.</li>
          <li><strong>Stroke Thickness:</strong> <code>linewidth(1.5)</code> sets line thickness in PostScript points (default is <code>0.5</code>).</li>
        </ul>
        <pre class="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto">draw((0,0)--(3,0), blue + dashed + linewidth(1.2));</pre>
      </div>`,
    challengeHeading: 'Skill Practice: Circle of Radius 5 & Dashed Radius',
    challengePrompt: 'Draw a circle centered at <code>(0,0)</code> with <strong>radius 5</strong>, and draw a <strong>dashed</strong> radius segment from <code>(0,0)</code> to <code>(5,0)</code>.',
    hints: [
      'First draw the circle with <code>draw(circle((0,0), 5));</code>.',
      'Next, add a second statement: <code>draw((0,0)--(5,0), dashed);</code>.'
    ],
    starterCode: 'size(150);\n// 1. Circle at (0,0) with radius 5\n// 2. Dashed radius from (0,0) to (5,0)\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.circles.some(c => Math.abs(c.cx) < 0.01 && Math.abs(c.cy) < 0.01 && Math.abs(c.r - 5) < 0.01)) {
        return { pass: false, msg: 'Missing circle: draw a circle centered at <code>(0,0)</code> with radius <code>5</code>.' };
      }
      if (!p.paths.some(x => x.dashed && x.points.length >= 2 && Math.abs(Math.hypot(x.points.at(-1).x - x.points[0].x, x.points.at(-1).y - x.points[0].y) - 5) < 0.01)) {
        return { pass: false, msg: 'Circle verified! Now draw the <code>dashed</code> radius segment from <code>(0,0)</code> to <code>(5,0)</code>.' };
      }
      return { pass: true, msg: 'Well done! Both the radius-5 circle and the dashed radius segment compiled accurately.' };
    }
  },
  {
    id: 2, unit: 'Unit 1: Core AoPS Drawing', type: 'quiz', badge: 'Checkpoint 1', title: 'Concept Check: Coordinates & Pen Combinations', ep: 100,
    content: `<p>Before advancing to variables and shading, test your ability to read and mentally trace Asymptote geometry code. Examine the three vertices, pen styling, and auxiliary segment in the snippet below:</p>
      <pre class="bg-slate-900 text-slate-100 p-3.5 rounded-lg text-xs overflow-x-auto">size(200);\ndraw((0,0)--(6,0)--(3,4)--cycle, red + linewidth(1.5));\ndraw((3,4)--(3,0), dashed);</pre>
      <p class="text-xs text-slate-500">Note: Once you select an answer choice, your response is permanently recorded for this skill and detailed explanations for all four options will appear.</p>`,
    challengeHeading: 'Checkpoint Question: Identify the Geometric Construction',
    challengePrompt: 'What exact figure does the code above produce?',
    hints: [
      'Compute the side lengths from (0,0), (6,0), and (3,4): the base along the x-axis has length 6, and the apex sits at x = 3 (the midpoint of the base).',
      'The second draw command connects the apex (3,4) straight down to (3,0) on the base, forming a perpendicular altitude.'
    ],
    options: [
      {
        text: 'An isosceles triangle with base 6 and height 4, together with a dashed altitude to the base.',
        correct: true,
        explanation: 'Correct! The distance from (0,0) to (3,4) is √(3² + 4²) = 5, and from (6,0) to (3,4) is also √((-3)² + 4²) = 5, making it an isosceles triangle with base 6 and height 4. The segment (3,4)--(3,0) is vertical and perpendicular to the horizontal base.'
      },
      {
        text: 'A right triangle with legs of length 6 and 4, and a solid hypotenuse.',
        correct: false,
        explanation: 'Incorrect. A right triangle with legs along the axes would have its third vertex at (0,4) or (6,4), not (3,4). Because the apex is centered at x = 3, the two slanted sides both have length 5, so there is no right angle at the base.'
      },
      {
        text: 'An equilateral triangle with side length 6 and a dotted median.',
        correct: false,
        explanation: 'Incorrect for two reasons: (1) an equilateral triangle of side 6 has height 3√3 ≈ 5.196, whereas this triangle has height 4 (making the slanted sides 5, not 6); and (2) the pen style specified is <code>dashed</code>, not <code>dotted</code>.'
      },
      {
        text: 'A compiler syntax error because red + linewidth(1.5) cannot be combined with +.',
        correct: false,
        explanation: 'Incorrect. In Asymptote, the <code>+</code> operator is specifically overloaded for <code>pen</code> objects so you can combine colors, dash patterns, and line widths (e.g., <code>red + linewidth(1.5)</code>).'
      }
    ]
  },
  {
    id: 3, unit: 'Unit 1: Core AoPS Drawing', type: 'code', badge: 'Skill 1.3', title: 'Pair Variables & Shading Regions (filldraw)', ep: 130,
    content: `<p>As diagrams grow complex, repeating coordinates like <code>(3.464, 2)</code> becomes error-prone. Asymptote is a strongly typed language (similar to C/C++) that lets you store numbers in <code>real</code> variables and 2D points in <code>pair</code> variables.</p>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">1. Declaring <code>pair</code> & <code>real</code> Variables + Vector Math</div>
        <pre class="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto">real r = 3;\npair A = (0, 0), B = (4, 0), C = (2, 3);\npair M = (A + B) / 2; // Vector midpoint (2, 0)!</pre>
        <p class="text-xs sm:text-sm">Because <code>pair</code> supports vector addition and scalar division, <code>(A + B)/2</code> computes the midpoint automatically!</p>
      </div>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">2. Shading Closed Regions: <code>fill</code> vs. <code>filldraw</code></div>
        <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
          <li><code>fill(path, fillpen);</code> fills the interior of a cyclic path with <code>fillpen</code> (such as <code>yellow</code>, <code>lightblue</code>, or <code>lightgreen</code>) with <strong>no outline</strong>.</li>
          <li><code>filldraw(path, fillpen, drawpen);</code> fills the interior with <code>fillpen</code> <strong>and</strong> strokes its border with <code>drawpen</code> in one step!</li>
        </ul>
        <p class="text-xs text-slate-600"><strong>Drawing Order Tip:</strong> Always <code>filldraw</code> shaded regions <em>before</em> drawing lines/circles that sit on top of them, otherwise the fill color will paint over earlier lines.</p>
      </div>`,
    challengeHeading: 'Skill Practice: Shaded Inscribed Square',
    challengePrompt: 'Define <code>A=(3,0)</code>, <code>B=(0,3)</code>, <code>C=(-3,0)</code>, and <code>D=(0,-3)</code>. Draw <code>circle((0,0), 3)</code>, and use <code>filldraw</code> to shade <code>A--B--C--D--cycle</code> in <code>yellow</code> with a <code>black</code> border.',
    hints: [
      'Declare the four points: <code>pair A=(3,0), B=(0,3), C=(-3,0), D=(0,-3);</code>.',
      'Call <code>filldraw(A--B--C--D--cycle, yellow, black);</code> and <code>draw(circle((0,0), 3));</code>.'
    ],
    starterCode: 'size(150);\n// Define pairs A, B, C, D and shade the inscribed diamond\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.paths.some(x => x.closed && x.fillColor && x.points.length === 4)) {
        return { pass: false, msg: 'Use <code>filldraw(A--B--C--D--cycle, yellow, black);</code> to shade and outline the 4-sided shape.' };
      }
      if (!p.circles.some(c => Math.abs(c.r - 3) < 0.01)) {
        return { pass: false, msg: 'Shaded square verified! Now also draw <code>circle((0,0), 3)</code> around it.' };
      }
      return { pass: true, msg: 'Great work! Clean pair declarations paired with filldraw shading.' };
    }
  },
  {
    id: 4, unit: 'Unit 1: Core AoPS Drawing', type: 'code', badge: 'Skill 1.4', title: 'Dots, LaTeX Labels & Compass Offset Vectors', ep: 130,
    content: `<p>Every clear contest diagram needs crisp vertex dots and well-placed labels. Asymptote compiles strings through LaTeX, which means anything inside dollar signs <code>"$...$"</code> renders in genuine math italics—complete with subscripts like <code>"$A_1$"</code> or Greek letters like <code>"$\\theta$"</code>!</p>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">1. <code>dot()</code> vs. <code>label()</code></div>
        <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
          <li><code>dot(P);</code> draws a clean circular point dot at <code>P</code> without text.</li>
          <li><code>label("$A$", P, SW);</code> places the LaTeX label <code>"$A$"</code> offset in direction <code>SW</code> from <code>P</code> without a dot.</li>
          <li><code>dot("$A$", P, SW);</code> does <strong>both at once</strong>—drawing the dot at <code>P</code> and offsetting <code>"$A$"</code> cleanly!</li>
        </ul>
      </div>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">2. Choosing Compass Offsets (<code>N, S, E, W, NE, NW, SE, SW</code>)</div>
        <p class="text-xs sm:text-sm">Always push a vertex label <em>outward</em> away from the interior of your triangle or circle so lines never slice through the letters:</p>
        <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
          <li>Bottom-left vertex → <code>SW</code> (South-West)</li>
          <li>Bottom-right vertex → <code>SE</code> (South-East)</li>
          <li>Top vertex → <code>N</code>, <code>NE</code>, or <code>NW</code></li>
        </ul>
      </div>`,
    challengeHeading: 'Skill Practice: Labeled 3-4-5 Right Triangle',
    challengePrompt: 'Draw right triangle <code>A=(0,0)</code>, <code>B=(4,0)</code>, <code>C=(0,3)</code> and label <code>"$A$"</code> (<code>SW</code>), <code>"$B$"</code> (<code>SE</code>), and <code>"$C$"</code> (<code>NW</code>).',
    hints: [
      'Use <code>dot("$A$", A, SW);</code> to place both the point dot and the offset label in one command.',
      'Repeat for <code>dot("$B$", B, SE);</code> and <code>dot("$C$", C, NW);</code>.'
    ],
    starterCode: 'size(150);\npair A = (0,0), B = (4,0), C = (0,3);\ndraw(A--B--C--cycle);\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.paths.some(x => x.closed && x.points.length === 3)) return { pass: false, msg: 'Keep the closed triangle <code>A--B--C--cycle</code>.' };
      if (p.labels.length < 3) return { pass: false, msg: `Found ${p.labels.length} label(s). Add labels for all three vertices A, B, and C.` };
      return { pass: true, msg: 'Publication-grade AoPS labeling! All three vertices are cleanly dotted and offset.' };
    }
  },
  {
    id: 5, unit: 'Unit 2: Advanced Contest Geometry', type: 'code', badge: 'Skill 2.1', title: 'Circular Arcs & Angle Marking (arc)', ep: 160,
    content: `<p>Full circles aren't always enough—many AMC and AIME problems feature semicircles, sectors, or angle-chasing arcs at vertices. Asymptote's <code>arc</code> function constructs circular arcs using polar angles in <strong>degrees</strong>.</p>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">Syntax: <code>arc(center, radius, angle1, angle2)</code></div>
        <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
          <li><code>center</code>: A <code>pair</code> <code>(h, k)</code> at the center of the circle.</li>
          <li><code>radius</code>: A positive <code>real</code> number.</li>
          <li><code>angle1</code> & <code>angle2</code>: Starting and ending angles in <strong>degrees</strong>, measured counterclockwise from the positive x-axis (<code>0°</code> = East, <code>90°</code> = North, <code>180°</code> = West, <code>270°</code> = South).</li>
        </ul>
        <pre class="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto">draw(arc((0,0), 5, 0, 180));      // Upper semicircle of radius 5\ndraw(arc((0,0), 1.0, 0, 45), red); // 45-degree angle arc at origin</pre>
        <p class="text-xs text-slate-600"><strong>Clockwise vs. Counterclockwise:</strong> If <code>angle2 &gt; angle1</code> (e.g., <code>0</code> to <code>90</code>), Asymptote sweeps counterclockwise. If <code>angle2 &lt; angle1</code> (e.g., <code>90</code> to <code>0</code>), it sweeps clockwise.</p>
      </div>`,
    challengeHeading: 'Skill Practice: Semicircle & 90° Angle Arc',
    challengePrompt: 'Draw a <strong>semicircle</strong> centered at <code>(0,0)</code> with radius <code>4</code> from <code>0</code> to <code>180</code> degrees, plus a <code>red</code> angle arc at <code>(0,0)</code> of radius <code>1</code> from <code>0</code> to <code>90</code> degrees.',
    hints: [
      'A semicircle from 0° to 180° is written as <code>draw(arc((0,0), 4, 0, 180));</code>.',
      'Add the red quarter-circle angle arc using <code>draw(arc((0,0), 1, 0, 90), red);</code>.'
    ],
    starterCode: 'size(150);\ndraw((-4,0)--(4,0));\ndraw((0,0)--(0,4));\n// 1. Draw semicircle radius 4 (0 to 180 deg)\n// 2. Draw red angle arc radius 1 (0 to 90 deg)\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      const hasSemi = p.arcs.some(a => Math.abs(a.r - 4) < 0.01 && Math.abs(a.a1 - 0) < 0.1 && Math.abs(a.a2 - 180) < 0.1);
      if (!hasSemi) return { pass: false, msg: 'Draw <code>arc((0,0), 4, 0, 180)</code> for the upper semicircle.' };
      const hasAngleArc = p.arcs.some(a => Math.abs(a.r - 1) < 0.01 && Math.abs(a.a1 - 0) < 0.1 && Math.abs(a.a2 - 90) < 0.1);
      if (!hasAngleArc) return { pass: false, msg: 'Semicircle looks great! Now add <code>draw(arc((0,0), 1, 0, 90), red);</code>.' };
      return { pass: true, msg: 'Spot on! You mastered degree-based circular arcs in Asymptote.' };
    }
  },
  {
    id: 6, unit: 'Unit 2: Advanced Contest Geometry', type: 'code', badge: 'Skill 2.2', title: 'Exact Line Intersections (intersectionpoint)', ep: 180,
    content: `<p>One of Asymptote's biggest superpowers for contest writers is that you <strong>never</strong> have to solve systems of linear or quadratic equations by hand just to plot where two lines, altitudes, or circles cross!</p>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">How <code>intersectionpoint(path1, path2)</code> Works</div>
        <p class="text-xs sm:text-sm">Given any two intersecting paths <code>path1</code> and <code>path2</code>, <code>intersectionpoint(path1, path2)</code> returns the exact <code>pair</code> where they meet:</p>
        <pre class="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto">pair A = (0,0), B = (5,0), C = (4,4), D = (1,3);\npair P = intersectionpoint(A--C, B--D); // Computes crossing automatically!\ndot("$P$", P, N);</pre>
        <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
          <li>Works for diagonals of quadrilaterals, medians/cevians of triangles, and chords of circles.</li>
          <li><strong>Important Caveat:</strong> The two paths must physically intersect within their endpoints (not just on their infinite line extensions). If they are parallel or don't touch, Asymptote throws an error.</li>
        </ul>
      </div>`,
    challengeHeading: 'Skill Practice: Diagonal Intersection of a Rectangle',
    challengePrompt: 'Given <code>A=(0,0)</code>, <code>B=(6,0)</code>, <code>C=(6,4)</code>, and <code>D=(0,4)</code>, draw the rectangle and both diagonals <code>A--C</code> and <code>B--D</code>. Use <code>intersectionpoint(A--C, B--D)</code> to define <code>pair M</code> and label <code>"$M$"</code> (<code>N</code>).',
    hints: [
      'Compute the intersection using <code>pair M = intersectionpoint(A--C, B--D);</code>.',
      'Place the dot and label at <code>M</code> with <code>dot("$M$", M, N);</code>.'
    ],
    starterCode: 'size(150);\npair A=(0,0), B=(6,0), C=(6,4), D=(0,4);\ndraw(A--B--C--D--cycle);\ndraw(A--C); draw(B--D);\n// Find M using intersectionpoint and label it\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      const hasM = p.labels.some(l => Math.abs(l.x - 3) < 0.05 && Math.abs(l.y - 2) < 0.05);
      if (!hasM) return { pass: false, msg: 'Use <code>pair M = intersectionpoint(A--C, B--D);</code> and <code>dot("$M$", M, N);</code> to mark the intersection at (3,2).' };
      return { pass: true, msg: 'Exact intersection computed! <code>intersectionpoint</code> found M = (3, 2) automatically.' };
    }
  },
  {
    id: 7, unit: 'Unit 2: Advanced Contest Geometry', type: 'code', badge: 'Skill 2.3', title: 'Circumcircles & Incircles (import geometry)', ep: 180,
    content: `<p>In Olympiad and AMC/AIME triangle geometry, calculating the circumcenter or incenter coordinates manually takes pages of algebra. By adding <code>import geometry;</code> at the top of your <code>[asy]</code> block, Asymptote provides built-in Euclidean triangle constructions!</p>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">Essential <code>geometry</code> Module Commands</div>
        <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
          <li><code>circumcircle(A, B, C)</code>: Constructs the unique circle passing through all three non-collinear vertices <code>A</code>, <code>B</code>, and <code>C</code> (centered at the intersection of the perpendicular bisectors).</li>
          <li><code>incircle(A, B, C)</code>: Constructs the inscribed circle tangent to all three sides <code>AB</code>, <code>BC</code>, and <code>CA</code> (centered at the intersection of the angle bisectors).</li>
        </ul>
        <pre class="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto">size(150);\nimport geometry;\npair A=(0,0), B=(4,0), C=(0,3);\ndraw(A--B--C--cycle);\ndraw(circumcircle(A, B, C), blue);\ndraw(incircle(A, B, C), red);</pre>
        <p class="text-xs text-slate-600"><strong>Math Check:</strong> For a 3-4-5 right triangle, the circumcircle has diameter equal to the hypotenuse (R = 2.5, centered at the midpoint (2, 1.5)), and the incircle has radius r = (a + b - c)/2 = (3 + 4 - 5)/2 = 1, centered at (1, 1)!</p>
      </div>`,
    challengeHeading: 'Skill Practice: Circumcircle & Incircle of a 3-4-5 Triangle',
    challengePrompt: 'Using <code>import geometry;</code> and vertices <code>A=(0,0)</code>, <code>B=(4,0)</code>, <code>C=(0,3)</code>, draw triangle <code>A--B--C--cycle</code>, its <code>blue</code> <code>circumcircle(A, B, C)</code>, and its <code>red</code> <code>incircle(A, B, C)</code>.',
    hints: [
      'Draw the circumcircle with <code>draw(circumcircle(A, B, C), blue);</code>.',
      'Draw the incircle with <code>draw(incircle(A, B, C), red);</code>.'
    ],
    starterCode: 'size(150);\nimport geometry;\npair A=(0,0), B=(4,0), C=(0,3);\ndraw(A--B--C--cycle);\n// Draw blue circumcircle and red incircle\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      const hasCircum = p.circles.some(c => Math.abs(c.cx - 2) < 0.05 && Math.abs(c.cy - 1.5) < 0.05 && Math.abs(c.r - 2.5) < 0.05);
      const hasIn = p.circles.some(c => Math.abs(c.cx - 1) < 0.05 && Math.abs(c.cy - 1) < 0.05 && Math.abs(c.r - 1) < 0.05);
      if (!hasCircum) return { pass: false, msg: 'Add <code>draw(circumcircle(A, B, C), blue);</code> (center (2, 1.5), radius 2.5).' };
      if (!hasIn) return { pass: false, msg: 'Circumcircle verified! Now add <code>draw(incircle(A, B, C), red);</code> (center (1, 1), radius 1).' };
      return { pass: true, msg: 'Fantastic! Both the circumcircle and incircle of the 3-4-5 triangle rendered cleanly.' };
    }
  },
  {
    id: 8, unit: 'Unit 2: Advanced Contest Geometry', type: 'quiz', badge: 'Checkpoint 2', title: '3D Geometry in Asymptote (import three & triple)', ep: 120,
    content: `<p>When contest problems move into 3D solid geometry (cubes, pyramids, spheres, and cross-sections), Asymptote switches from 2D <code>pair</code>s to 3D <code>triple</code>s using the <code>three</code> module:</p>
      <pre class="bg-slate-900 text-slate-100 p-3.5 rounded-lg text-xs overflow-x-auto">size(150);\nimport three;\ncurrentprojection = orthographic(5, 4, 3);\ndraw(unitcube, blue);\ndraw((0,0,0)--(1,1,1), red + dashed);</pre>
      <p class="text-xs sm:text-sm">Notice how <code>import three;</code> enables <code>(x, y, z)</code> coordinates (type <code>triple</code>), camera viewpoints via <code>currentprojection</code>, and built-in 3D solids like <code>unitcube</code> and <code>unitsphere</code>.</p>`,
    challengeHeading: 'Checkpoint Question: 3D Asymptote Syntax',
    challengePrompt: 'Which statement accurately describes how 3D geometry works in Asymptote?',
    hints: [
      'In 2D Asymptote, points are <code>pair</code>s (x, y). In 3D Asymptote (<code>import three;</code>), points add a z-coordinate.',
      'Check the data type name and camera setting in the code block above.'
    ],
    options: [
      {
        text: '3D points have type triple (x, y, z), require import three;, and use currentprojection to set the viewing angle.',
        correct: true,
        explanation: 'Correct! In Asymptote, <code>import three;</code> loads 3D vector graphics, <code>triple</code> represents 3D coordinates <code>(x, y, z)</code>, and <code>currentprojection = orthographic(...)</code> (or <code>perspective(...)</code>) sets the camera viewpoint.'
      },
      {
        text: '3D points still use the pair type (x, y, z) and do not need any import statement.',
        correct: false,
        explanation: 'Incorrect. A <code>pair</code> strictly holds two coordinates <code>(x, y)</code>. Attempting to store <code>(x, y, z)</code> in a <code>pair</code> causes a type mismatch error; you must use <code>triple</code> after <code>import three;</code>.'
      },
      {
        text: 'Asymptote only supports 2D polygons and cannot draw spheres, cylinders, or cubes.',
        correct: false,
        explanation: 'Incorrect. Asymptote has a full 3D engine (<code>import three;</code>) with built-in solids like <code>unitsphere</code>, <code>unitcube</code>, <code>unitcylinder</code>, and 3D paths.'
      },
      {
        text: 'dashed pens cannot be used on 3D segments like (0,0,0)--(1,1,1).',
        correct: false,
        explanation: 'Incorrect. Standard pens such as <code>red + dashed</code> work in 3D just like in 2D, and are commonly used on AoPS to show hidden back edges of polyhedra!'
      }
    ]
  },
  {
    id: 9, unit: 'Unit 2: Advanced Contest Geometry', type: 'code', badge: 'Unit Mastery Challenge', title: '3D Isometric Cube Projection & Hidden Edges', ep: 250,
    content: `<p>A hallmark of clean 3D contest diagrams on AoPS is distinguishing <strong>visible front edges</strong> (drawn solid) from <strong>hidden back edges</strong> behind the solid (drawn <code>dashed</code>) so the viewer immediately perceives depth.</p>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">Anatomy of a Unit Cube <code>[0,1]³</code></div>
        <p class="text-xs sm:text-sm">A unit cube has 8 vertices and 12 edges:</p>
        <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
          <li><strong>3 Hidden Back Edges meeting at <code>O=(0,0,0)</code>:</strong> <code>O--X</code>, <code>O--Y</code>, and <code>O--Z</code> (drawn with <code>dashed</code>).</li>
          <li><strong>9 Visible Outer & Top Edges:</strong> The top face <code>Z--XZ--XYZ--YZ--cycle</code>, the three vertical pillars <code>X--XZ</code>, <code>Y--YZ</code>, <code>XY--XYZ</code>, and the front bottom edges <code>X--XY--Y</code> (drawn solid).</li>
        </ul>
        <p class="text-xs text-slate-600">Our interactive renderer automatically applies an isometric 3D projection whenever you use <code>import three;</code> and <code>triple</code> coordinates!</p>
      </div>`,
    challengeHeading: 'Unit Mastery Challenge: 3D Cube with Dashed Hidden Edges',
    challengePrompt: 'Using <code>import three;</code>, draw a unit cube from <code>(0,0,0)</code> to <code>(1,1,1)</code>: draw the visible front/top edges solid and draw the 3 hidden back edges from <code>(0,0,0)</code> to <code>(1,0,0)</code>, <code>(0,1,0)</code>, and <code>(0,0,1)</code> as <code>dashed</code>.',
    hints: [
      'Draw the 3 hidden back edges from <code>O=(0,0,0)</code> using <code>draw(O--X, dashed); draw(O--Y, dashed); draw(O--Z, dashed);</code>.',
      'Draw the visible top face <code>draw(Z--XZ--XYZ--YZ--cycle);</code>, the front bottom edges <code>draw(X--XY--Y);</code>, and the vertical edges <code>draw(X--XZ); draw(Y--YZ); draw(XY--XYZ);</code>.'
    ],
    starterCode: 'size(150);\nimport three;\ntriple O=(0,0,0), X=(1,0,0), Y=(0,1,0), Z=(0,0,1);\ntriple XY=(1,1,0), XZ=(1,0,1), YZ=(0,1,1), XYZ=(1,1,1);\n// Draw 3 hidden edges from O as dashed, and visible edges solid:\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      const dashedCount = p.paths.filter(x => x.dashed).length;
      const solidCount = p.paths.filter(x => !x.dashed).length;
      if (dashedCount < 3) return { pass: false, msg: `Found ${dashedCount} dashed edge(s). Draw all 3 hidden edges meeting at O=(0,0,0) with <code>dashed</code>.` };
      if (solidCount < 6) return { pass: false, msg: 'Now draw the remaining visible edges of the cube as solid lines!' };
      return { pass: true, msg: 'Unit Mastered! Your 3D cube projection with dashed hidden edges looks straight out of an AMC/AIME solution!' };
    }
  },
  {
    id: 10, unit: 'Free-Draw Sandbox', type: 'sandbox', badge: 'Open TeXer Studio', title: 'Custom Contest Diagram Sandbox', ep: 0,
    content: `<p>Welcome to the <strong>Free-Draw AoPS TeXer Sandbox</strong>! Use this open studio to draft diagrams for your own homework, AoPS forum posts, or mock contests.</p>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-xs sm:text-sm">
        <div class="font-bold text-slate-900 text-xs uppercase tracking-wider">Supported Commands in This Sandbox</div>
        <ul class="list-disc pl-5 space-y-1">
          <li><strong>Variables & Math:</strong> <code>real</code>, <code>pair</code>, <code>triple</code>, midpoints <code>(A+B)/2</code>, and <code>intersectionpoint(p1, p2)</code>.</li>
          <li><strong>Shapes & Geometry:</strong> <code>draw(...)</code>, <code>fill(...)</code>, <code>filldraw(...)</code>, <code>circle(O, r)</code>, <code>arc(O, r, a1, a2)</code>, <code>circumcircle(A, B, C)</code>, <code>incircle(A, B, C)</code>, and <code>unitcube</code>.</li>
          <li><strong>Pens & Annotations:</strong> Colors, <code>dashed</code>, <code>dotted</code>, <code>linewidth(...)</code>, <code>dot(...)</code>, and <code>label("$...$", P, dir)</code>.</li>
        </ul>
      </div>`,
    challengeHeading: 'Open Mode: Build Any Custom Diagram',
    challengePrompt: 'Write any valid Asymptote code below and click <strong>Compile & Render Diagram</strong> (or click <strong>Load Contest Template</strong> to inspect a complete Thales’ Theorem diagram).',
    hints: [
      'Click "Load Contest Template" in the top bar of the editor to inspect a complete Thales’ Theorem contest diagram with angle arcs.',
      'Remember to end every statement with a semicolon (;).'
    ],
    starterCode: 'size(180);\nimport geometry;\npair A = (-4,0), B = (4,0), C = (1.5, 4.5);\nfilldraw(A--B--C--cycle, lightblue, blue);\ndraw(circumcircle(A,B,C), heavygreen + dashed);\ndraw(incircle(A,B,C), red);\ndot("$A$", A, SW);\ndot("$B$", B, SE);\ndot("$C$", C, N);\n',
    presetCode: 'size(180);\nimport geometry;\npair O = (0,0), A = (-5,0), B = (5,0), C = (3,4);\ndraw(circle(O, 5), gray);\nfilldraw(A--B--C--cycle, lightblue, blue + linewidth(1.2));\ndraw(O--C, red + dashed);\ndraw(arc(C, 0.9, 217, 307), red);\ndot("$O$", O, S);\ndot("$A$", A, W);\ndot("$B$", B, E);\ndot("$C$", C, NE);\n'
  }
];


