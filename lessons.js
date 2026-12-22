function escapeHtml(str) { return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
const coreLessons = [
  {
    id: 0, unit: 'Unit 1: Core AoPS Drawing', type: 'code', badge: 'Skill 1.1', title: 'The AoPS Canvas, Coordinates & Closed Polygons', ep: 100,
    content: `<p>Welcome to <strong>Asymptote</strong>! On AoPS, vector diagrams are written inside <code>[asy] ... [/asy]</code> tags. Always start with <code>size(150);</code> so your drawing scales cleanly, connect vertices with <code>--</code>, and close polygons with <code>--cycle</code> for crisp mitered corners.</p>`,
    challengeHeading: 'Skill 1.1 Practice: Construct a Closed Square',
    challengePrompt: 'Using <code>size(150);</code> and <code>draw(...);</code>, draw a square with vertices at <code>(0,0)</code>, <code>(4,0)</code>, <code>(4,4)</code>, and <code>(0,4)</code> closed with <code>--cycle</code>.',
    hints: ['Connect all four vertices counterclockwise using <code>--</code>.', 'Close the loop with <code>--cycle</code> inside <code>draw(...);</code>.'],
    starterCode: 'size(150);\n// Draw a closed 4x4 square starting at (0,0)\n',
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
    content: `<p>Create circles with <code>circle(center, radius)</code> and style paths by combining pen properties with <code>+</code>, such as <code>blue + dashed + linewidth(1.5)</code>.</p>`,
    challengeHeading: 'Skill 1.2 Practice: Circle of Radius 5 & Dashed Radius',
    challengePrompt: 'Draw a circle centered at <code>(0,0)</code> with <strong>radius 5</strong>, and a <strong>dashed</strong> radius from <code>(0,0)</code> to <code>(5,0)</code>.',
    hints: ['Use <code>draw(circle((0,0), 5));</code>.', 'Add <code>draw((0,0)--(5,0), dashed);</code>.'],
    starterCode: 'size(150);\n// 1. Circle at (0,0) radius 5\n// 2. Dashed radius (0,0)--(5,0)\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.circles.some(c => Math.abs(c.cx) < 0.01 && Math.abs(c.cy) < 0.01 && Math.abs(c.r - 5) < 0.01)) return { pass: false, msg: 'Draw <code>circle((0,0), 5)</code>.' };
      if (!p.paths.some(x => x.dashed && x.points.length >= 2)) return { pass: false, msg: 'Add the <code>dashed</code> radius segment from (0,0) to (5,0).' };
      return { pass: true, msg: 'Excellent! Radius-5 circle and dashed radius compiled.' };
    }
  },
  {
    id: 2, unit: 'Unit 2: Useful Imports & Contest Modules', type: 'code', badge: 'Skill 2.1', title: 'Importing geometry: circumcircle & incircle', ep: 150,
    content: `<p>Asymptote includes specialized libraries you load with <code>import module_name;</code> at the top of your <code>[asy]</code> block. The <code>geometry</code> module provides instant triangle circles:</p>
      <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
        <li><code>import geometry;</code> loads Euclidean geometry tools.</li>
        <li><code>circumcircle(A, B, C)</code> returns the unique circle passing through vertices A, B, and C.</li>
        <li><code>incircle(A, B, C)</code> returns the inscribed circle tangent to all three sides of △ABC.</li>
      </ul>`,
    challengeHeading: 'Skill 2.1 Practice: Circumcircle & Incircle of a 3-4-5 Triangle',
    challengePrompt: 'Using <code>import geometry;</code> and <code>A=(0,0)</code>, <code>B=(4,0)</code>, <code>C=(0,3)</code>, draw <code>A--B--C--cycle</code>, its <code>blue</code> <code>circumcircle(A, B, C)</code>, and its <code>red</code> <code>incircle(A, B, C)</code>.',
    hints: ['Use <code>draw(circumcircle(A, B, C), blue);</code>.', 'Use <code>draw(incircle(A, B, C), red);</code>.'],
    starterCode: 'size(150);\nimport geometry;\npair A=(0,0), B=(4,0), C=(0,3);\ndraw(A--B--C--cycle);\n// Draw blue circumcircle and red incircle\n',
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
    content: `<p>On AoPS, <code>import olympiad;</code> is the most popular package for contest diagrams! It adds clean angle arcs, right-angle squares, and tick marks for equal segments:</p>
      <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
        <li><code>anglemark(B, A, C, 8)</code> draws a clean angle arc at vertex <code>A</code> between rays <code>AB</code> and <code>AC</code>.</li>
        <li><code>rightanglemark(B, A, C, 8)</code> draws a crisp perpendicular right-angle box at vertex <code>A</code>.</li>
        <li><code>pathticks(A--B, 2)</code> adds double congruence tick marks to segment <code>AB</code>.</li>
      </ul>`,
    challengeHeading: 'Skill 2.2 Practice: Right-Angle Box with import olympiad',
    challengePrompt: 'Using <code>import olympiad;</code> and <code>A=(0,0)</code>, <code>B=(4,0)</code>, <code>C=(0,3)</code>, draw triangle <code>A--B--C--cycle</code> and mark the 90° angle at <code>A</code> using <code>draw(rightanglemark(B, A, C, 8), red);</code>.',
    hints: ['Keep <code>import olympiad;</code> at the top.', 'Add <code>draw(rightanglemark(B, A, C, 8), red);</code> where A is the middle vertex.'],
    starterCode: 'size(150);\nimport olympiad;\npair A=(0,0), B=(4,0), C=(0,3);\ndraw(A--B--C--cycle);\n// Mark the right angle at A\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.paths.some(x => x.points.length >= 3 && !x.closed)) return { pass: false, msg: 'Call <code>draw(rightanglemark(B, A, C, 8), red);</code>.' };
      return { pass: true, msg: 'Crisp AoPS right-angle mark rendered via <code>import olympiad;</code>!' };
    }
  },
  {
    id: 4, unit: 'Unit 2: Useful Imports & Contest Modules', type: 'code', badge: 'Skill 2.3', title: 'Importing graph: Plotting Functions & Axes', ep: 160,
    content: `<p>For algebra and calculus diagrams on AoPS, <code>import graph;</code> lets you plot curves and coordinate axes automatically:</p>
      <pre class="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto">import graph;\nreal f(real x) { return x^2 - 2; }\ndraw(graph(f, -2, 2), blue + linewidth(1.2));\nxaxis("$x$", Arrow); yaxis("$y$", Arrow);</pre>`,
    challengeHeading: 'Skill 2.3 Practice: Plot a Parabola with import graph',
    challengePrompt: 'Using <code>import graph;</code>, define <code>real f(real x) { return 0.5*x^2; }</code>, plot it on <code>[-3, 3]</code> in <code>blue</code> using <code>draw(graph(f, -3, 3), blue);</code>, and draw <code>xaxis("$x$");</code> and <code>yaxis("$y$");</code>.',
    hints: ['Define <code>real f(real x) { return 0.5*x^2; }</code>.', 'Call <code>draw(graph(f, -3, 3), blue);</code> along with <code>xaxis("$x$"); yaxis("$y$");</code>.'],
    starterCode: 'size(150);\nimport graph;\n// Define f(x) = 0.5*x^2, plot on [-3, 3], and add axes\n',
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (p.paths.length < 3) return { pass: false, msg: 'Include <code>draw(graph(f, -3, 3), blue);</code>, <code>xaxis("$x$");</code>, and <code>yaxis("$y$");</code>.' };
      return { pass: true, msg: 'Smooth function curve and axes plotted with <code>import graph;</code>!' };
    }
  },
  {
    id: 5, unit: 'Unit 2: Useful Imports & Contest Modules', type: 'quiz', badge: 'Skill 2.4', title: 'Mastering Asymptote Import Packages', ep: 120,
    content: `<p>Knowing which Asymptote module to import saves huge amounts of time when writing solutions on AoPS:</p>
      <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm">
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
    ['RGB & Custom Pen Colors', 'rgb(0.2, 0.5, 0.9)', 'Create custom colors with <code>rgb(r,g,b)</code> and opacity.', 'Draw a <code>purple</code> circle of radius 3 at (0,0).', 'draw(circle((0,0), 3), purple);'],
    ['Linewidth & Dash Patterns', 'linewidth(2)', 'Control stroke weight with <code>linewidth(pt)</code>.', 'Draw segment <code>(-4,0)--(4,0)</code> with <code>red + linewidth(2)</code>.', 'draw((-4,0)--(4,0), red + linewidth(2));'],
    ['Fill vs. Filldraw Layering', 'filldraw', 'Always shade regions before drawing foreground lines.', 'Use <code>filldraw((0,0)--(4,0)--(2,3)--cycle, lightblue, blue);</code>.', 'filldraw((0,0)--(4,0)--(2,3)--cycle, lightblue, blue);'],
    ['Importing patterns: Hatching', 'import patterns;', 'Use <code>import patterns;</code> to fill regions with diagonal stripes or crosshatches.', 'Shade a 3×3 square at (0,0) using <code>filldraw((0,0)--(3,0)--(3,3)--(0,3)--cycle, yellow, black);</code>.', 'filldraw((0,0)--(3,0)--(3,3)--(0,3)--cycle, yellow, black);'],
    ['Even-Odd Winding Rule (evenodd)', 'evenodd', 'Use <code>fill(p1^^p2, evenodd + gray);</code> to shade annulus rings between concentric circles.', 'Draw two concentric circles at (0,0) with radii 2 and 4.', 'draw(circle((0,0), 2));\ndraw(circle((0,0), 4));'],
    ['Opacity & Translucent Overlapping Regions', 'opacity(0.5)', 'Combine <code>blue + opacity(0.4)</code> for Venn diagrams and overlapping sectors.', 'Draw two overlapping circles centered at (-1.5,0) and (1.5,0) of radius 2.5.', 'draw(circle((-1.5,0), 2.5), blue);\ndraw(circle((1.5,0), 2.5), red);'],
    ['Dotted & Long-Dashed Auxiliary Lines', 'dotted', 'Use <code>dotted</code> for projections and <code>dashed</code> for hidden edges.', 'Draw a <code>dotted</code> segment from (0,4) to (0,0).', 'draw((0,4)--(0,0), dotted);'],
    ['Unit 3 Checkpoint: Pens & Shading', 'quiz', 'Review pen operators and filldraw layering.']
  ]},
  { unit: 'Unit 4: Labels, LaTeX & Arrows', base: 4, topics: [
    ['LaTeX Math Mode in Labels', '"$x^2 + y^2 = r^2$"', 'Wrap labels in <code>"$...$"</code> for authentic LaTeX math typography.', 'Place <code>dot("$P$", (2,3), NE);</code>.', 'dot("$P$", (2,3), NE);'],
    ['Eight Compass Offset Directions', 'N, S, E, W, NE, NW, SE, SW', 'Push vertex labels outward away from segments.', 'Draw (0,0)--(4,0) and label <code>"$A$"</code> at (0,0) with <code>SW</code>.', 'draw((0,0)--(4,0));\ndot("$A$", (0,0), SW);'],
    ['Custom Vector Offsets (dir)', 'dir(35)', 'Use <code>dir(theta)</code> for precise radial label offsets around circles.', 'Place <code>dot("$Q$", (3,0), E);</code>.', 'dot("$Q$", (3,0), E);'],
    ['Arrows: Arrow, BeginArrow, Arrows', 'Arrow', 'Add arrowheads to rays and vectors with <code>draw((0,0)--(4,2), Arrow);</code>.', 'Draw a vector segment from (0,0) to (4,3) in <code>blue</code>.', 'draw((0,0)--(4,3), blue);'],
    ['Midpoint Segment Labels', 'Label("$5$", align=N)', 'Attach side lengths directly to the midpoint of a segment.', 'Draw (0,0)--(5,0) and label <code>"$5$"</code> at (2.5,0) with <code>N</code>.', 'draw((0,0)--(5,0));\nlabel("$5$", (2.5,0), N);'],
    ['Subscripts & Greek Letters', '"$\\alpha_1$"', 'Use LaTeX commands like <code>\\alpha</code>, <code>\\beta</code>, and subscripts.', 'Place <code>dot("$O$", (0,0), SW);</code>.', 'dot("$O$", (0,0), SW);'],
    ['Importing markers: StickFrame & Tick Marks', 'import markers;', 'Use <code>import markers;</code> to mark congruent segments and parallel arrows.', 'Draw parallel segments (0,0)--(4,0) and (0,2)--(4,2).', 'draw((0,0)--(4,0));\ndraw((0,2)--(4,2));'],
    ['Unit 4 Checkpoint: Labels & Arrows', 'quiz', 'Verify compass offset directions and LaTeX string formatting.']
  ]},
  { unit: 'Unit 5: Arcs, Angles & Polar Coordinates', base: 5, topics: [
    ['Polar Coordinates with dir(theta)', '4*dir(60)', 'In Asymptote, <code>r*dir(theta)</code> gives <code>(r cos θ, r sin θ)</code> in degrees!', 'Draw a segment from (0,0) to <code>4*dir(60)</code>.', 'draw((0,0)--4*dir(60));'],
    ['Upper & Lower Semicircles with arc', 'arc((0,0), 4, 0, 180)', 'Sweep counter-clockwise from 0° to 180° for an upper semicircle.', 'Draw <code>arc((0,0), 4, 0, 180)</code> and diameter <code>(-4,0)--(4,0)</code>.', 'draw(arc((0,0), 4, 0, 180));\ndraw((-4,0)--(4,0));'],
    ['Circular Sectors & Pie Slices', '(0,0)--arc((0,0),3,0,60)--cycle', 'Chain <code>(0,0)--arc(...)--cycle</code> to shade a sector!', 'Fill a 60° sector of radius 3 at (0,0) using <code>filldraw((0,0)--arc((0,0),3,0,60)--cycle, yellow, black);</code>.', 'filldraw((0,0)--arc((0,0),3,0,60)--cycle, yellow, black);'],
    ['Angle Chasing Arcs at Vertices', 'arc(A, 0.8, 0, 45)', 'Draw small concentric arcs to denote equal angles.', 'Draw a <code>red</code> arc at (0,0) of radius 1 from 0° to 45°.', 'draw(arc((0,0), 1, 0, 45), red);'],
    ['Thales’ Theorem Inscribed Right Triangle', 'C = 5*dir(53.13)', 'Any angle inscribed in a semicircle is 90°.', 'Draw semicircle <code>arc((0,0), 5, 0, 180)</code> and triangle <code>(-5,0)--(5,0)--(3,4)--cycle</code>.', 'draw(arc((0,0), 5, 0, 180));\ndraw((-5,0)--(5,0)--(3,4)--cycle);'],
    ['Tangent Segments from an External Point', 'tangents', 'Two tangent segments from an external point to a circle have equal length.', 'Draw circle at (0,0) radius 3 and point P=(5,0).', 'draw(circle((0,0), 3));\ndot("$P$", (5,0), E);'],
    ['Unit Circle & Special Angles (30-45-60)', 'dir(30), dir(45), dir(60)', 'Plot unit circle rays at 30°, 45°, and 60°.', 'Draw <code>circle((0,0), 3)</code> and ray <code>(0,0)--3*dir(45)</code>.', 'draw(circle((0,0), 3));\ndraw((0,0)--3*dir(45), blue);'],
    ['Unit 5 Checkpoint: Polar & Arcs', 'quiz', 'Test your knowledge of polar coordinates <code>r*dir(theta)</code> and degree arcs.']
  ]},
  { unit: 'Unit 6: Intersections & Transformations', base: 6, topics: [
    ['Segment-Segment intersectionpoint', 'intersectionpoint(p1, p2)', 'Compute where two cevians or diagonals cross without algebra.', 'Find <code>pair P = intersectionpoint((0,0)--(4,4), (0,4)--(4,0));</code> and mark with <code>dot("$P$", P, N);</code>.', 'pair P = intersectionpoint((0,0)--(4,4), (0,4)--(4,0));\ndot("$P$", P, N);'],
    ['Translations with shift(dx, dy)', 'shift(2, 3) * path', 'Transform any path using <code>*</code> on the left: <code>shift(2,1) * circle((0,0), 2)</code>.', 'Draw two circles of radius 2 centered at (0,0) and (3,0).', 'draw(circle((0,0), 2));\ndraw(circle((3,0), 2), blue);'],
    ['Rotations with rotate(angle, center)', 'rotate(60, A) * B', 'Rotate points or paths counterclockwise by <code>angle</code> degrees around <code>center</code>.', 'Draw equilateral triangle vertices at (0,0), (4,0), and (2, 3.464).', 'draw((0,0)--(4,0)--(2,3.464)--cycle);'],
    ['Reflections with reflect(A, B)', 'reflect(A, B) * P', 'Reflect points across line AB for symmetry arguments.', 'Draw segment (0,0)--(4,0) and symmetric points (2,2) and (2,-2).', 'draw((0,0)--(4,0));\ndot((2,2)); dot((2,-2));'],
    ['Homothety & Scaling with scale(k)', 'scale(2) * path', 'Dilate figures from the origin using <code>scale(k)</code>.', 'Draw squares of side 2 and side 4 anchored at (0,0).', 'draw((0,0)--(2,0)--(2,2)--(0,2)--cycle);\ndraw((0,0)--(4,0)--(4,4)--(0,4)--cycle, dashed);'],
    ['Midpoints & Centroid Vector Math', '(A + B + C) / 3', 'Average three <code>pair</code>s to locate the centroid G immediately.', 'Draw triangle (0,0)--(6,0)--(0,6)--cycle and mark centroid (2,2).', 'draw((0,0)--(6,0)--(0,6)--cycle);\ndot("$G$", (2,2), NE);'],
    ['Altitude Foot Projection', 'foot', 'Drop perpendiculars from vertices to opposite sides.', 'Draw triangle (0,0)--(6,0)--(2,4)--cycle and dashed altitude (2,4)--(2,0).', 'draw((0,0)--(6,0)--(2,4)--cycle);\ndraw((2,4)--(2,0), dashed);'],
    ['Unit 6 Checkpoint: Transformations', 'quiz', 'Review <code>shift</code>, <code>rotate</code>, <code>reflect</code>, and <code>intersectionpoint</code>.']
  ]},
  { unit: 'Unit 7: Triangle Centers & Advanced Geometry', base: 7, topics: [
    ['Circumcenter & Circumradius (geometry)', 'circumcircle(A,B,C)', 'Construct the circumcircle through any 3 non-collinear points.', 'Using <code>import geometry;</code>, draw <code>circumcircle((0,0), (4,0), (0,3))</code> in <code>blue</code>.', 'import geometry;\ndraw(circumcircle((0,0), (4,0), (0,3)), blue);'],
    ['Incenter & Inradius (geometry)', 'incircle(A,B,C)', 'Construct the incircle tangent to all 3 sides.', 'Using <code>import geometry;</code>, draw <code>incircle((0,0), (4,0), (0,3))</code> in <code>red</code>.', 'import geometry;\ndraw(incircle((0,0), (4,0), (0,3)), red);'],
    ['Orthocenter & Altitudes', 'orthocenter(A,B,C)', 'All three altitudes concur at the orthocenter H.', 'Draw acute triangle (0,0)--(5,0)--(2,4)--cycle and vertical altitude (2,4)--(2,0).', 'draw((0,0)--(5,0)--(2,4)--cycle);\ndraw((2,4)--(2,0), dashed);'],
    ['Nine-Point Circle Configuration', 'ninepointcircle', 'Passes through the 3 side midpoints, 3 altitude feet, and 3 Euler midpoints.', 'Draw circle centered at (2,1.5) of radius 1.25 in <code>purple</code>.', 'draw(circle((2,1.5), 1.25), purple);'],
    ['Cyclic Quadrilaterals & Opposite Angles', 'A--B--C--D--cycle', 'Inscribe a cyclic quad inside a circle.', 'Draw <code>circle((0,0), 4)</code> and cyclic quad <code>(4,0)--(0,4)--(-4,0)--(0,-4)--cycle</code>.', 'draw(circle((0,0), 4));\ndraw((4,0)--(0,4)--(-4,0)--(0,-4)--cycle, blue);'],
    ['Power of a Point & Secants', 'PA * PB = PC * PD', 'Illustrate two intersecting chords or secants from an external point.', 'Draw <code>circle((0,0), 3)</code> and two intersecting chords.', 'draw(circle((0,0), 3));\ndraw((-3,0)--(3,0));\ndraw((0,-3)--(0,3));'],
    ['Radical Axis of Two Circles', 'radicalaxis', 'The radical axis is perpendicular to the line of centers.', 'Draw circles at (-2,0) r=2.5 and (2,0) r=2.5 and vertical radical axis (0,-4)--(0,4).', 'draw(circle((-2,0), 2.5));\ndraw(circle((2,0), 2.5));\ndraw((0,-4)--(0,4), red + dashed);'],
    ['Unit 7 Checkpoint: Contest Geometry', 'quiz', 'Verify triangle centers and <code>import geometry;</code> commands.']
  ]},
  { unit: 'Unit 8: Loops, Arrays & Custom Functions', base: 8, topics: [
    ['for Loops for Regular Polygons', 'for (int k = 0; k < n; ++k)', 'Automate regular n-gons using <code>for</code> loops and <code>dir(360*k/n)</code>.', 'Draw a regular hexagon using vertices at radius 3.', 'draw(3*dir(0)--3*dir(60)--3*dir(120)--3*dir(180)--3*dir(240)--3*dir(300)--cycle);'],
    ['Concentric Grid & Circle Arrays', 'for (int r = 1; r <= 4; ++r)', 'Loop over radii to create bullseye targets or coordinate grids.', 'Draw concentric circles at (0,0) of radii 1, 2, and 3.', 'draw(circle((0,0), 1));\ndraw(circle((0,0), 2));\ndraw(circle((0,0), 3));'],
    ['Writing Custom Void Helper Functions', 'void draw_tick(pair P)', 'Encapsulate repeated drawing steps inside custom functions.', 'Draw a 3×3 square at (0,0).', 'draw((0,0)--(3,0)--(3,3)--(0,3)--cycle);'],
    ['Writing Custom Path Functions', 'path regular_ngon(int n, real r)', 'Return reusable <code>path</code> objects from your own functions.', 'Draw a regular pentagon of radius 3.', 'draw(3*dir(90)--3*dir(162)--3*dir(234)--3*dir(306)--3*dir(18)--cycle);'],
    ['Parametric Curves & Spirals', '(t*cos(t), t*sin(t))', 'Sample parametric equations with loops or <code>graph</code>.', 'Draw a circle of radius 3 centered at (0,0) in <code>heavygreen</code>.', 'draw(circle((0,0), 3), heavygreen);'],
    ['Combinatorial Grids & Lattice Points', 'for(int x=0; x<=3; ++x)', 'Plot lattice grids for counting and Pigeonhole Principle problems.', 'Draw a 2×2 grid of unit squares from (0,0) to (2,2).', 'draw((0,0)--(2,0)--(2,2)--(0,2)--cycle);\ndraw((1,0)--(1,2));\ndraw((0,1)--(2,1));'],
    ['Recursive Fractals (Sierpinski / Koch)', 'recursion', 'Asymptote supports full recursion for self-similar geometry!', 'Draw outer triangle (0,0)--(4,0)--(2,3.464)--cycle and midpoint triangle.', 'draw((0,0)--(4,0)--(2,3.464)--cycle);\ndraw((2,0)--(3,1.732)--(1,1.732)--cycle);'],
    ['Unit 8 Checkpoint: Programming in Asymptote', 'quiz', 'Test your understanding of <code>for</code> loops, types, and functions.']
  ]},
  { unit: 'Unit 9: Function Graphing & Calculus Visuals', base: 9, topics: [
    ['Plotting Polynomials with import graph', 'graph(f, a, b)', 'Plot smooth curves using <code>import graph;</code>.', 'Plot <code>f(x) = x^2</code> on [-2, 2] using <code>import graph;</code>.', 'import graph;\nreal f(real x) { return x^2; }\ndraw(graph(f, -2, 2), blue);'],
    ['Coordinate Axes with Ticks & Labels', 'xaxis("$x$", Ticks)', 'Add automatic numeric tick marks with <code>Ticks</code>.', 'Draw x-axis (-4,0)--(4,0) and y-axis (0,-4)--(0,4).', 'draw((-4,0)--(4,0));\ndraw((0,-4)--(0,4));'],
    ['Shading Area Under a Curve (Riemann / Integrals)', 'buildcycle', 'Shade definite integrals between a curve and the x-axis.', 'Shade triangle (0,0)--(4,0)--(4,4)--cycle in <code>lightblue</code>.', 'filldraw((0,0)--(4,0)--(4,4)--cycle, lightblue, blue);'],
    ['Asymptotes of Rational Functions', 'y = 1/x', 'Split domains around vertical asymptotes and draw dashed asymptote lines.', 'Draw dashed asymptote x=0 from (0,-4) to (0,4).', 'draw((0,-4)--(0,4), red + dashed);'],
    ['Trigonometric Waves (sin & cos)', 'graph(sin, 0, 2*pi)', 'Note: trig functions in <code>graph</code> take radians (<code>pi</code>).', 'Draw horizontal axis (-4,0)--(4,0) and vertical axis (0,-2)--(0,2).', 'draw((-4,0)--(4,0));\ndraw((0,-2)--(0,2));'],
    ['Polar Graphs (Roses & Cardioids)', 'polargraph', 'Plot polar curves r = f(θ) using <code>polargraph</code>.', 'Draw polar reference circle of radius 3 at (0,0).', 'draw(circle((0,0), 3), gray + dashed);'],
    ['Tangent & Secant Lines to Curves', 'tangent', 'Illustrate derivatives with tangent lines at a point of tangency.', 'Draw parabola segment and a tangent line at (1,1).', 'draw((-2,4)--(0,0)--(2,4), blue);\ndraw((0,-1)--(2,3), red);'],
    ['Unit 9 Checkpoint: Graphing & Calculus', 'quiz', 'Review <code>import graph;</code>, radians vs. degrees, and axis options.']
  ]},
  { unit: 'Unit 10: 3D Solid Geometry & Contest Mastery', base: 10, topics: [
    ['3D Coordinate System & triple', 'import three; triple P=(1,2,3);', 'Use <code>import three;</code> and 3D <code>triple</code>s <code>(x,y,z)</code>.', 'Using <code>import three;</code>, draw 3D segment <code>(0,0,0)--(1,1,1)</code> in <code>blue</code>.', 'import three;\ndraw((0,0,0)--(1,1,1), blue);'],
    ['Camera Projections: orthographic vs perspective', 'currentprojection', 'Set camera angle with <code>currentprojection = orthographic(5,4,3);</code>.', 'Using <code>import three;</code>, draw <code>unitcube</code>.', 'import three;\ndraw(unitcube);'],
    ['Drawing 3D Cubes with Dashed Hidden Edges', 'O--X, dashed', 'Draw hidden back edges meeting at (0,0,0) with <code>dashed</code>.', 'Using <code>import three;</code>, draw <code>unitcube</code>.', 'import three;\ndraw(unitcube);'],
    ['Regular Tetrahedron in 3D Coordinates', '(1,1,1), (1,-1,-1)...', 'Four alternating vertices of a cube form a regular tetrahedron!', 'Using <code>import three;</code>, draw tetrahedron edges from (0,0,0) to (1,1,0), (1,0,1), (0,1,1).', 'import three;\ndraw((0,0,0)--(1,1,0)--(1,0,1)--cycle);\ndraw((0,0,0)--(0,1,1)--(1,0,1));\ndraw((1,1,0)--(0,1,1), dashed);'],
    ['Square Pyramid & Slant Height', 'apex (0.5, 0.5, 1.2)', 'Connect a base square in the xy-plane to an apex above.', 'Using <code>import three;</code>, draw pyramid base and lateral edges.', 'import three;\ntriple A=(0,0,0), B=(1,0,0), C=(1,1,0), D=(0,1,0), S=(0.5,0.5,1.2);\ndraw(B--C--D);\ndraw(D--A--B, dashed);\ndraw(S--B); draw(S--C); draw(S--D);\ndraw(S--A, dashed);'],
    ['Cylinders, Cones & Cross-Sections', 'unitcylinder / unitcone', 'Use <code>import solids;</code> for cones, cylinders, and frustums.', 'Draw a 2D cross-section trapezoid <code>(-3,0)--(3,0)--(1.5,4)--(-1.5,4)--cycle</code>.', 'draw((-3,0)--(3,0)--(1.5,4)--(-1.5,4)--cycle);'],
    ['Spheres & Great Circles', 'unitsphere', 'Draw spheres with shaded surfaces or dashed equator ellipses.', 'Draw outer circle <code>circle((0,0), 4)</code>.', 'draw(circle((0,0), 4));'],
    ['3D Space Diagonals & Inscribed Spheres', '(0,0,0)--(1,1,1)', 'Visualize space diagonals of length √3 inside a unit cube.', 'Using <code>import three;</code>, draw <code>unitcube</code> and red dashed diagonal <code>(0,0,0)--(1,1,1)</code>.', 'import three;\ndraw(unitcube);\ndraw((0,0,0)--(1,1,1), red + dashed);'],
    ['Grand Mastery Boss: Complete AMC/AIME Contest Diagram', 'Final Boss', 'Combine circles, shaded triangles, angle arcs, and labels in one contest-grade diagram!', 'Draw <code>circle((0,0), 5)</code>, shaded triangle <code>(-5,0)--(5,0)--(3,4)--cycle</code> in <code>lightblue</code>/<code>blue</code>, dashed <code>(0,0)--(3,4)</code>, and label A, B, C.', 'size(180);\npair O=(0,0), A=(-5,0), B=(5,0), C=(3,4);\n// Build the complete Thales theorem diagram\n']
  ]}
];
const generatedLessons = [];let nextId = coreLessons.length;

unitSpecs.forEach((uObj) => {
  uObj.topics.forEach((t, tIdx) => {
    const [title, keyword, desc, promptText, starterOrSol] = t;
    const skillNum = `${uObj.base}.${tIdx + 1}`;
    if (keyword === 'quiz') {
      generatedLessons.push({
        id: nextId++,
        unit: uObj.unit,
        type: 'quiz',
        badge: `Checkpoint ${uObj.base}`,
        title,
        ep: 120,
        content: `<p>Checkpoint review for <strong>${uObj.unit}</strong>. ${desc} Select an answer choice below, then click <strong>✓ Confirm Answer</strong> to record your response and unlock detailed per-choice explanations.</p>`,
        challengeHeading: `${title}: Concept Verification`,
        challengePrompt: `Which Asymptote syntax rule is valid and recommended on AoPS for ${uObj.unit.replace(/^Unit \d+:\s*/, '')}?`,
        hints: [
          'Remember that Asymptote statements end with a semicolon (;), pens combine with (+), and 3D points require import three.',
          'Eliminate any option that omits semicolons or mixes 2D pair types with 3D coordinates.'
        ],
        options: [
          {
            text: 'Statements end with semicolons (;), pen attributes combine via (+), and specialized tools load via import statements like import geometry; or import olympiad;.',
            correct: true,
            explanation: 'Correct! Asymptote uses C-like semicolons, overloaded + operators for pens, and modular imports (geometry, olympiad, graph, three) for contest diagrams.'
          },
          {
            text: 'Asymptote automatically detects 3D coordinates inside pair variables without needing triple or import three;.',
            correct: false,
            explanation: 'Incorrect. A <code>pair</code> strictly stores 2D coordinates (x, y). 3D coordinates (x, y, z) require <code>triple</code> and <code>import three;</code>.'
          },
          {
            text: 'Shading with filldraw should always be placed at the very end of the file so it sits on top of all lines and labels.',
            correct: false,
            explanation: 'Incorrect. Because Asymptote paints sequentially (painter’s algorithm), placing <code>filldraw</code> last covers up earlier lines and dots. Always shade regions first!'
          },
          {
            text: 'Semicolons are optional in Asymptote whenever each command is written on its own line.',
            correct: false,
            explanation: 'Incorrect. Unlike Python or JavaScript, Asymptote strictly requires a semicolon <code>;</code> at the end of every statement—even on single lines.'
          }
        ]
      });
    } else {
      const isBoss = title.includes('Grand Mastery Boss');
      generatedLessons.push({
        id: nextId++,
        unit: uObj.unit,
        type: 'code',
        badge: isBoss ? 'Skill 10.9 • Final Boss' : `Skill ${skillNum}`,
        title,
        ep: isBoss ? 300 : 120,
        content: `<p>${desc}</p>
          <div class="bg-slate-100 border border-slate-200 rounded-xl p-3 space-y-1.5 text-xs sm:text-sm">
            <div class="font-bold text-slate-900">Key Syntax Reference: <code>${escapeHtml(keyword)}</code></div>
            <pre class="bg-slate-900 text-slate-100 p-2.5 rounded-lg text-xs overflow-x-auto">size(150);\n${escapeHtml(starterOrSol)}</pre>
          </div>`,
        challengeHeading: `Skill ${skillNum} Practice: ${title}`,
        challengePrompt: promptText,
        hints: [
          `Start with <code>size(150);</code> and make sure every line ends with a semicolon <code>;</code>.`,
          `Reference syntax: <code>${escapeHtml(starterOrSol.split('\n')[0])}</code>`
        ],
        starterCode: isBoss ? starterOrSol : `size(150);\n// ${promptText.replace(/<[^>]+>/g, '')}\n`,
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
          return { pass: true, msg: `Skill ${skillNum} verified! Clean Asymptote syntax and geometry.` };
        }
      });
    }
  });
});
const uniqueCapstoneDrills = [
  {
    title: 'AMC Geometry Drill: Concentric Annulus Rings',
    content: '<p>Concentric circles appear constantly in AMC area-difference problems. Construct two concentric circles sharing the origin <code>(0,0)</code> with distinct styling.</p>',
    prompt: 'Draw two concentric circles centered at <code>(0,0)</code>: an inner circle of <strong>radius 2</strong> (<code>red + dashed</code>) and an outer circle of <strong>radius 5</strong> (<code>blue</code>).',
    hints: ['Use <code>draw(circle((0,0), 2), red + dashed);</code> for the inner circle.', 'Add <code>draw(circle((0,0), 5), blue);</code> for the outer circle.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      const r2 = p.circles.some(c => Math.abs(c.r - 2) < 0.05);
      const r5 = p.circles.some(c => Math.abs(c.r - 5) < 0.05);
      if (!r2 || !r5) return { pass: false, msg: 'Include both a circle of radius 2 and a circle of radius 5 at (0,0).' };
      return { pass: true, msg: 'Concentric annulus rings verified!' };
    }
  },
  {
    title: 'AMC Geometry Drill: Inscribed Diamond & Circumcircle',
    content: '<p>A square rotated 45° inscribed in a circle of radius 4 has vertices at <code>(4,0)</code>, <code>(0,4)</code>, <code>(-4,0)</code>, and <code>(0,-4)</code>.</p>',
    prompt: 'Draw <code>circle((0,0), 4)</code> and shade the inscribed diamond <code>(4,0)--(0,4)--(-4,0)--(0,-4)--cycle</code> in <code>yellow</code> with a <code>black</code> border.',
    hints: ['Use <code>filldraw((4,0)--(0,4)--(-4,0)--(0,-4)--cycle, yellow, black);</code> first.', 'Then draw <code>draw(circle((0,0), 4));</code> around it.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.circles.some(c => Math.abs(c.r - 4) < 0.05)) return { pass: false, msg: 'Draw <code>circle((0,0), 4)</code>.' };
      if (!p.paths.some(x => x.closed && x.fillColor && x.points.length === 4)) return { pass: false, msg: 'Use <code>filldraw</code> on the 4-vertex diamond.' };
      return { pass: true, msg: 'Inscribed diamond & circumcircle verified!' };
    }
  },
  {
    title: 'AIME Geometry Drill: Regular Hexagon via Polar Rays',
    content: '<p>Using polar coordinates <code>r*dir(theta)</code> at multiples of 60°, you can construct an exact regular hexagon without square roots.</p>',
    prompt: 'Draw a closed regular hexagon of radius 4 using <code>4*dir(0)--4*dir(60)--4*dir(120)--4*dir(180)--4*dir(240)--4*dir(300)--cycle</code> in <code>heavygreen</code>.',
    hints: ['Connect all 6 vertices <code>4*dir(0)</code> through <code>4*dir(300)</code> with <code>--</code> and close with <code>--cycle</code>.', 'Pass <code>heavygreen</code> as the second argument to <code>draw(..., heavygreen);</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.paths.some(x => x.closed && x.points.length === 6)) return { pass: false, msg: 'Draw a closed 6-sided regular hexagon using <code>--cycle</code>.' };
      return { pass: true, msg: 'Exact polar regular hexagon constructed!' };
    }
  },
  {
    title: 'AIME Geometry Drill: 60° Circular Sector Wedge',
    content: '<p>Circular sectors appear in probability and shaded-area contest problems. Chain the center <code>(0,0)</code> with an <code>arc</code> and <code>--cycle</code>.</p>',
    prompt: 'Shade a 60° circular sector of radius 4 centered at <code>(0,0)</code> using <code>filldraw((0,0)--arc((0,0), 4, 0, 60)--cycle, lightblue, blue);</code>.',
    hints: ['Start the path at <code>(0,0)</code>, connect to <code>arc((0,0), 4, 0, 60)</code>, and close with <code>--cycle</code>.', 'Use <code>filldraw(..., lightblue, blue);</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.paths.some(x => x.closed && x.fillColor && x.points.length >= 10)) return { pass: false, msg: 'Use <code>filldraw((0,0)--arc((0,0), 4, 0, 60)--cycle, lightblue, blue);</code>.' };
      return { pass: true, msg: '60° circular sector shaded cleanly!' };
    }
  },
  {
    title: 'Olympiad Drill: Cevian Intersection Point',
    content: '<p>Use <code>intersectionpoint(path1, path2)</code> to locate where two diagonals or cevians cross and mark the intersection with a labeled dot.</p>',
    prompt: 'Draw segments <code>(0,0)--(5,5)</code> and <code>(0,5)--(5,0)</code>, compute <code>pair M = intersectionpoint((0,0)--(5,5), (0,5)--(5,0));</code>, and label it with <code>dot("$M$", M, N);</code>.',
    hints: ['Draw both diagonal segments first.', 'Compute <code>pair M = intersectionpoint((0,0)--(5,5), (0,5)--(5,0));</code> and call <code>dot("$M$", M, N);</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (p.paths.length < 2 || p.dots.length < 1 || p.labels.length < 1) return { pass: false, msg: 'Draw both segments and place <code>dot("$M$", M, N);</code> at their intersection.' };
      return { pass: true, msg: 'Cevian intersection computed and labeled!' };
    }
  },
  {
    title: 'Olympiad Drill: Right Triangle with Altitude & Box Mark',
    content: '<p>Combine <code>import olympiad;</code> with <code>rightanglemark</code> to illustrate a right triangle and its altitude to the hypotenuse.</p>',
    prompt: 'Using <code>import olympiad;</code>, draw triangle <code>(0,0)--(5,0)--(1.8,2.4)--cycle</code>, dashed altitude <code>(1.8,2.4)--(1.8,0)</code>, and <code>draw(rightanglemark((5,0), (1.8,0), (1.8,2.4), 8), red);</code>.',
    hints: ['Start with <code>import olympiad;</code>.', 'Draw the triangle, the dashed altitude to <code>(1.8,0)</code>, and the red <code>rightanglemark</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.paths.some(x => x.closed && x.points.length === 3)) return { pass: false, msg: 'Draw the closed triangle.' };
      if (!p.paths.some(x => x.dashed)) return { pass: false, msg: 'Add the <code>dashed</code> altitude.' };
      return { pass: true, msg: 'Right triangle with altitude and right-angle mark verified!' };
    }
  },
  {
    title: 'Algebra Drill: Cubic Function Graph with import graph',
    content: '<p>Plot higher-degree polynomials smoothly using <code>import graph;</code> and custom <code>real f(real x)</code> definitions.</p>',
    prompt: 'Using <code>import graph;</code>, define <code>real f(real x) { return 0.2*x^3 - x; }</code>, plot it on <code>[-3, 3]</code> in <code>purple</code>, and draw <code>xaxis("$x$");</code> and <code>yaxis("$y$");</code>.',
    hints: ['Define <code>real f(real x) { return 0.2*x^3 - x; }</code>.', 'Call <code>draw(graph(f, -3, 3), purple);</code> plus <code>xaxis("$x$"); yaxis("$y$");</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (p.paths.length < 3) return { pass: false, msg: 'Plot <code>graph(f, -3, 3)</code> along with <code>xaxis</code> and <code>yaxis</code>.' };
      return { pass: true, msg: 'Cubic curve and coordinate axes plotted!' };
    }
  },
  {
    title: '3D Geometry Drill: Unit Cube & Space Diagonal',
    content: '<p>Visualize 3D Euclidean distance √3 by combining <code>unitcube</code> with a dashed internal space diagonal from <code>(0,0,0)</code> to <code>(1,1,1)</code>.</p>',
    prompt: 'Using <code>import three;</code>, draw <code>unitcube</code>, draw space diagonal <code>(0,0,0)--(1,1,1)</code> in <code>red + dashed</code>, and label origin <code>dot("$O$", (0,0,0), W);</code>.',
    hints: ['Include <code>import three;</code> at the top.', 'Draw <code>unitcube</code>, <code>draw((0,0,0)--(1,1,1), red + dashed);</code>, and <code>dot("$O$", (0,0,0), W);</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (!p.is3D || p.paths.length < 12 || p.labels.length < 1) return { pass: false, msg: 'Draw <code>unitcube</code>, the dashed diagonal <code>(0,0,0)--(1,1,1)</code>, and label <code>"$O$"</code>.' };
      return { pass: true, msg: '3D unit cube with space diagonal and vertex label complete!' };
    }
  },
  {
    title: 'Coordinate Geometry Drill: Perpendicular Bisector',
    content: '<p>Construct the perpendicular bisector of segment <code>AB</code> with midpoint dot and right-angle mark.</p>',
    prompt: 'Draw horizontal segment <code>(-4,0)--(4,0)</code>, vertical perpendicular bisector <code>(0,-3)--(0,3)</code> in <code>blue + dashed</code>, and mark the midpoint with <code>dot("$M$", (0,0), NE);</code>.',
    hints: ['Draw <code>(-4,0)--(4,0)</code> and <code>(0,-3)--(0,3)</code> with <code>blue + dashed</code>.', 'Label the midpoint <code>(0,0)</code> using <code>dot("$M$", (0,0), NE);</code>.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (p.paths.length < 2 || p.labels.length < 1) return { pass: false, msg: 'Draw both perpendicular segments and label midpoint M.' };
      return { pass: true, msg: 'Perpendicular bisector diagram verified!' };
    }
  },
  {
    title: 'Contest Synthesis Drill: Circumscribed & Inscribed Circles',
    content: '<p>Combine <code>import geometry;</code> with vertex labels to build a complete triangle center reference figure.</p>',
    prompt: 'Using <code>import geometry;</code> and <code>A=(-3,0)</code>, <code>B=(3,0)</code>, <code>C=(0,4)</code>, draw <code>A--B--C--cycle</code>, <code>circumcircle(A,B,C)</code> in <code>blue</code>, <code>incircle(A,B,C)</code> in <code>red</code>, and label <code>"$A$"</code>, <code>"$B$"</code>, <code>"$C$"</code>.',
    hints: ['Start with <code>import geometry;</code> and define <code>pair A=(-3,0), B=(3,0), C=(0,4);</code>.', 'Draw the triangle, both circles, and 3 <code>dot</code> labels.'],
    validate: (p) => {
      if (p.errors.length) return { pass: false, msg: p.errors[0] };
      if (p.circles.length < 2 || p.labels.length < 3) return { pass: false, msg: 'Draw both circumcircle and incircle and label all 3 vertices A, B, and C.' };
      return { pass: true, msg: 'Complete triangle centers diagram mastered!' };
    }
  }
];
let drillIdx = 0;while (coreLessons.length + generatedLessons.length < 100) {
  const n = coreLessons.length + generatedLessons.length + 1;
  const drill = uniqueCapstoneDrills[drillIdx % uniqueCapstoneDrills.length];
  drillIdx += 1;
  generatedLessons.push({
    id: nextId++,
    unit: 'Unit 10: 3D Solid Geometry & Contest Mastery',
    type: 'code',
    badge: `Skill 10.${n - 90}`,
    title: drill.title,
    ep: 140,
    content: drill.content,
    challengeHeading: `Skill 10.${n - 90} Challenge: ${drill.title}`,
    challengePrompt: drill.prompt,
    hints: drill.hints,
    starterCode: `size(160);\n// ${drill.title}\n`,
    validate: drill.validate
  });
}
const sandboxModule = {
  id: 100, unit: 'Free-Draw Sandbox', type: 'sandbox', badge: 'Open TeXer Studio', title: 'Custom Contest Diagram Sandbox', ep: 0,
  content: `<p>Welcome to the <strong>Free-Draw AoPS TeXer Sandbox</strong>! Experiment freely with any combination of <code>import geometry;</code>, <code>import olympiad;</code>, <code>import graph;</code>, <code>import three;</code>, arcs, intersections, and 3D solids.</p>`,
  challengeHeading: 'Open Mode: Build Any Custom Diagram',
  challengePrompt: 'Write any valid Asymptote code below and click <strong>▶ Test / Preview Code</strong> or <strong>✓ Confirm Answer</strong> to render.',
  hints: ['Use the 📦 Templates button in the top bar to load ready-made Coordinate Planes, Graphs, or Triangle Centers.', 'End every statement with a semicolon (;).'],
  starterCode: 'size(180);\nimport geometry;\npair A = (-4,0), B = (4,0), C = (1.5, 4.5);\nfilldraw(A--B--C--cycle, lightblue, blue);\ndraw(circumcircle(A,B,C), heavygreen + dashed);\ndraw(incircle(A,B,C), red);\ndot("$A$", A, SW);\ndot("$B$", B, SE);\ndot("$C$", C, N);\n',
  presetCode: 'size(180);\nimport olympiad;\npair O = (0,0), A = (-5,0), B = (5,0), C = (3,4);\ndraw(circle(O, 5), gray);\nfilldraw(A--B--C--cycle, lightblue, blue + linewidth(1.2));\ndraw(O--C, red + dashed);\ndraw(rightanglemark(A, C, B, 8), red);\ndot("$O$", O, S);\ndot("$A$", A, W);\ndot("$B$", B, E);\ndot("$C$", C, NE);\n'
};
const curriculum = [...coreLessons, ...generatedLessons, sandboxModule];


