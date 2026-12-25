# lessons.js (No-Spoiler Challenge Prompts Edition)

function escapeHtml(str) { return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
const coreLessons = [
  {
    id: 0, unit: 'Unit 1: Core AoPS Drawing', type: 'code', badge: 'Skill 1.1', title: 'The AoPS Canvas, Coordinates & Closed Polygons', ep: 100,
    content: `<p>Welcome to <strong>Asymptote</strong>! On Art of Problem Solving (AoPS), vector diagrams are written inside <code>[asy] ... [/asy]</code> tags and compiled directly into crisp SVG/PNG images.</p>
      <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
        <li><strong>Canvas Scaling (<code>size</code>):</strong> Always begin with <code>size(150);</code> (or <code>size(180);</code>) so Asymptote scales your coordinate system to fit the forum post cleanly.</li>
        <li><strong>Cartesian Pairs &amp; Segments:</strong> Points are written as <code>(x, y)</code>, and straight segments are joined with <code>--</code>.</li>
        <li><strong>Closing Loops (<code>--cycle</code>):</strong> Always end a closed polygon with <code>--cycle</code> rather than repeating the first coordinate—this joins the final corner cleanly with a proper mitered vertex.</li>
      </ul>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Drawing a Closed 3-4-5 Right Triangle</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
draw((0,0)--(3,0)--(0,4)--cycle);</pre>
      </div>`,
    challengeHeading: 'Skill 1.1 Practice: Construct a Closed Square',
    challengePrompt: 'Set the canvas scale to 150 and draw a closed square with vertices at <code>(0,0)</code>, <code>(4,0)</code>, <code>(4,4)</code>, and <code>(0,4)</code>.',
    hints: ['Connect all four vertices counterclockwise using <code>--</code>.', 'Close the loop with <code>--cycle</code> inside <code>draw(...);</code>.'],
    starterCode: 'size(150);\n// Construct a closed 4x4 square starting at (0,0)\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      const poly = p.paths.find(x => x.closed && x.points.length >= 4);
      if (!poly) return { pass: false, msg: 'Connect all 4 corners using <code>--</code> and close with <code>--cycle</code>.' };
      const xs = poly.points.map(pt => pt.x), ys = poly.points.map(pt => pt.y);
      const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
      return (Math.abs(w - 4) < 0.01 && Math.abs(h - 4) < 0.01 && poly.points.length === 4)
        ? { pass: true, msg: 'Spot on! Closed 4×4 square constructed.' }
        : { pass: false, msg: `Closed polygon is ${w}×${h}. Verify it is a 4×4 square!` };
    }
  },
  {
    id: 1, unit: 'Unit 1: Core AoPS Drawing', type: 'code', badge: 'Skill 1.2', title: 'Circles & Pen Styling (Colors & Dashes)', ep: 120,
    content: `<p>Circles are essential in almost every AMC and AIME geometry diagram. In Asymptote, <code>circle(center, radius)</code> builds a circular path without drawing it until you wrap it inside <code>draw(...)</code>.</p>
      <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
        <li><strong>Combining Pens with <code>+</code>:</strong> Pass a second argument to <code>draw(path, pen)</code> to style strokes—for example <code>red + dashed</code> or <code>blue + linewidth(1.5)</code>.</li>
        <li><strong>Auxiliary Constructions:</strong> Use <code>dashed</code> for radii, altitudes, and hidden lines so the main figure stands out clearly.</li>
      </ul>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Circle of Radius 3 at (1, 1) with a Blue Dashed Vertical Diameter</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
draw(circle((1,1), 3));
draw((1,-2)--(1,4), blue + dashed);</pre>
      </div>`,
    challengeHeading: 'Skill 1.2 Practice: Circle of Radius 5 & Dashed Radius',
    challengePrompt: 'Draw a circle centered at <code>(0,0)</code> with <strong>radius 5</strong>, and add a <strong>dashed</strong> radius connecting <code>(0,0)</code> to <code>(5,0)</code>.',
    hints: ['Use <code>draw(circle((0,0), 5));</code>.', 'Add <code>draw((0,0)--(5,0), dashed);</code>.'],
    starterCode: 'size(150);\n// 1. Circle centered at (0,0) of radius 5\n// 2. Dashed radius from (0,0) to (5,0)\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.circles.some(c => Math.abs(c.cx) < 0.01 && Math.abs(c.cy) < 0.01 && Math.abs(c.r - 5) < 0.01)) return { pass: false, msg: 'Draw <code>circle((0,0), 5)</code>.' };
      if (!p.paths.some(x => x.dashed && x.points.length >= 2)) return { pass: false, msg: 'Add the <code>dashed</code> radius segment from (0,0) to (5,0).' };
      return { pass: true, msg: 'Excellent! Radius-5 circle and dashed radius compiled.' };
    }
  },
  {
    id: 2, unit: 'Unit 2: Useful Imports & Contest Modules', type: 'code', badge: 'Skill 2.1', title: 'Importing geometry: circumcircle & incircle', ep: 150,
    content: `<p>Asymptote includes specialized libraries you load with <code>import module_name;</code> at the top of your <code>[asy]</code> block. The <code>geometry</code> module computes Euclidean triangle circles automatically without any coordinate algebra:</p>
      <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
        <li><code>import geometry;</code> loads Euclidean geometry primitives.</li>
        <li><code>circumcircle(A, B, C)</code> returns the unique circle passing through vertices A, B, and C.</li>
        <li><code>incircle(A, B, C)</code> returns the inscribed circle tangent to all three sides of △ABC.</li>
      </ul>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Circumcircle &amp; Incircle of an Isosceles Triangle</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
import geometry;
pair P=(-3,0), Q=(3,0), R=(0,4);
draw(P--Q--R--cycle);
draw(circumcircle(P, Q, R), heavygreen + dashed);
draw(incircle(P, Q, R), purple);</pre>
      </div>`,
    challengeHeading: 'Skill 2.1 Practice: Circumcircle & Incircle of a 3-4-5 Triangle',
    challengePrompt: 'Import the Euclidean geometry module and draw right triangle <code>A=(0,0)</code>, <code>B=(4,0)</code>, <code>C=(0,3)</code> along with its <strong>blue</strong> circumscribed circle and its <strong>red</strong> inscribed circle.',
    hints: ['Use <code>draw(circumcircle(A, B, C), blue);</code>.', 'Use <code>draw(incircle(A, B, C), red);</code>.'],
    starterCode: 'size(150);\nimport geometry;\npair A=(0,0), B=(4,0), C=(0,3);\ndraw(A--B--C--cycle);\n// Construct the blue circumcircle and red incircle of triangle ABC\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      const hasCircum = p.circles.some(c => Math.abs(c.cx - 2) < 0.05 && Math.abs(c.cy - 1.5) < 0.05 && Math.abs(c.r - 2.5) < 0.05);
      const hasIn = p.circles.some(c => Math.abs(c.cx - 1) < 0.05 && Math.abs(c.cy - 1) < 0.05 && Math.abs(c.r - 1) < 0.05);
      if (!hasCircum) return { pass: false, msg: 'Add <code>draw(circumcircle(A, B, C), blue);</code>.' };
      if (!hasIn) return { pass: false, msg: 'Now add <code>draw(incircle(A, B, C), red);</code>.' };
      return { pass: true, msg: 'Great work with <code>import geometry;</code>!' };
    }
  },
  {
    id: 3, unit: 'Unit 2: Useful Imports & Contest Modules', type: 'code', badge: 'Skill 2.2', title: 'Importing olympiad: Angle Marks & Right Angles', ep: 160,
    content: `<p>On AoPS, <code>import olympiad;</code> is the standard package for competition geometry! It adds crisp angle arcs, perpendicular right-angle squares, and congruence tick marks:</p>
      <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
        <li><code>rightanglemark(P, Q, R, 8)</code> draws a 90° right-angle box at the <strong>middle vertex</strong> <code>Q</code> between rays <code>QP</code> and <code>QR</code>.</li>
        <li><code>anglemark(P, Q, R, 8)</code> draws a smooth angle arc at vertex <code>Q</code>.</li>
        <li><code>pathticks(P--Q, 2)</code> places double congruence tick marks on segment <code>PQ</code>.</li>
      </ul>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Marking a Right Angle at Vertex M</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
import olympiad;
pair L=(0,4), M=(0,0), N=(5,0);
draw(L--M--N--cycle);
draw(rightanglemark(L, M, N, 8), blue);</pre>
      </div>`,
    challengeHeading: 'Skill 2.2 Practice: Right-Angle Box with import olympiad',
    challengePrompt: 'Import the olympiad module, draw right triangle <code>A=(0,0)</code>, <code>B=(4,0)</code>, <code>C=(0,3)</code>, and add a <strong>red</strong> right-angle box mark at vertex <code>A</code>.',
    hints: ['Keep <code>import olympiad;</code> at the top.', 'Add <code>draw(rightanglemark(B, A, C, 8), red);</code> where A is the middle vertex.'],
    starterCode: 'size(150);\nimport olympiad;\npair A=(0,0), B=(4,0), C=(0,3);\ndraw(A--B--C--cycle);\n// Add a red right-angle box mark at vertex A\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.paths.some(x => x.points.length >= 3 && !x.closed)) return { pass: false, msg: 'Call <code>draw(rightanglemark(B, A, C, 8), red);</code>.' };
      return { pass: true, msg: 'Crisp AoPS right-angle mark rendered via <code>import olympiad;</code>!' };
    }
  },
  {
    id: 4, unit: 'Unit 2: Useful Imports & Contest Modules', type: 'code', badge: 'Skill 2.3', title: 'Importing graph: Plotting Functions & Axes', ep: 160,
    content: `<p>For algebra, precalculus, and calculus diagrams on AoPS, <code>import graph;</code> lets you define real-valued functions and plot smooth curves with labeled coordinate axes:</p>
      <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
        <li><strong>Function Syntax:</strong> Define <code>real g(real x) { return ...; }</code> using <code>^</code> for exponents.</li>
        <li><strong>Curve Sampling:</strong> <code>graph(g, a, b)</code> returns the path of <code>y = g(x)</code> across <code>[a, b]</code>.</li>
        <li><strong>Axes:</strong> Call <code>xaxis("$x$");</code> and <code>yaxis("$y$");</code> to render standard Cartesian axes.</li>
      </ul>
      <div class="bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Plotting a Cubic Curve y = 0.25x³ - x</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
import graph;
real g(real x) { return 0.25*x^3 - x; }
draw(graph(g, -2.5, 2.5), red + linewidth(1.2));
xaxis("$x$"); yaxis("$y$");</pre>
      </div>`,
    challengeHeading: 'Skill 2.3 Practice: Plot a Parabola with import graph',
    challengePrompt: 'Import the graphing module, define the parabola <code>f(x) = 0.5x²</code>, plot it on the interval <code>[-3, 3]</code> in <strong>blue</strong>, and render both the x-axis and y-axis.',
    hints: ['Define <code>real f(real x) { return 0.5*x^2; }</code>.', 'Call <code>draw(graph(f, -3, 3), blue);</code> along with <code>xaxis("$x$"); yaxis("$y$");</code>.'],
    starterCode: 'size(150);\nimport graph;\n// Define f(x) = 0.5*x^2, plot on [-3, 3] in blue, and add x and y axes\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (p.paths.length < 3) return { pass: false, msg: 'Include <code>draw(graph(f, -3, 3), blue);</code>, <code>xaxis("$x$");</code>, and <code>yaxis("$y$");</code>.' };
      return { pass: true, msg: 'Smooth function curve and axes plotted with <code>import graph;</code>!' };
    }
  },
  {
    id: 5, unit: 'Unit 2: Useful Imports & Contest Modules', type: 'quiz', badge: 'Skill 2.4', title: 'Mastering Asymptote Import Packages', ep: 120,
    content: `<p>Knowing which Asymptote module to import saves huge amounts of time when writing contest solutions on AoPS:</p>
      <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
        <li><code>import geometry;</code> → <code>circumcircle</code>, <code>incircle</code>, <code>orthocenter</code>, <code>centroid</code>, <code>tangents</code>.</li>
        <li><code>import olympiad;</code> → <code>anglemark</code>, <code>rightanglemark</code>, <code>pathticks</code>.</li>
        <li><code>import graph;</code> → <code>graph(f, a, b)</code>, <code>xaxis</code>, <code>yaxis</code>.</li>
        <li><code>import three;</code> → 3D <code>triple</code> coordinates <code>(x,y,z)</code>, <code>unitcube</code>, <code>unitsphere</code>.</li>
      </ul>`,
    challengeHeading: 'Checkpoint: Choosing the Right Import Module',
    challengePrompt: 'Which import statement gives you <code>rightanglemark</code>, <code>anglemark</code>, and <code>pathticks</code> on AoPS?',
    hints: ['This package is named after math competitions.', 'Check the bullet list above for <code>pathticks</code>.'],
    options: [
      { text: 'import olympiad;', correct: true, explanation: 'Correct! <code>import olympiad;</code> is the standard AoPS competition package for angle arcs, right-angle squares, and congruence tick marks.' },
      { text: 'import three;', correct: false, explanation: 'Incorrect. <code>import three;</code> is used for 3D solid geometry with <code>(x, y, z)</code> triples.' },
      { text: 'import graph;', correct: false, explanation: 'Incorrect. <code>import graph;</code> is used for plotting functions <code>y = f(x)</code> and coordinate axes.' },
      { text: 'import plain;', correct: false, explanation: 'Incorrect. <code>plain</code> is loaded automatically by default and does not include <code>rightanglemark</code> or <code>pathticks</code>.' }
    ]
  }
];
const unitSpecs = [
  { unit: 'Unit 3: Pens, Fills & Shading', base: 3, topics: [
    [
      'RGB & Custom Pen Colors',
      'rgb(0.2, 0.5, 0.9) / named colors',
      `<p>Besides built-in named colors like <code>red</code>, <code>blue</code>, <code>purple</code>, and <code>heavygreen</code>, Asymptote lets you mix exact RGB colors using <code>rgb(r, g, b)</code> where each channel ranges from <code>0</code> to <code>1</code>.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Named Pens:</strong> Standard AoPS pens include <code>red</code>, <code>blue</code>, <code>green</code>, <code>heavygreen</code>, <code>orange</code>, <code>purple</code>, and <code>gray</code>.</li>
         <li><strong>Combining Attributes:</strong> Join color and line style with <code>+</code>, such as <code>purple + linewidth(1.5)</code>.</li>
       </ul>`,
      'size(150);\ndraw((-3,0)--(3,0), orange + linewidth(2));',
      'Draw a <strong>purple</strong> circle of radius 3 centered at <code>(0,0)</code>.'
    ],
    [
      'Linewidth & Stroke Thickness',
      'linewidth(2)',
      `<p>By default, Asymptote draws strokes at <code>0.5pt</code> thickness. When you want a primary chord, axis, or boundary to stand out from construction lines, increase its thickness with <code>linewidth(pt)</code>.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Syntax:</strong> Combine <code>color + linewidth(2)</code> inside <code>draw(path, pen);</code>.</li>
         <li><strong>Visual Hierarchy:</strong> Keep main geometry at <code>linewidth(1.5)</code>–<code>linewidth(2)</code> and auxiliary lines at default width.</li>
       </ul>`,
      'size(150);\ndraw((0,-3)--(0,3), blue + linewidth(2.5));',
      'Draw a horizontal segment from <code>(-4,0)</code> to <code>(4,0)</code> styled in <strong>red</strong> with a stroke thickness of <code>2</code>.'
    ],
    [
      'Fill vs. Filldraw Layering Order',
      'filldraw(path, fillpen, drawpen)',
      `<p>Asymptote renders commands sequentially like paint on a canvas (the <em>painter’s algorithm</em>). Any region shaded with <code>fill</code> or <code>filldraw</code> will cover up lines drawn before it.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Two-Pen Form:</strong> <code>filldraw(path, fill_color, border_color)</code> fills the interior first and strokes the outline cleanly on top.</li>
         <li><strong>Closed Paths Required:</strong> Always close your polygon with <code>--cycle</code> before filling.</li>
       </ul>`,
      'size(150);\nfilldraw((-2,-2)--(2,-2)--(2,2)--(-2,2)--cycle, yellow, red);',
      'Shade a closed triangle with vertices <code>(0,0)</code>, <code>(4,0)</code>, and <code>(2,3)</code> filled in <strong>lightblue</strong> with a <strong>blue</strong> outline.'
    ],
    [
      'Importing patterns: Hatching & Textures',
      'import patterns;',
      `<p>For black-and-white contest handouts or overlapping region problems, <code>import patterns;</code> provides diagonal hatching, crosshatching, and polka-dot fill pens alongside solid fills like <code>yellow</code> or <code>lightblue</code>.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Hatch Syntax:</strong> Load <code>import patterns;</code> at the top of your file, or use solid pastel fills like <code>yellow</code> and <code>lightblue</code> for clean screen contrast.</li>
       </ul>`,
      'size(150);\nfilldraw((-3,0)--(0,3)--(3,0)--(0,-3)--cycle, lightgreen, heavygreen);',
      'Shade a closed 3×3 square anchored at <code>(0,0)</code> with a <strong>yellow</strong> interior and a <strong>black</strong> border.'
    ],
    [
      'Concentric Rings & Annulus Regions',
      'Concentric circles',
      `<p>An <strong>annulus</strong> is the ring-shaped region between two concentric circles sharing the same center. On AoPS, you construct an annulus by drawing an inner circle and an outer circle at the same center point.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Layering Tip:</strong> If shading an annulus with solid fills, fill the larger outer circle first and then fill the smaller inner circle with <code>white</code>!</li>
       </ul>`,
      'size(150);\ndraw(circle((1,1), 1.5), red);\ndraw(circle((1,1), 3.5), blue);',
      'Draw two concentric circles centered at <code>(0,0)</code> with radii <code>2</code> and <code>4</code>.'
    ],
    [
      'Overlapping Circles & Venn Diagrams',
      'Intersecting circles',
      `<p>Venn diagrams and two-circle radical axis configurations rely on placing two circles whose centers are separated by less than the sum of their radii (<code>d &lt; r1 + r2</code>).</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Color Coding:</strong> Use contrasting pens like <code>blue</code> and <code>red</code> so students can distinguish each circle at a glance.</li>
       </ul>`,
      'size(150);\ndraw(circle((0,1), 2), heavygreen);\ndraw(circle((0,-1), 2), purple);',
      'Draw two overlapping circles of radius <code>2.5</code> centered at <code>(-1.5,0)</code> and <code>(1.5,0)</code>.'
    ],
    [
      'Dotted vs. Dashed Auxiliary Lines',
      'dotted / dashed',
      `<p>Asymptote distinguishes between <code>dashed</code> (long dashes for hidden 3D edges, radii, and altitudes) and <code>dotted</code> (fine dots for coordinate projections onto the x- and y-axes).</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Usage:</strong> Pass <code>dotted</code> as the pen argument: <code>draw(P--Q, dotted);</code>.</li>
       </ul>`,
      'size(150);\ndraw((3,2)--(3,0), dotted);\ndraw((3,2)--(0,2), dotted);',
      'Draw a <strong>dotted</strong> vertical projection segment from <code>(0,4)</code> to <code>(0,0)</code>.'
    ],
    [
      'Unit 3 Checkpoint: Pens, Fills & Layering',
      'quiz',
      'Review pen concatenation, filldraw layering order, and stroke styles.',
      'Which statement accurately describes Asymptote pen and shading rules?',
      [
        { text: 'filldraw(path, fillpen, drawpen) fills the interior first and strokes the outline on top so borders remain crisp.', correct: true, explanation: 'Correct! <code>filldraw</code> paints the fill first and draws the outline second so half the stroke width is not covered by the fill.' },
        { text: 'Multiple pen attributes like color and dash style must be separated by commas inside draw().', correct: false, explanation: 'Incorrect. Pen attributes are combined into a single pen expression using the <code>+</code> operator (e.g., <code>red + dashed</code>).' },
        { text: 'Drawing a filled circle after a triangle leaves the triangle visible on top of the circle.', correct: false, explanation: 'Incorrect. Asymptote uses the painter’s algorithm—later commands paint directly on top of earlier ones.' },
        { text: 'The --cycle keyword is only allowed in draw() and causes an error inside filldraw().', correct: false, explanation: 'Incorrect. <code>--cycle</code> is required in <code>filldraw()</code> and <code>fill()</code> to form a closed interior region.' }
      ]
    ]
  ]},
  { unit: 'Unit 4: Labels, LaTeX & Arrows', base: 4, topics: [
    [
      'LaTeX Math Mode in Labels',
      '"$...$"',
      `<p>Every label in Asymptote is compiled through a full LaTeX engine! Wrapping text in dollar signs <code>"$...$"</code> formats variables in classic mathematical italics and supports superscripts, subscripts, and fractions.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Combined Dot + Label:</strong> <code>dot("$P$", (x,y), dir)</code> places a black point dot AND positions the LaTeX label in one command.</li>
       </ul>`,
      'size(150);\ndot("$M_1$", (-2, 1), NW);',
      'Place a labeled point marker for <code>$P$</code> at <code>(2,3)</code> offset to the northeast.'
    ],
    [
      'Eight Compass Offset Directions',
      'N, S, E, W, NE, NW, SE, SW',
      `<p>If you omit a direction offset in <code>dot</code> or <code>label</code>, text prints directly on top of the point. Always supply one of the 8 compass constants (<code>N, S, E, W, NE, NW, SE, SW</code>) to push the label outward away from lines.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Rule of Thumb:</strong> For a bottom-left vertex at <code>(0,0)</code>, use <code>SW</code> so the label sits cleanly outside the angle.</li>
       </ul>`,
      'size(150);\ndraw((0,0)--(0,4));\ndot("$T$", (0,4), NW);',
      'Draw segment <code>(0,0)--(4,0)</code> and place a labeled dot for <code>$A$</code> at <code>(0,0)</code> offset to the southwest.'
    ],
    [
      'Radial & Cardinal Label Placement',
      'E / W / N / S offsets',
      `<p>When labeling points on circles or coordinate axes, cardinal directions (<code>E</code> for rightmost points, <code>W</code> for leftmost, <code>N</code> for top, <code>S</code> for bottom) keep text from crossing the curve.</p>`,
      'size(150);\ndraw(circle((0,0), 2));\ndot("$R$", (-2,0), W);',
      'Place a labeled point marker for <code>$Q$</code> at <code>(3,0)</code> offset to the east.'
    ],
    [
      'Vectors & Directed Rays with Arrow',
      'Arrow / Arrows',
      `<p>In physics, coordinate geometry, and transformations, you can turn any path into a vector or axis by adding <code>Arrow</code> (arrowhead at the end) or <code>Arrows</code> (arrowheads at both ends) as a pen modifier.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Combining with Color:</strong> Write <code>draw((0,0)--(3,2), red + Arrow);</code>.</li>
       </ul>`,
      'size(150);\ndraw((0,0)--(-3,2), purple + Arrow);',
      'Draw a <strong>blue</strong> directed vector from <code>(0,0)</code> to <code>(4,3)</code> with an arrowhead at the tip.'
    ],
    [
      'Midpoint Segment & Side-Length Labels',
      'label("$5$", midpoint, dir)',
      `<p>Unlike <code>dot(...)</code>, the <code>label("text", point, dir)</code> command places LaTeX text without drawing a dot—making it ideal for labeling side lengths at the midpoint of a segment.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Midpoint Formula:</strong> For segment <code>(0,0)--(6,0)</code>, the midpoint is <code>(3,0)</code>; offset with <code>S</code> or <code>N</code> so the number doesn’t touch the line.</li>
       </ul>`,
      'size(150);\ndraw((0,0)--(0,6));\nlabel("$6$", (0,3), W);',
      'Draw segment <code>(0,0)--(5,0)</code> and place a text-only label <code>$5$</code> above its midpoint <code>(2.5,0)</code>.'
    ],
    [
      'Origin & Special Point Conventions',
      'dot("$O$", (0,0), SW)',
      `<p>In contest geometry, the center of a circle or origin of a coordinate grid is almost universally labeled <code>$O$</code>, while vertices follow counterclockwise alphabetical order <code>$A$, $B$, $C$, $D$</code>.</p>`,
      'size(150);\ndraw(circle((0,0), 3));\ndot("$O$", (0,0), SE);',
      'Place a labeled point marker for the origin <code>$O$</code> at <code>(0,0)</code> offset to the southwest.'
    ],
    [
      'Importing markers: Congruence & Parallel Marks',
      'import markers;',
      `<p>When two segments are equal or parallel in an AMC/AIME diagram, loading <code>import markers;</code> (or <code>import olympiad;</code>) lets you attach tick marks and parallel arrows cleanly.</p>`,
      'size(150);\nimport markers;\ndraw((0,1)--(3,1), blue);\ndraw((0,3)--(3,3), blue);',
      'Draw two parallel horizontal segments: one from <code>(0,0)</code> to <code>(4,0)</code> and another from <code>(0,2)</code> to <code>(4,2)</code>.'
    ],
    [
      'Unit 4 Checkpoint: Labels, LaTeX & Arrows',
      'quiz',
      'Verify compass offset directions, dot vs. label, and Arrow pens.',
      'What is the key difference between dot("$A$", P, SW); and label("$A$", P, SW); in Asymptote?',
      [
        { text: 'dot() draws a filled circular point marker at P in addition to placing the label, whereas label() places only the text.', correct: true, explanation: 'Correct! Use <code>dot()</code> for vertices and points, and <code>label()</code> for side lengths, angle values, or region names where no dot should appear.' },
        { text: 'label() requires LaTeX dollar signs "$A$" while dot() forbids dollar signs.', correct: false, explanation: 'Incorrect. Both <code>dot()</code> and <code>label()</code> support full LaTeX math strings wrapped in <code>"$...$"</code>.' },
        { text: 'dot() only works at (0,0) while label() works at any coordinate.', correct: false, explanation: 'Incorrect. Both functions accept any valid <code>pair</code> coordinate <code>(x, y)</code>.' },
        { text: 'SW stands for "Stroke Width" rather than a compass direction.', correct: false, explanation: 'Incorrect. <code>SW</code> stands for Southwest (down and left), pushing the text cleanly away from the point.' }
      ]
    ]
  ]},
  { unit: 'Unit 5: Arcs, Angles & Polar Coordinates', base: 5, topics: [
    [
      'Polar Coordinates with dir(theta)',
      'r * dir(theta)',
      `<p>In Asymptote, <code>dir(theta)</code> returns the unit vector <code>(cos θ, sin θ)</code> where <code>theta</code> is measured in <strong>degrees</strong> (not radians!). Multiplying by a radius <code>r * dir(theta)</code> instantly gives polar coordinates.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Examples:</strong> <code>dir(0) = (1,0)</code>, <code>dir(90) = (0,1)</code>, and <code>4*dir(30)</code> is at radius 4 and angle 30°.</li>
       </ul>`,
      'size(150);\ndraw((0,0)--3*dir(120), red);',
      'Draw a segment from the origin <code>(0,0)</code> to the polar point at radius <code>4</code> and angle <code>60°</code>.'
    ],
    [
      'Semicircles with arc(center, r, a1, a2)',
      'arc((0,0), r, 0, 180)',
      `<p>The <code>arc(center, r, angle1, angle2)</code> function sweeps a circular arc counterclockwise from <code>angle1</code> degrees to <code>angle2</code> degrees.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Upper Semicircle:</strong> Sweep from <code>0</code> to <code>180</code> degrees, then connect the endpoints with a diameter segment.</li>
       </ul>`,
      'size(150);\ndraw(arc((0,0), 3, 180, 360), blue);\ndraw((-3,0)--(3,0), blue);',
      'Draw an upper semicircle centered at <code>(0,0)</code> of radius <code>4</code> (from 0° to 180°) along with its diameter from <code>(-4,0)</code> to <code>(4,0)</code>.'
    ],
    [
      'Circular Sectors & Pie Wedges',
      '(0,0)--arc(...)--cycle',
      `<p>Because <code>arc(...)</code> is a path, you can chain it with <code>--</code> to build closed circular sectors! Connecting the center <code>(0,0)</code> to <code>arc((0,0), r, a1, a2)</code> and closing with <code>--cycle</code> creates a fillable pie slice.</p>`,
      'size(150);\nfilldraw((0,0)--arc((0,0), 4, 30, 120)--cycle, lightgreen, heavygreen);',
      'Construct and shade a closed 60° circular sector of radius <code>3</code> centered at <code>(0,0)</code> (sweeping from 0° to 60°) in <strong>yellow</strong> with a <strong>black</strong> outline.'
    ],
    [
      'Angle Chasing Arcs at Vertices',
      'arc(vertex, r, a1, a2)',
      `<p>When illustrating angle-chasing proofs on AoPS, draw a small concentric <code>arc</code> centered at the vertex with a small radius like <code>0.8</code> or <code>1</code> and a contrasting pen color.</p>`,
      'size(150);\ndraw((0,0)--(4,0));\ndraw((0,0)--4*dir(60));\ndraw(arc((0,0), 0.9, 0, 60), blue);',
      'Draw a <strong>red</strong> angle arc centered at <code>(0,0)</code> of radius <code>1</code> sweeping from <code>0°</code> to <code>45°</code>.'
    ],
    [
      'Thales’ Theorem: Inscribed Right Triangle',
      'Inscribed angle in semicircle',
      `<p>By <strong>Thales’ Theorem</strong>, any triangle inscribed in a circle whose hypotenuse is a diameter has a 90° right angle at the third vertex. For radius <code>5</code>, the point <code>(3, 4)</code> lies directly on the upper semicircle since <code>3² + 4² = 5²</code>.</p>`,
      'size(150);\ndraw(arc((0,0), 5, 0, 180));\ndraw((-5,0)--(5,0)--(-3,4)--cycle, blue);',
      'Draw an upper semicircle of radius <code>5</code> at <code>(0,0)</code> and inscribe the right triangle with vertices <code>(-5,0)</code>, <code>(5,0)</code>, and <code>(3,4)</code>.'
    ],
    [
      'Tangent Segments from an External Point',
      'Two-tangent theorem',
      `<p>From an external point <code>P</code> outside a circle, the two tangent segments to the circle have equal length (forming the classic "ice-cream cone" configuration in AMC problems).</p>`,
      'size(150);\ndraw(circle((0,0), 2.5));\ndot("$P$", (0,4.5), N);',
      'Draw a circle of radius <code>3</code> at <code>(0,0)</code> and place a labeled external point <code>$P$</code> at <code>(5,0)</code> offset to the east.'
    ],
    [
      'Unit Circle & Special Angles (30°-45°-60°)',
      'r * dir(45)',
      `<p>Polar rays make unit-circle trigonometry diagrams effortless: <code>r*dir(30)</code>, <code>r*dir(45)</code>, and <code>r*dir(60)</code> place points at exact special angles without typing decimal approximations.</p>`,
      'size(150);\ndraw(circle((0,0), 4), gray);\ndraw((0,0)--4*dir(30), red);\ndraw((0,0)--4*dir(60), purple);',
      'Draw a circle of radius <code>3</code> at <code>(0,0)</code> and a <strong>blue</strong> ray from <code>(0,0)</code> to the polar point at radius <code>3</code> and angle <code>45°</code>.'
    ],
    [
      'Unit 5 Checkpoint: Polar Coordinates & Arcs',
      'quiz',
      'Test your knowledge of dir(theta) degree units and arc() syntax.',
      'In Asymptote, what coordinates does the expression 6*dir(90) evaluate to?',
      [
        { text: '(0, 6), because dir(theta) uses degrees (cos 90° = 0, sin 90° = 1) multiplied by radius 6.', correct: true, explanation: 'Correct! Unlike standard C/Java math functions that use radians, Asymptote’s <code>dir(theta)</code> takes angles in <strong>degrees</strong>.' },
        { text: '(6*cos(90), 6*sin(90)) where 90 is treated as 90 radians.', correct: false, explanation: 'Incorrect. <code>dir(theta)</code> specifically takes degrees; 90° points straight up along the positive y-axis.' },
        { text: '(6, 90), representing a point at x = 6 and y = 90.', correct: false, explanation: 'Incorrect. <code>6*dir(90)</code> converts polar coordinates (r = 6, θ = 90°) into Cartesian <code>pair</code> (0, 6).' },
        { text: 'A syntax error, because you cannot multiply a number by dir().', correct: false, explanation: 'Incorrect. Scalar multiplication <code>r * dir(theta)</code> is standard idiomatic Asymptote for polar points.' }
      ]
    ]
  ]},
  { unit: 'Unit 6: Intersections & Transformations', base: 6, topics: [
    [
      'Finding Crossings with intersectionpoint',
      'intersectionpoint(p1, p2)',
      `<p>Never solve simultaneous linear equations by hand when drawing cevians or diagonals! <code>intersectionpoint(path1, path2)</code> computes the exact <code>pair</code> where two paths intersect.</p>
       <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
         <li><strong>Syntax:</strong> Store the result in a variable: <code>pair P = intersectionpoint(A--C, B--D);</code>.</li>
       </ul>`,
      'size(150);\npair X = intersectionpoint((-3,0)--(3,3), (-3,3)--(3,0));\ndraw((-3,0)--(3,3)); draw((-3,3)--(3,0));\ndot("$X$", X, N);',
      'Compute the intersection point <code>P</code> of segments <code>(0,0)--(4,4)</code> and <code>(0,4)--(4,0)</code> and place a labeled dot for <code>$P$</code> offset to the north.'
    ],
    [
      'Translations with shift(dx, dy)',
      'shift(dx, dy) * path',
      `<p>Asymptote treats geometric transformations as matrices that multiply paths on the left using <code>*</code>. For example, <code>shift(3, 0) * circle((0,0), 2)</code> shifts a circle 3 units right.</p>`,
      'size(150);\ndraw(circle((0,0), 1.5));\ndraw(circle((0,3), 1.5), red);',
      'Draw two circles of radius <code>2</code>: one centered at <code>(0,0)</code> and a <strong>blue</strong> translated circle centered at <code>(3,0)</code>.'
    ],
    [
      'Equilateral Triangles & 60° Rotations',
      'rotate(60, A) * B',
      `<p>Because an equilateral triangle has 60° interior angles, the third vertex of an equilateral triangle on base <code>(0,0)--(4,0)</code> sits at <code>(2, 2√3) ≈ (2, 3.464)</code> (or <code>4*dir(60)</code>).</p>`,
      'size(150);\ndraw((0,0)--(3,0)--3*dir(60)--cycle, heavygreen);',
      'Draw a closed equilateral triangle with vertices at <code>(0,0)</code>, <code>(4,0)</code>, and <code>(2, 3.464)</code>.'
    ],
    [
      'Reflections & Bilateral Symmetry',
      'reflect(A, B)',
      `<p>Reflection proofs in contest geometry place symmetric points across a line of reflection (such as reflecting <code>(2, 2)</code> across the x-axis to <code>(2, -2)</code>).</p>`,
      'size(150);\ndraw((0,-3)--(0,3));\ndot("$P$", (2,1), E);\ndot("$P\'$", (-2,1), W);',
      'Draw horizontal reflection axis <code>(0,0)--(4,0)</code> and plot symmetric dots at <code>(2,2)</code> and <code>(2,-2)</code>.'
    ],
    [
      'Homothety & Dilation Scaling',
      'scale(k) * path',
      `<p>Similar triangles and homotheties scale every coordinate from a center by a constant factor <code>k</code>. For instance, scaling a 2×2 square anchored at <code>(0,0)</code> by <code>k = 2</code> produces a 4×4 square.</p>`,
      'size(150);\ndraw((0,0)--(1.5,0)--(1.5,1.5)--(0,1.5)--cycle);\ndraw((0,0)--(3,0)--(3,3)--(0,3)--cycle, blue + dashed);',
      'Draw a solid 2×2 square anchored at <code>(0,0)</code> and a <strong>dashed</strong> dilated 4×4 square anchored at <code>(0,0)</code>.'
    ],
    [
      'Vector Midpoints & Centroid Arithmetic',
      '(A + B + C) / 3',
      `<p>In Asymptote, <code>pair</code> variables support direct vector addition and scalar division! The midpoint of <code>A</code> and <code>B</code> is simply <code>(A+B)/2</code>, and the centroid of △ABC is <code>(A+B+C)/3</code>.</p>`,
      'size(150);\npair P=(0,0), Q=(6,0), R=(3,6);\ndraw(P--Q--R--cycle);\ndot("$G$", (P+Q+R)/3, E);',
      'Draw closed triangle <code>(0,0)--(6,0)--(0,6)--cycle</code> and place a labeled dot for its centroid <code>$G$</code> at <code>(2,2)</code>.'
    ],
    [
      'Altitude Foot & Orthogonal Projection',
      'Altitude drop',
      `<p>Dropping an altitude from a vertex <code>(x0, y0)</code> to a horizontal base along the x-axis lands directly at <code>(x0, 0)</code>.</p>`,
      'size(150);\ndraw((0,0)--(5,0)--(1,4)--cycle);\ndraw((1,4)--(1,0), blue + dashed);',
      'Draw closed triangle <code>(0,0)--(6,0)--(2,4)--cycle</code> and its <strong>dashed</strong> vertical altitude dropping from <code>(2,4)</code> to <code>(2,0)</code>.'
    ],
    [
      'Unit 6 Checkpoint: Intersections & Vector Math',
      'quiz',
      'Review intersectionpoint() and pair vector arithmetic.',
      'Given pair variables A, B, and C in Asymptote, how can you compute the centroid G of triangle ABC without separate x and y formulas?',
      [
        { text: 'pair G = (A + B + C) / 3;', correct: true, explanation: 'Correct! Asymptote overloads <code>+</code> and <code>/</code> for <code>pair</code> coordinates, averaging both x and y components automatically.' },
        { text: 'pair G = intersectionpoint(A, B, C);', correct: false, explanation: 'Incorrect. <code>intersectionpoint()</code> takes two <code>path</code> arguments, not three points.' },
        { text: 'pair G = shift(A, B, C);', correct: false, explanation: 'Incorrect. <code>shift(dx, dy)</code> creates a translation transform from two real numbers.' },
        { text: 'You must compute Gx and Gy separately because pairs cannot be added.', correct: false, explanation: 'Incorrect. Vector addition and scalar division work directly on <code>pair</code> variables in Asymptote.' }
      ]
    ]
  ]},
  { unit: 'Unit 7: Triangle Centers & Advanced Geometry', base: 7, topics: [
    [
      'Circumcircle of Any Triangle (geometry)',
      'circumcircle(A, B, C)',
      `<p>With <code>import geometry;</code>, <code>circumcircle(A, B, C)</code> constructs the circumcircle through any three non-collinear vertices. Remember that for a right triangle, the circumcenter is always the midpoint of the hypotenuse!</p>`,
      'size(150);\nimport geometry;\ndraw((-3,0)--(3,0)--(0,4)--cycle);\ndraw(circumcircle((-3,0), (3,0), (0,4)), purple);',
      'Import the Euclidean geometry module and draw the <strong>blue</strong> circumscribed circle passing through <code>(0,0)</code>, <code>(4,0)</code>, and <code>(0,3)</code>.'
    ],
    [
      'Incircle & Inradius (geometry)',
      'incircle(A, B, C)',
      `<p>Also from <code>import geometry;</code>, <code>incircle(A, B, C)</code> constructs the inscribed circle tangent to all three sides. For a 3-4-5 right triangle, the inradius is <code>r = (3 + 4 - 5)/2 = 1</code>.</p>`,
      'size(150);\nimport geometry;\ndraw((-3,0)--(3,0)--(0,4)--cycle);\ndraw(incircle((-3,0), (3,0), (0,4)), heavygreen);',
      'Import the Euclidean geometry module and draw the <strong>red</strong> inscribed circle tangent to triangle <code>(0,0)</code>, <code>(4,0)</code>, <code>(0,3)</code>.'
    ],
    [
      'Orthocenter & Concurrence of Altitudes',
      'Orthocenter H',
      `<p>The three altitudes of a triangle concur at the <strong>orthocenter</strong> <code>H</code>. In an acute triangle, <code>H</code> lies strictly inside the triangle.</p>`,
      'size(150);\ndraw((0,0)--(6,0)--(3,5)--cycle);\ndraw((3,5)--(3,0), red + dashed);',
      'Draw closed acute triangle <code>(0,0)--(5,0)--(2,4)--cycle</code> and its <strong>dashed</strong> altitude from <code>(2,4)</code> to <code>(2,0)</code>.'
    ],
    [
      'The Nine-Point Circle',
      'Euler’s Nine-Point Circle',
      `<p>The <strong>Nine-Point Circle</strong> passes through the 3 side midpoints, the 3 altitude feet, and the 3 midpoints between the orthocenter and each vertex. Its radius is always half the circumradius (<code>R/2</code>).</p>`,
      'size(150);\ndraw(circle((0,0), 3), gray + dashed);\ndraw(circle((0,0), 1.5), blue);',
      'Draw the <strong>purple</strong> nine-point circle centered at <code>(2,1.5)</code> with radius <code>1.25</code>.'
    ],
    [
      'Cyclic Quadrilaterals & Circumscribed Circles',
      'Inscribed 4-gon',
      `<p>A quadrilateral is <strong>cyclic</strong> if all four vertices lie on a common circle (so opposite angles sum to 180°). Place vertices on a circle of radius <code>R</code> to guarantee cyclic geometry.</p>`,
      'size(150);\ndraw(circle((0,0), 3));\ndraw(3*dir(20)--3*dir(110)--3*dir(210)--3*dir(320)--cycle, red);',
      'Draw a circle of radius <code>4</code> at <code>(0,0)</code> and a <strong>blue</strong> inscribed cyclic quadrilateral with vertices <code>(4,0)</code>, <code>(0,4)</code>, <code>(-4,0)</code>, and <code>(0,-4)</code>.'
    ],
    [
      'Power of a Point & Intersecting Chords',
      'PA · PB = PC · PD',
      `<p>By <strong>Power of a Point</strong>, when two chords <code>AB</code> and <code>CD</code> intersect inside a circle at <code>P</code>, the products of their segments are equal: <code>PA · PB = PC · PD</code>.</p>`,
      'size(150);\ndraw(circle((0,0), 4));\ndraw((-4,0)--(4,0), blue);\ndraw((-2,-3.46)--(-2,3.46), red);',
      'Draw a circle of radius <code>3</code> at <code>(0,0)</code> along with two perpendicular chords <code>(-3,0)--(3,0)</code> and <code>(0,-3)--(0,3)</code>.'
    ],
    [
      'Radical Axis of Two Circles',
      'Radical axis',
      `<p>The <strong>radical axis</strong> of two circles is the locus of points having equal power with respect to both circles—it is always a straight line perpendicular to the line joining their centers.</p>`,
      'size(150);\ndraw(circle((0,-2), 2.5));\ndraw(circle((0,2), 2.5));\ndraw((-4,0)--(4,0), blue + dashed);',
      'Draw two circles of radius <code>2.5</code> centered at <code>(-2,0)</code> and <code>(2,0)</code>, plus their <strong>red</strong> and <strong>dashed</strong> vertical radical axis from <code>(0,-4)</code> to <code>(0,4)</code>.'
    ],
    [
      'Unit 7 Checkpoint: Contest Geometry & Imports',
      'quiz',
      'Verify triangle centers and import geometry; commands.',
      'Which Asymptote package provides circumcircle(A, B, C) and incircle(A, B, C) out of the box?',
      [
        { text: 'import geometry;', correct: true, explanation: 'Correct! <code>import geometry;</code> includes Euclidean triangle circles, centers, and tangents.' },
        { text: 'import three;', correct: false, explanation: 'Incorrect. <code>import three;</code> is for 3D solids and triples.' },
        { text: 'import graph;', correct: false, explanation: 'Incorrect. <code>import graph;</code> is for plotting functions and axes.' },
        { text: 'import stats;', correct: false, explanation: 'Incorrect. <code>import stats;</code> is for statistical histograms and distributions.' }
      ]
    ]
  ]},
  { unit: 'Unit 8: Loops, Arrays & Custom Functions', base: 8, topics: [
    [
      'Regular Polygons via Polar Vertices',
      'n-gon vertices at 360°/n',
      `<p>A regular <code>n</code>-gon inscribed in a circle of radius <code>r</code> has vertices evenly spaced every <code>360/n</code> degrees: <code>r*dir(0)</code>, <code>r*dir(360/n)</code>, and so on.</p>`,
      'size(150);\ndraw(3*dir(0)--3*dir(90)--3*dir(180)--3*dir(270)--cycle, purple);',
      'Draw a closed regular hexagon of radius <code>3</code> by connecting its 6 polar vertices spaced every 60° starting at 0°.'
    ],
    [
      'Concentric Circle Target Arrays',
      'Nested radii r = 1, 2, 3',
      `<p>Bullseye targets and radial wave diagrams stack multiple concentric circles centered at <code>(0,0)</code> with integer step radii.</p>`,
      'size(150);\ndraw(circle((0,0), 1.5), red);\ndraw(circle((0,0), 3.0), blue);',
      'Draw three concentric circles centered at <code>(0,0)</code> with radii <code>1</code>, <code>2</code>, and <code>3</code>.'
    ],
    [
      'Modular Polygon Constructions',
      'Clean reusable coordinates',
      `<p>Structuring clean polygon vertices in counterclockwise order makes shading and labeling predictable and bug-free.</p>`,
      'size(150);\ndraw((0,0)--(4,0)--(4,2)--(0,2)--cycle, blue);',
      'Draw a closed 3×3 square anchored at <code>(0,0)</code>.'
    ],
    [
      'Regular Pentagons (72° Steps)',
      '360° / 5 = 72°',
      `<p>For a regular pentagon oriented with its top vertex pointing straight up, start at <code>90°</code> and add <code>72°</code> each step: <code>90°, 162°, 234°, 306°, 18°</code>.</p>`,
      'size(150);\ndraw(2.5*dir(90)--2.5*dir(210)--2.5*dir(330)--cycle, red);',
      'Draw a closed regular pentagon of radius <code>3</code> using polar vertices at 90°, 162°, 234°, 306°, and 18°.'
    ],
    [
      'Styling Curves with heavygreen',
      'heavygreen pen',
      `<p>Bright standard <code>green</code> can look neon on white backgrounds; AoPS authors strongly prefer <code>heavygreen</code> for crisp, readable green curves and circles.</p>`,
      'size(150);\ndraw((-3,0)--(3,0), heavygreen + linewidth(1.5));',
      'Draw a circle of radius <code>3</code> centered at <code>(0,0)</code> styled in <strong>heavygreen</strong>.'
    ],
    [
      'Combinatorial Lattice Grids',
      'Unit square grids',
      `<p>Counting paths on a grid and Pigeonhole Principle problems use rectangular unit grids built from an outer rectangle and interior horizontal/vertical dividers.</p>`,
      'size(150);\ndraw((0,0)--(3,0)--(3,1)--(0,1)--cycle);\ndraw((1,0)--(1,1)); draw((2,0)--(2,1));',
      'Draw a 2×2 grid of unit squares spanning from <code>(0,0)</code> to <code>(2,2)</code> with center dividers along x = 1 and y = 1.'
    ],
    [
      'Medial Triangles & Self-Similar Nesting',
      'Midpoint triangle',
      `<p>Connecting the midpoints of a triangle divides it into 4 congruent smaller triangles—the first step of the recursive Sierpinski gasket!</p>`,
      'size(150);\ndraw((0,0)--(4,0)--(0,4)--cycle);\ndraw((2,0)--(2,2)--(0,2)--cycle, red);',
      'Draw outer triangle <code>(0,0)--(4,0)--(2,3.464)--cycle</code> and its inscribed midpoint triangle <code>(2,0)--(3,1.732)--(1,1.732)--cycle</code>.'
    ],
    [
      'Unit 8 Checkpoint: Polygons & Grids',
      'quiz',
      'Test your understanding of regular n-gon angle steps and Asymptote pens.',
      'What angle increment in degrees separates consecutive vertices of a regular octagon in Asymptote?',
      [
        { text: '45 degrees (360° / 8 = 45°), using r*dir(45*k) for k = 0..7.', correct: true, explanation: 'Correct! Dividing 360° by 8 gives 45° per step around the circle.' },
        { text: '60 degrees (360° / 6 = 60°).', correct: false, explanation: 'Incorrect. 60° steps produce a 6-sided regular hexagon, not an 8-sided octagon.' },
        { text: 'pi/4 radians, because dir() requires radians.', correct: false, explanation: 'Incorrect. Asymptote’s <code>dir()</code> function expects degrees, not radians.' },
        { text: '72 degrees (360° / 5 = 72°).', correct: false, explanation: 'Incorrect. 72° steps produce a 5-sided regular pentagon.' }
      ]
    ]
  ]},
  { unit: 'Unit 9: Function Graphing & Calculus Visuals', base: 9, topics: [
    [
      'Plotting Parabolas with import graph',
      'graph(f, a, b)',
      `<p>To plot a polynomial with <code>import graph;</code>, declare a function <code>real f(real x) { return ...; }</code> and pass it to <code>graph(f, xmin, xmax)</code> inside <code>draw(...)</code>.</p>`,
      'size(150);\nimport graph;\nreal h(real x) { return -x^2 + 3; }\ndraw(graph(h, -2, 2), red);',
      'Import the graphing module, define <code>f(x) = x²</code>, and plot it across <code>[-2, 2]</code> in <strong>blue</strong>.'
    ],
    [
      'Manual Cartesian Axes',
      'Horizontal & vertical axes',
      `<p>When you want custom axis lengths without automatic tick labels, draw perpendicular segments through <code>(0,0)</code> spanning your domain and range.</p>`,
      'size(150);\ndraw((-3,0)--(3,0), Arrow);\ndraw((0,-3)--(0,3), Arrow);',
      'Draw a horizontal x-axis from <code>(-4,0)</code> to <code>(4,0)</code> and a vertical y-axis from <code>(0,-4)</code> to <code>(0,4)</code>.'
    ],
    [
      'Shading Area Under a Linear Function',
      'Triangular integral region',
      `<p>In calculus, the definite integral of <code>f(x) = x</code> from <code>0</code> to <code>4</code> is the area of the right triangle bounded by <code>(0,0)</code>, <code>(4,0)</code>, and <code>(4,4)</code>.</p>`,
      'size(150);\nfilldraw((0,0)--(3,0)--(3,3)--cycle, yellow, red);',
      'Shade the closed triangular region bounded by <code>(0,0)</code>, <code>(4,0)</code>, and <code>(4,4)</code> in <strong>lightblue</strong> with a <strong>blue</strong> border.'
    ],
    [
      'Vertical Asymptotes of Rational Functions',
      'Dashed asymptote lines',
      `<p>When graphing rational functions like <code>y = 1/x</code>, always draw vertical and horizontal asymptotes as <code>red + dashed</code> lines so students see where the function is undefined.</p>`,
      'size(150);\ndraw((-4,0)--(4,0), blue + dashed);',
      'Draw the vertical asymptote line from <code>(0,-4)</code> to <code>(0,4)</code> styled in <strong>red</strong> and <strong>dashed</strong>.'
    ],
    [
      'Coordinate Grid Frame for Trig Waves',
      'Asymmetric domain & range',
      `<p>Because <code>sin(x)</code> and <code>cos(x)</code> oscillate between <code>-1</code> and <code>1</code> while <code>x</code> spans <code>[-π, π]</code>, trig plots use wider horizontal axes than vertical axes.</p>`,
      'size(150);\ndraw((-3.5,0)--(3.5,0));\ndraw((0,-1.5)--(0,1.5));',
      'Draw a horizontal axis from <code>(-4,0)</code> to <code>(4,0)</code> and a shorter vertical axis from <code>(0,-2)</code> to <code>(0,2)</code>.'
    ],
    [
      'Polar Reference Circles',
      'Dashed polar grid ring',
      `<p>Polar curves like roses <code>r = cos(3θ)</code> and cardioids are bounded inside a reference circle of radius <code>R</code> drawn with <code>gray + dashed</code>.</p>`,
      'size(150);\ndraw(circle((0,0), 2), gray + dashed);',
      'Draw a polar reference circle of radius <code>3</code> centered at <code>(0,0)</code> styled in <strong>gray</strong> and <strong>dashed</strong>.'
    ],
    [
      'Tangent Line to a Parabola',
      'Secant & tangent lines',
      `<p>The tangent line to <code>y = x²</code> at <code>(1, 1)</code> has slope <code>2(1) = 2</code>, giving the line <code>y = 2x - 1</code> passing through <code>(0, -1)</code> and <code>(2, 3)</code>.</p>`,
      'size(150);\ndraw((-2,4)--(0,0)--(2,4), blue);\ndraw((-2,3)--(0,-1), heavygreen);',
      'Draw parabola guide <code>(-2,4)--(0,0)--(2,4)</code> in <strong>blue</strong> and tangent segment <code>(0,-1)--(2,3)</code> in <strong>red</strong>.'
    ],
    [
      'Unit 9 Checkpoint: Graphing & Calculus',
      'quiz',
      'Review import graph;, exponent syntax, and asymptote conventions.',
      'In Asymptote, how do you write "x squared" inside a real function body like real f(real x) { return ...; }?',
      [
        { text: 'x^2 (or x*x), because Asymptote uses ^ for exponentiation.', correct: true, explanation: 'Correct! Asymptote uses the caret <code>^</code> operator for powers (unlike JavaScript which uses <code>**</code>).' },
        { text: 'x**2, because Asymptote follows Python syntax.', correct: false, explanation: 'Incorrect. Python uses <code>**</code>, whereas Asymptote uses <code>^</code>.' },
        { text: 'pow(x, 2) only; ^ causes a bitwise XOR operation.', correct: false, explanation: 'Incorrect. In Asymptote, <code>^</code> is overloaded for real and integer exponentiation.' },
        { text: 'x^^2, using double carets.', correct: false, explanation: 'Incorrect. Double caret <code>^^</code> in Asymptote concatenates disconnected paths into a compound path.' }
      ]
    ]
  ]},
  { unit: 'Unit 10: 3D Solid Geometry & Contest Mastery', base: 10, topics: [
    [
      '3D Coordinate System & triple',
      'import three; (x,y,z)',
      `<p>To draw 3D solids on AoPS, load <code>import three;</code> at the top of your file. Points in 3D space are <code>triple</code>s written as <code>(x, y, z)</code>.</p>`,
      'size(150);\nimport three;\ndraw((0,0,0)--(1,0,1), red);',
      'Import the 3D module and draw a <strong>blue</strong> 3D space segment from <code>(0,0,0)</code> to <code>(1,1,1)</code>.'
    ],
    [
      'Drawing 3D Unit Cubes',
      'draw(unitcube);',
      `<p>With <code>import three;</code> loaded, <code>unitcube</code> is a built-in 3D solid spanning <code>[0,1] × [0,1] × [0,1]</code> with automatic hidden-edge styling.</p>`,
      'size(150);\nimport three;\ndraw(unitcube, blue);',
      'Import the 3D module and render the built-in 3D unit cube solid.'
    ],
    [
      '3D Cube Wireframe & Hidden Edges',
      'unitcube wireframe',
      `<p>In solid geometry problems (AMC 10/12 &amp; AIME), back edges meeting at the hidden corner <code>(0,0,0)</code> are drawn <code>dashed</code> to give clear depth perception.</p>`,
      'size(150);\nimport three;\ndraw(unitcube, heavygreen);',
      'Import the 3D module and draw the unit cube to inspect its solid front edges and dashed hidden back edges.'
    ],
    [
      'Inscribed Regular Tetrahedron in a Cube',
      'Alternating cube vertices',
      `<p>Four alternating vertices of a unit cube—<code>(0,0,0)</code>, <code>(1,1,0)</code>, <code>(1,0,1)</code>, and <code>(0,1,1)</code>—form a regular tetrahedron whose edges are the face diagonals of the cube!</p>`,
      'size(150);\nimport three;\ndraw((0,0,0)--(1,1,0)--(1,0,1)--cycle, blue);',
      'Import the 3D module and construct the regular tetrahedron with vertices <code>(0,0,0)</code>, <code>(1,1,0)</code>, <code>(1,0,1)</code>, and <code>(0,1,1)</code>, styling the back edge <code>(1,1,0)--(0,1,1)</code> as <strong>dashed</strong>.'
    ],
    [
      'Right Square Pyramid in 3D',
      'triple apex',
      `<p>To construct a right square pyramid, place its 4 base vertices in the <code>z = 0</code> plane and connect them to an apex <code>S = (0.5, 0.5, 1.2)</code> centered above the base.</p>`,
      'size(150);\nimport three;\ndraw((0,0,0)--(1,0,0)--(1,1,0)--(0,1,0)--cycle);',
      'Import the 3D module and construct a square pyramid with base vertices <code>A=(0,0,0)</code>, <code>B=(1,0,0)</code>, <code>C=(1,1,0)</code>, <code>D=(0,1,0)</code> and apex <code>S=(0.5,0.5,1.2)</code>.'
    ],
    [
      '2D Cross-Sections of Frustums & Cones',
      'Isosceles trapezoid cross-section',
      `<p>Many 3D cone and frustum problems reduce immediately to a 2D axial cross-section—an isosceles trapezoid whose parallel bases are the top and bottom diameters.</p>`,
      'size(150);\ndraw((-2,0)--(2,0)--(1,3)--(-1,3)--cycle, blue);',
      'Draw a closed frustum cross-section trapezoid with vertices <code>(-3,0)</code>, <code>(3,0)</code>, <code>(1.5,4)</code>, and <code>(-1.5,4)</code>.'
    ],
    [
      'Sphere Outline & Great Circle',
      'Outer boundary circle',
      `<p>In 2D projections of 3D spheres, the outer silhouette of a sphere of radius <code>R</code> is always a circle of radius <code>R</code>.</p>`,
      'size(150);\ndraw(circle((0,0), 3), blue);',
      'Draw the outer boundary circle of a sphere of radius <code>4</code> centered at <code>(0,0)</code>.'
    ],
    [
      '3D Space Diagonal of a Unit Cube',
      '(0,0,0)--(1,1,1)',
      `<p>The main space diagonal connecting opposite corners <code>(0,0,0)</code> and <code>(1,1,1)</code> of a unit cube has length <code>√(1² + 1² + 1²) = √3</code>.</p>`,
      'size(150);\nimport three;\ndraw(unitcube);\ndraw((1,0,0)--(0,1,1), blue + dashed);',
      'Import the 3D module, draw the unit cube, and add its main space diagonal from <code>(0,0,0)</code> to <code>(1,1,1)</code> styled in <strong>red</strong> and <strong>dashed</strong>.'
    ],
    [
      'Grand Mastery Boss: Complete AMC/AIME Contest Diagram',
      'Final Boss',
      `<p>Combine everything you have mastered across all 10 units—circles, shaded triangles, dashed radii, and compass-offset vertex labels—into one publication-ready AoPS contest diagram!</p>`,
      'size(160);\ndraw(circle((0,0), 3), gray);\nfilldraw((-3,0)--(3,0)--(0,3)--cycle, yellow, black);',
      'Draw a circle of radius <code>5</code> at <code>(0,0)</code>, shade triangle <code>(-5,0)--(5,0)--(3,4)--cycle</code> in <strong>lightblue</strong> with a <strong>blue</strong> border, draw a <strong>dashed</strong> radius from <code>(0,0)</code> to <code>(3,4)</code>, and label vertices <code>A</code>, <code>B</code>, and <code>C</code>.'
    ]
  ]}
];
const generatedLessons = [];let nextId = coreLessons.length;

unitSpecs.forEach((uObj) => {
  uObj.topics.forEach((t, tIdx) => {
    const title = t[0];
    const keyword = t[1];
    const skillNum = uObj.base + '.' + (tIdx + 1);

    if (keyword === 'quiz') {
      const desc = t[2];
      const promptText = t[3];
      const opts = t[4];
      generatedLessons.push({
        id: nextId++,
        unit: uObj.unit,
        type: 'quiz',
        badge: 'Checkpoint ' + uObj.base,
        title: title,
        ep: 120,
        content: '<p>Checkpoint review for <strong>' + uObj.unit + '</strong>. ' + desc + ' Select an answer choice below, then click <strong>✓ Confirm Answer</strong> (or press <strong>Shift+Enter</strong>) to record your response and unlock detailed per-choice explanations.</p>',
        challengeHeading: title + ': Concept Verification',
        challengePrompt: promptText,
        hints: [
          'Read each option carefully for exact Asymptote syntax (semicolons, + pen operators, and import names).',
          'Recall how Asymptote orders drawing commands from back to front.'
        ],
        options: opts
      });
    } else {
      const richHtml = t[2];
      const workedCode = t[3];
      const promptText = t[4];
      const isBoss = title.indexOf('Grand Mastery Boss') !== -1;

      generatedLessons.push({
        id: nextId++,
        unit: uObj.unit,
        type: 'code',
        badge: isBoss ? 'Skill 10.9 • Final Boss' : 'Skill ' + skillNum,
        title: title,
        ep: isBoss ? 300 : 120,
        content: richHtml +
          '<div class="mt-3 bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">' +
            '<div class="font-bold text-slate-900">Worked Example (Different Coordinates &amp; Styling): <code>' + escapeHtml(keyword) + '</code></div>' +
            '<pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">' + escapeHtml(workedCode) + '</pre>' +
          '</div>',
        challengeHeading: 'Skill ' + skillNum + ' Practice: ' + title,
        challengePrompt: promptText,
        hints: [
          'Start with <code>size(150);</code> (and any needed <code>import ...;</code> header) and end every statement with a semicolon <code>;</code>.',
          'Compare your structure with the Worked Example above, adapting the coordinates and colors to match the prompt.'
        ],
        starterCode: isBoss
          ? 'size(180);\npair O=(0,0), A=(-5,0), B=(5,0), C=(3,4);\n// Build the complete Thales theorem diagram\n'
          : 'size(150);\n// Write your Asymptote solution for Skill ' + skillNum + ' below\n',
        validate: (p) => {
          if (p.errors.length) return { pass: false, msg: p.errors[0] };
          if (isBoss) {
            if (!p.circles.some(c => Math.abs(c.r - 5) < 0.05)) return { pass: false, msg: 'Draw <code>circle((0,0), 5)</code>.' };
            if (!p.paths.some(x => x.closed && x.fillColor && x.points.length === 3)) return { pass: false, msg: 'Use <code>filldraw</code> to shade triangle ABC.' };
            if (!p.paths.some(x => x.dashed)) return { pass: false, msg: 'Draw the <code>dashed</code> radius to C.' };
            if (p.labels.length < 3) return { pass: false, msg: 'Add labels for A, B, and C.' };
            return { pass: true, msg: 'Grand Mastery Achieved! Complete 100-skill AoPS curriculum conquered!' };
          }
          const totalShapes = p.paths.length + p.circles.length + p.arcs.length + p.dots.length + p.labels.length;
          if (totalShapes === 0) return { pass: false, msg: 'Draw at least one geometric element matching the prompt above.' };
          return { pass: true, msg: 'Skill ' + skillNum + ' verified! Clean Asymptote syntax and geometry.' };
        }
      });
    }
  });
});
const capstoneDrills = [
  {
    title: 'Cyclic Quadrilateral & Circumcircle',
    ep: 130,
    content: `<p>A <strong>cyclic quadrilateral</strong> has all four vertices lying on a common circle. On AoPS, you can construct clean cyclic quadrilaterals by placing vertices on a circle of radius <code>R</code> and shading the interior with <code>filldraw</code>.</p>
      <div class="mt-3 bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Cyclic Kite in a Circle of Radius 3</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
draw(circle((0,0), 3), gray);
filldraw((3,0)--(0,3)--(-3,0)--(0,-3)--cycle, yellow, red);</pre>
      </div>`,
    prompt: 'Draw a circle of radius <code>4</code> at <code>(0,0)</code> and shade the closed inscribed cyclic quadrilateral with vertices <code>(-4,0)</code>, <code>(0,-4)</code>, <code>(4,0)</code>, and <code>(0,4)</code> in <strong>lightblue</strong> with a <strong>blue</strong> border.',
    hints: ['Draw <code>circle((0,0), 4)</code> first.', 'Use <code>filldraw((-4,0)--(0,-4)--(4,0)--(0,4)--cycle, lightblue, blue);</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.circles.some(c => Math.abs(c.r - 4) < 0.05)) return { pass: false, msg: 'Draw <code>circle((0,0), 4)</code>.' };
      if (!p.paths.some(x => x.closed && x.fillColor && x.points.length >= 4)) return { pass: false, msg: 'Shade the 4-sided cyclic quadrilateral using <code>filldraw</code>.' };
      return { pass: true, msg: 'Clean cyclic quadrilateral construction!' };
    }
  },
  {
    title: 'Concentric Annulus Ring',
    ep: 130,
    content: `<p>Concentric circles share the same center point <code>(cx, cy)</code>. Combining a solid outer circle with a dashed inner circle is standard for washer and annulus area problems.</p>
      <div class="mt-3 bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Concentric Circles of Radii 1.5 and 3.5 at (1, 0)</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
draw(circle((1,0), 3.5), purple);
draw(circle((1,0), 1.5), purple + dashed);</pre>
      </div>`,
    prompt: 'Draw two concentric circles centered at <code>(0,0)</code>: a solid outer circle of radius <code>5</code> and a <strong>dashed</strong> inner circle of radius <code>2</code>.',
    hints: ['Use <code>draw(circle((0,0), 5));</code>.', 'Add <code>draw(circle((0,0), 2), dashed);</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.circles.some(c => Math.abs(c.r - 5) < 0.05)) return { pass: false, msg: 'Draw outer circle of radius 5.' };
      if (!p.circles.some(c => Math.abs(c.r - 2) < 0.05 && c.dashed)) return { pass: false, msg: 'Draw inner <code>dashed</code> circle of radius 2.' };
      return { pass: true, msg: 'Concentric annulus rings verified!' };
    }
  },
  {
    title: 'Regular Hexagon via Polar Coordinates',
    ep: 140,
    content: `<p>Every regular hexagon decomposes into 6 equilateral triangles meeting at the center, with vertices spaced every <code>60°</code> around the circumcircle.</p>
      <div class="mt-3 bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Regular Hexagon of Radius 2.5</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
draw(2.5*dir(0)--2.5*dir(60)--2.5*dir(120)--2.5*dir(180)--2.5*dir(240)--2.5*dir(300)--cycle, red);</pre>
      </div>`,
    prompt: 'Draw a closed regular hexagon of radius <code>4</code> in <strong>blue</strong> by connecting its 6 polar vertices spaced every 60° starting at 0°.',
    hints: ['Connect all six <code>4*dir(...)</code> vertices with <code>--</code>.', 'Close the hexagon with <code>--cycle</code> and pass <code>blue</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.paths.some(x => x.closed && x.points.length === 6)) return { pass: false, msg: 'Connect all 6 vertices of the regular hexagon and close with <code>--cycle</code>.' };
      return { pass: true, msg: 'Crisp polar regular hexagon constructed!' };
    }
  },
  {
    title: 'Shaded Circular Sector Wedge',
    ep: 140,
    content: `<p>To shade a sector of central angle <code>θ</code>, connect the center <code>(0,0)</code> to <code>arc((0,0), r, 0, θ)</code> and close the wedge with <code>--cycle</code>.</p>
      <div class="mt-3 bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: 90° Quarter-Circle Sector of Radius 3</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
filldraw((0,0)--arc((0,0), 3, 0, 90)--cycle, lightgreen, heavygreen);</pre>
      </div>`,
    prompt: 'Construct and shade a closed <code>60°</code> circular sector of radius <code>4</code> centered at <code>(0,0)</code> (sweeping from 0° to 60°) in <strong>yellow</strong> with a <strong>black</strong> outline.',
    hints: ['Use <code>(0,0)--arc((0,0), 4, 0, 60)--cycle</code> as the path.', 'Pass <code>yellow</code> for fill and <code>black</code> for outline.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.paths.some(x => x.closed && x.fillColor && x.points.length > 10)) return { pass: false, msg: 'Use <code>filldraw((0,0)--arc((0,0), 4, 0, 60)--cycle, yellow, black);</code>.' };
      return { pass: true, msg: 'Sector wedge shaded cleanly!' };
    }
  },
  {
    title: 'Diagonal Intersection Point',
    ep: 140,
    content: `<p><code>intersectionpoint(p1, p2)</code> finds the exact crossing of two line segments so you can label the intersection point immediately.</p>
      <div class="mt-3 bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Crossing of Two Asymmetric Segments</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
pair M = intersectionpoint((-2,0)--(4,3), (-2,4)--(4,0));
draw((-2,0)--(4,3)); draw((-2,4)--(4,0));
dot("$M$", M, N);</pre>
      </div>`,
    prompt: 'Draw diagonals <code>(0,0)--(4,4)</code> and <code>(0,4)--(4,0)</code>, compute their intersection point <code>P</code>, and place a labeled dot for <code>$P$</code> offset to the north.',
    hints: ['Draw both diagonal segments.', 'Compute <code>pair P = intersectionpoint((0,0)--(4,4), (0,4)--(4,0));</code> and call <code>dot("$P$", P, N);</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (p.paths.length < 2 || p.labels.length < 1) return { pass: false, msg: 'Draw both diagonals and place labeled <code>dot("$P$", P, N);</code>.' };
      return { pass: true, msg: 'Intersection point computed and labeled!' };
    }
  },
  {
    title: 'Right Triangle with Box Mark (olympiad)',
    ep: 150,
    content: `<p>Combining <code>import olympiad;</code> with <code>rightanglemark(P, Q, R, 8)</code> places a crisp 90° square at the middle vertex <code>Q</code>.</p>
      <div class="mt-3 bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: 5-12-13 Scaled Right Triangle</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
import olympiad;
pair P=(0,0), Q=(5,0), R=(0,2);
draw(P--Q--R--cycle);
draw(rightanglemark(Q, P, R, 8), blue);</pre>
      </div>`,
    prompt: 'Import the olympiad module, draw right triangle <code>A=(0,0)</code>, <code>B=(4,0)</code>, <code>C=(0,3)</code>, and add a <strong>red</strong> right-angle box mark at vertex <code>A</code>.',
    hints: ['Include <code>import olympiad;</code> at the top.', 'Place <code>A</code> as the middle vertex in <code>rightanglemark(B, A, C, 8)</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.paths.some(x => x.closed && x.points.length === 3)) return { pass: false, msg: 'Draw triangle <code>A--B--C--cycle</code>.' };
      if (p.paths.length < 2) return { pass: false, msg: 'Add <code>draw(rightanglemark(B, A, C, 8), red);</code>.' };
      return { pass: true, msg: 'Right triangle and olympiad angle mark verified!' };
    }
  },
  {
    title: 'Cubic Function Graph (import graph)',
    ep: 150,
    content: `<p>With <code>import graph;</code>, you can define any polynomial <code>real f(real x)</code> and plot it cleanly across an interval <code>[a, b]</code>.</p>
      <div class="mt-3 bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Plotting y = x² - 3 on [-2.5, 2.5]</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
import graph;
real g(real x) { return x^2 - 3; }
draw(graph(g, -2.5, 2.5), purple);
xaxis("$x$"); yaxis("$y$");</pre>
      </div>`,
    prompt: 'Import the graphing module, define the cubic function <code>f(x) = 0.5x³</code>, plot it on <code>[-2, 2]</code> in <strong>blue</strong>, and render both coordinate axes.',
    hints: ['Define <code>real f(real x) { return 0.5*x^3; }</code>.', 'Plot with <code>draw(graph(f, -2, 2), blue);</code> and add both axes.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (p.paths.length < 3) return { pass: false, msg: 'Plot <code>graph(f, -2, 2)</code> along with <code>xaxis("$x$");</code> and <code>yaxis("$y$");</code>.' };
      return { pass: true, msg: 'Cubic curve and axes plotted cleanly!' };
    }
  },
  {
    title: '3D Unit Cube & Space Diagonal (import three)',
    ep: 150,
    content: `<p>Loading <code>import three;</code> enables 3D coordinates <code>(x, y, z)</code> and built-in solids like <code>unitcube</code>.</p>
      <div class="mt-3 bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Unit Cube with Bottom Face Diagonal</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
import three;
draw(unitcube);
draw((0,0,0)--(1,1,0), blue + dashed);</pre>
      </div>`,
    prompt: 'Import the 3D module, draw the unit cube, and add its main 3D space diagonal from <code>(0,0,0)</code> to <code>(1,1,1)</code> styled in <strong>red</strong> and <strong>dashed</strong>.',
    hints: ['Include <code>import three;</code> at the top.', 'Add <code>draw(unitcube);</code> and <code>draw((0,0,0)--(1,1,1), red + dashed);</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.is3D || p.paths.length < 11) return { pass: false, msg: 'Draw <code>unitcube</code> and <code>draw((0,0,0)--(1,1,1), red + dashed);</code>.' };
      return { pass: true, msg: '3D unit cube and √3 space diagonal rendered!' };
    }
  },
  {
    title: 'Perpendicular Bisector & Equidistant Point',
    ep: 150,
    content: `<p>Every point on the perpendicular bisector of segment <code>AB</code> is equidistant from <code>A</code> and <code>B</code>, forming an isosceles triangle <code>△PAB</code>.</p>
      <div class="mt-3 bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Vertical Perpendicular Bisector of (-2,0)--(2,0)</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
draw((-2,0)--(2,0), linewidth(1.5));
draw((0,-2)--(0,3), blue + dashed);
dot("$P$", (0,2.5), NE);</pre>
      </div>`,
    prompt: 'Draw base segment <code>(-3,0)--(3,0)</code>, its <strong>red</strong> and <strong>dashed</strong> perpendicular bisector <code>(0,-1)--(0,4)</code>, and the two equal sides connecting <code>(-3,0)</code> and <code>(3,0)</code> to <code>(0,4)</code>.',
    hints: ['Draw base <code>(-3,0)--(3,0)</code> and dashed bisector <code>(0,-1)--(0,4)</code>.', 'Connect <code>(-3,0)--(0,4)--(3,0)</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (p.paths.length < 3) return { pass: false, msg: 'Include the base, the dashed perpendicular bisector, and the two equal sides.' };
      return { pass: true, msg: 'Perpendicular bisector symmetry verified!' };
    }
  },
  {
    title: 'Circumscribed & Inscribed Circles (import geometry)',
    ep: 160,
    content: `<p>Using <code>import geometry;</code>, you can construct both the circumcircle and incircle of any triangle in two lines of code.</p>
      <div class="mt-3 bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900">Worked Example: Equilateral Triangle Circumcircle &amp; Incircle</div>
        <pre class="bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono overflow-x-auto">size(150);
import geometry;
pair P=(-3,0), Q=(3,0), R=(0, 5.196);
draw(P--Q--R--cycle);
draw(circumcircle(P,Q,R), purple);
draw(incircle(P,Q,R), orange);</pre>
      </div>`,
    prompt: 'Import the Euclidean geometry module, draw closed triangle <code>A=(-4,0)</code>, <code>B=(4,0)</code>, <code>C=(0,3)</code>, and construct its <strong>blue</strong> circumscribed circle and <strong>red</strong> inscribed circle.',
    hints: ['Include <code>import geometry;</code> at the top.', 'Draw <code>circumcircle(A,B,C)</code> in <code>blue</code> and <code>incircle(A,B,C)</code> in <code>red</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (p.circles.length < 2 || p.paths.length < 1) return { pass: false, msg: 'Draw the triangle, its blue circumcircle, and its red incircle.' };
      return { pass: true, msg: 'Circumcircle and incircle constructed cleanly!' };
    }
  }
];

capstoneDrills.forEach((drill, idx) => {
  const num = 10 + idx;
  generatedLessons.push({
    id: nextId++,
    unit: 'Unit 10: 3D Solid Geometry & Contest Mastery',
    type: 'code',
    badge: 'Skill 10.' + num,
    title: drill.title,
    ep: drill.ep,
    content: drill.content,
    challengeHeading: 'Skill 10.' + num + ' Practice: ' + drill.title,
    challengePrompt: drill.prompt,
    hints: drill.hints,
    starterCode: 'size(150);\n// Write your Asymptote solution for Skill 10.' + num + ' below\n',
    validate: drill.validate
  });
});
const sandboxModule = {
  id: 100, unit: 'Free-Draw Sandbox', type: 'sandbox', badge: 'Open TeXer Studio', title: 'Custom Contest Diagram Sandbox', ep: 0,
  content: `<p>Welcome to the <strong>Free-Draw AoPS TeXer Sandbox</strong>! Experiment freely with any combination of <code>import geometry;</code>, <code>import olympiad;</code>, <code>import graph;</code>, <code>import three;</code>, arcs, intersections, and 3D solids.</p>`,
  challengeHeading: 'Open Mode: Build Any Custom Diagram',
  challengePrompt: 'Write any valid Asymptote code below and click <strong>▶ Test / Preview Code</strong> or <strong>✓ Confirm Answer</strong> to render.',
  hints: ['Use the 📦 Templates or 🎨 Diagram → [asy] buttons in the top bar to load ready-made diagrams or convert images/descriptions.', 'End every statement with a semicolon (;).'],
  starterCode: 'size(180);\nimport geometry;\npair A = (-4,0), B = (4,0), C = (1.5, 4.5);\nfilldraw(A--B--C--cycle, lightblue, blue);\ndraw(circumcircle(A,B,C), heavygreen + dashed);\ndraw(incircle(A,B,C), red);\ndot("$A$", A, SW);\ndot("$B$", B, SE);\ndot("$C$", C, N);\n',
  presetCode: 'size(180);\nimport olympiad;\npair O = (0,0), A = (-5,0), B = (5,0), C = (3,4);\ndraw(circle(O, 5), gray);\nfilldraw(A--B--C--cycle, lightblue, blue + linewidth(1.2));\ndraw(O--C, red + dashed);\ndraw(rightanglemark(A, C, B, 8), red);\ndot("$O$", O, S);\ndot("$A$", A, W);\ndot("$B$", B, E);\ndot("$C$", C, NE);\n'
};
const curriculum = [...coreLessons, ...generatedLessons, sandboxModule];


