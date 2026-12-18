# lessons.js (File 2 of 4)

const curriculum = [
  {
    id: 0,
    type: 'code',
    badge: 'Lesson 1 • Basics',
    title: 'The AoPS Canvas & Drawing Lines',
    xp: 100,
    content: `
      <p>Welcome to <strong>Asymptote</strong>! On Art of Problem Solving (AoPS), Asymptote code goes inside <code>[asy] ... [/asy]</code> tags to generate crisp mathematical diagrams.</p>
      <p>Three essential rules for your very first diagram:</p>
      <ul class="list-disc pl-5 space-y-1">
        <li><strong>Set the scale:</strong> Always start with <code>size(150);</code> (or <code>unitsize(1cm);</code>) so your picture isn't microscopic!</li>
        <li><strong>Coordinates (Pairs):</strong> Points are written as <code>(x, y)</code>, such as <code>(0, 0)</code> or <code>(3, 4)</code>.</li>
        <li><strong>Drawing Segments:</strong> Use <code>draw((x1,y1)--(x2,y2));</code> to draw a straight segment. Notice the double hyphen <code>--</code> and the semicolon <code>;</code> at the end!</li>
      </ul>
      <div class="bg-slate-100 p-3 rounded-lg font-mono text-xs text-slate-800 border border-slate-200 overflow-x-auto">
        size(150);<br>
        draw((0,0)--(4,0)--(4,3)--cycle); // Draws a 3-4-5 right triangle!
      </div>
      <p>Notice <code>--cycle</code>? That tells Asymptote to connect the path straight back to its starting point.</p>
    `,
    challengeHeading: 'Test Question 1: Construct a Square',
    challengePrompt: 'Using <code>size(150);</code> and <code>draw(...);</code>, draw a square with vertices at <code>(0,0)</code>, <code>(4,0)</code>, <code>(4,4)</code>, and <code>(0,4)</code>. Use <code>--cycle</code> to close the square cleanly!',
    hint: 'Chain all four vertices together using <code>--</code> inside a single <code>draw( ... --cycle );</code> statement. Remember the semicolon at the end!',
    starterCode: `size(150);\n// Draw a square of side length 4 starting at (0,0)\n`,
    validate: (parsed) => {
      if (parsed.errors.length > 0) return { pass: false, msg: parsed.errors[0] };
      const poly = parsed.paths.find(p => p.closed && p.points.length >= 4);
      if (!poly) {
        return { pass: false, msg: 'Not quite! Make sure you connect all 4 corners using <code>--</code> and close the shape with <code>--cycle</code>.' };
      }
      const xs = poly.points.map(pt => pt.x);
      const ys = poly.points.map(pt => pt.y);
      const w = Math.max(...xs) - Math.min(...xs);
      const h = Math.max(...ys) - Math.min(...ys);
      if (Math.abs(w - 4) < 0.01 && Math.abs(h - 4) < 0.01 && poly.points.length === 4) {
        return { pass: true, msg: 'Spot on! You constructed a closed 4×4 square using <code>--cycle</code>.' };
      }
      return { pass: false, msg: `Your closed polygon has width ${w} and height ${h} with ${poly.points.length} vertices. Check that it is a 4×4 square!` };
    }
  },
  {
    id: 1,
    type: 'code',
    badge: 'Lesson 2 • Circles & Arcs',
    title: 'Circles, Center & Radius',
    xp: 150,
    content: `
      <p>Geometry problems on AoPS almost always involve circles. Asymptote makes drawing circles effortless with the <code>circle</code> path function:</p>
      <div class="bg-slate-100 p-3 rounded-lg font-mono text-xs text-slate-800 border border-slate-200 overflow-x-auto">
        draw(circle((0,0), 3)); // Draws a circle centered at (0,0) with radius 3
      </div>
      <p>You can also style your drawings by adding a <strong>pen</strong> argument after a comma inside <code>draw(...)</code>:</p>
      <ul class="list-disc pl-5 space-y-1">
        <li>Colors: <code>red</code>, <code>blue</code>, <code>heavygreen</code>, <code>gray</code></li>
        <li>Line styles: <code>dashed</code>, <code>dotted</code>, <code>linewidth(1.5)</code></li>
        <li>Combine pen properties with <code>+</code>, e.g., <code>draw(circle((0,0), 3), blue + dashed);</code></li>
      </ul>
    `,
    challengeHeading: 'Test Question 2: Circle of Radius 5',
    challengePrompt: 'Draw a circle centered at the origin <code>(0,0)</code> with <strong>radius 5</strong>, and draw a <strong>dashed</strong> radius segment from <code>(0,0)</code> to <code>(5,0)</code>.',
    hint: 'You will need two <code>draw(...)</code> statements: one for <code>circle((0,0), 5)</code> and one for <code>(0,0)--(5,0)</code> with the <code>dashed</code> pen.',
    starterCode: `size(150);\n// 1. Draw a circle centered at (0,0) with radius 5\n// 2. Draw a dashed radius from (0,0) to (5,0)\n`,
    validate: (parsed) => {
      if (parsed.errors.length > 0) return { pass: false, msg: parsed.errors[0] };
      const hasCircle5 = parsed.circles.some(c => Math.abs(c.cx) < 0.01 && Math.abs(c.cy) < 0.01 && Math.abs(c.r - 5) < 0.01);
      if (!hasCircle5) {
        return { pass: false, msg: 'Check your circle: it should be centered at <code>(0,0)</code> and have radius <code>5</code>.' };
      }
      const hasDashedRadius = parsed.paths.some(p => {
        if (!p.dashed || p.points.length < 2) return false;
        const p0 = p.points[0], p1 = p.points[p.points.length - 1];
        const len = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        return Math.abs(len - 5) < 0.01;
      });
      if (!hasDashedRadius) {
        return { pass: false, msg: 'Great circle! Now add the <code>dashed</code> radius segment of length 5 from <code>(0,0)</code> to <code>(5,0)</code>.' };
      }
      return { pass: true, msg: 'Excellent! Both the radius-5 circle and dashed radius segment compiled cleanly.' };
    }
  },
  {
    id: 2,
    type: 'quiz',
    badge: 'Checkpoint Quiz 1',
    title: 'Quick Check: Syntax & Pens',
    xp: 100,
    content: `
      <p>Before we move on to filling regions, labeling points, and using variables, let's check your understanding of Asymptote syntax.</p>
      <p>Read the code snippet below carefully and answer the question in the challenge box:</p>
      <div class="bg-slate-900 text-slate-100 p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto">
        size(200);<br>
        draw((0,0)--(6,0)--(3,4)--cycle, red + linewidth(1.5));<br>
        draw((3,4)--(3,0), dashed);
      </div>
    `,
    challengeHeading: 'Concept Question: What does this code draw?',
    challengePrompt: 'Which geometric figure and altitude are produced by the Asymptote code above?',
    hint: 'Look at the base from (0,0) to (6,0) and the apex at (3,4). Notice that x = 3 is halfway between 0 and 6!',
    options: [
      { text: 'An isosceles triangle with base 6 and height 4, along with a dashed altitude to the base.', correct: true },
      { text: 'A right triangle with legs of length 6 and 4, and a solid hypotenuse.', correct: false },
      { text: 'An equilateral triangle with side length 6 and a dotted median.', correct: false },
      { text: 'Nothing, because red + linewidth(1.5) causes a syntax error.', correct: false }
    ]
  },
  {
    id: 3,
    type: 'code',
    badge: 'Lesson 3 • Variables & Filling',
    title: 'Variables (pair, real) & Shading Regions',
    xp: 150,
    content: `
      <p>Hardcoding numbers everywhere gets messy fast. In Asymptote, you can store points in <code>pair</code> variables and numbers in <code>real</code> variables:</p>
      <div class="bg-slate-100 p-3 rounded-lg font-mono text-xs text-slate-800 border border-slate-200 overflow-x-auto">
        pair A = (0, 0), B = (4, 0), C = (2, 3);<br>
        filldraw(A--B--C--cycle, lightblue, blue);
      </div>
      <p>Look at <code>filldraw(path, fillpen, drawpen)</code>:</p>
      <ul class="list-disc pl-5 space-y-1">
        <li><code>fill(path, pen)</code> fills the interior of a closed path without drawing an outline.</li>
        <li><code>filldraw(path, fillpen, drawpen)</code> fills the interior with <code>fillpen</code> AND outlines it with <code>drawpen</code>!</li>
        <li>You can also do point arithmetic with <code>pair</code> variables, such as <code>(A + B)/2</code> for the midpoint!</li>
      </ul>
    `,
    challengeHeading: 'Test Question 3: Shaded Inscribed Square',
    challengePrompt: 'Define four <code>pair</code> variables <code>A=(3,0)</code>, <code>B=(0,3)</code>, <code>C=(-3,0)</code>, and <code>D=(0,-3)</code>. Draw <code>circle((0,0), 3)</code>, and use <code>filldraw</code> to shade the diamond/square <code>A--B--C--D--cycle</code> in <code>yellow</code> with a <code>black</code> outline.',
    hint: 'Declare <code>pair A=(3,0), B=(0,3), C=(-3,0), D=(0,-3);</code> first, then use <code>filldraw(A--B--C--D--cycle, yellow, black);</code> and <code>draw(circle((0,0), 3));</code>.',
    starterCode: `size(150);\n// Define pairs A, B, C, D and shade the inscribed diamond\n`,
    validate: (parsed) => {
      if (parsed.errors.length > 0) return { pass: false, msg: parsed.errors[0] };
      const hasCircle = parsed.circles.some(c => Math.abs(c.r - 3) < 0.01);
      const filledDiamond = parsed.paths.find(p => p.closed && p.fillColor && p.points.length === 4);
      if (!filledDiamond) {
        return { pass: false, msg: 'Make sure you use <code>filldraw(A--B--C--D--cycle, yellow, black);</code> to fill and outline your 4-sided shape.' };
      }
      if (!hasCircle) {
        return { pass: false, msg: 'Your shaded diamond looks great! Don’t forget to also draw <code>circle((0,0), 3)</code> around it.' };
      }
      return { pass: true, msg: 'Awesome job! Using pair variables and filldraw makes geometry diagrams clean and readable.' };
    }
  },
  {
    id: 4,
    type: 'code',
    badge: 'Lesson 4 • Dots & Labels',
    title: 'Labeling Points & Compass Directions',
    xp: 150,
    content: `
      <p>An AoPS diagram isn't complete without labeled vertices! Use <code>dot</code> and <code>label</code>:</p>
      <div class="bg-slate-100 p-3 rounded-lg font-mono text-xs text-slate-800 border border-slate-200 overflow-x-auto">
        pair A = (0,0);<br>
        dot("$A$", A, SW); // Places a dot at A and puts label "$A$" to the South-West
      </div>
      <p>Two key details for AoPS TeXers:</p>
      <ul class="list-disc pl-5 space-y-1">
        <li><strong>LaTeX Math Mode:</strong> Put labels in dollar signs like <code>"$A$"</code> or <code>"$P_1$"</code> so they render in math italics.</li>
        <li><strong>Direction Vectors:</strong> Offset labels so they don't overlap lines! Use compass directions: <code>N</code>, <code>S</code>, <code>E</code>, <code>W</code>, <code>NE</code>, <code>NW</code>, <code>SE</code>, <code>SW</code>.</li>
      </ul>
    `,
    challengeHeading: 'Test Question 4: Labeled Right Triangle',
    challengePrompt: 'Draw a right triangle with vertices <code>A = (0,0)</code>, <code>B = (4,0)</code>, and <code>C = (0,3)</code>. Add dots and labels <code>"$A$"</code> (direction <code>SW</code>), <code>"$B$"</code> (direction <code>SE</code>), and <code>"$C$"</code> (direction <code>NW</code>).',
    hint: 'Use <code>dot("$A$", A, SW);</code> (or <code>dot(A); label("$A$", A, SW);</code>) for each of the three vertices.',
    starterCode: `size(150);\npair A = (0,0), B = (4,0), C = (0,3);\ndraw(A--B--C--cycle);\n// Add dots and labels for A, B, and C below:\n`,
    validate: (parsed) => {
      if (parsed.errors.length > 0) return { pass: false, msg: parsed.errors[0] };
      const hasTri = parsed.paths.some(p => p.closed && p.points.length === 3);
      if (!hasTri) {
        return { pass: false, msg: 'Make sure the triangle <code>A--B--C--cycle</code> is drawn.' };
      }
      if (parsed.labels.length < 3) {
        return { pass: false, msg: `Found ${parsed.labels.length} label(s). Make sure all three vertices A, B, and C are labeled!` };
      }
      return { pass: true, msg: 'Clean, publication-ready AoPS diagram! All three vertices are properly dotted and offset.' };
    }
  },
  {
    id: 5,
    type: 'quiz',
    badge: 'Checkpoint Quiz 2',
    title: 'Debugging Common TeXer Mistakes',
    xp: 100,
    content: `
      <p>Even experienced AoPS users run into compiler errors when rushing through a geometry problem. Look at the snippet below:</p>
      <div class="bg-slate-900 text-slate-100 p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto">
        size(150);<br>
        pair P = (2, 5);<br>
        draw(circle(P, 3))<br>
        label("$P$", P, N);
      </div>
    `,
    challengeHeading: 'Debugging Question: Why will AoPS fail to compile this?',
    challengePrompt: 'Identify the bug in the code snippet above:',
    hint: 'Check the end of every single line in the snippet.',
    options: [
      { text: 'Line 3 is missing a semicolon (;) at the end of draw(circle(P, 3)).', correct: true },
      { text: 'circle() cannot take a pair variable P as its center.', correct: false },
      { text: 'N is not a valid direction in Asymptote; you must write NORTH.', correct: false },
      { text: 'size(150) must always be placed at the bottom of the code.', correct: false }
    ]
  },
  {
    id: 6,
    type: 'code',
    badge: 'Final Boss Challenge',
    title: 'Construct an Inscribed Right Triangle (Thales’ Theorem)',
    xp: 250,
    content: `
      <p>You've learned coordinates, circles, pens, variables, filling, and labels! Put everything together in a classic contest-math configuration: <strong>Thales' Theorem</strong> (a triangle inscribed in a circle with the diameter as its hypotenuse).</p>
      <p>Remember:</p>
      <ul class="list-disc pl-5 space-y-1">
        <li>A circle centered at <code>(0,0)</code> with radius <code>5</code> passes through <code>(-5,0)</code>, <code>(5,0)</code>, and <code>(3,4)</code> (since $3^2 + 4^2 = 5^2$).</li>
        <li>You can combine <code>draw</code>, <code>filldraw</code>, <code>dashed</code>, and <code>dot</code> in the same diagram!</li>
      </ul>
    `,
    challengeHeading: 'Final Challenge: Complete Contest Diagram',
    challengePrompt: 'Construct the full diagram:<br>1. Draw a circle centered at <code>(0,0)</code> with radius <code>5</code>.<br>2. Define <code>A = (-5,0)</code>, <code>B = (5,0)</code>, and <code>C = (3,4)</code>.<br>3. Shade triangle <code>A--B--C--cycle</code> with <code>lightblue</code> fill and <code>blue</code> border.<br>4. Draw a <code>dashed</code> segment from the origin <code>(0,0)</code> to <code>C</code>.<br>5. Label <code>"$A$"</code> (<code>W</code>), <code>"$B$"</code> (<code>E</code>), and <code>"$C$"</code> (<code>NE</code>).',
    hint: 'Build it step by step: draw the circle first, then use <code>filldraw(A--B--C--cycle, lightblue, blue);</code>, then draw <code>(0,0)--C</code> with <code>dashed</code>, and finally add your three <code>dot</code> labels.',
    starterCode: `size(180);\npair O = (0,0), A = (-5,0), B = (5,0), C = (3,4);\n// 1. Circle radius 5\n\n// 2. Shaded triangle ABC\n\n// 3. Dashed median OC\n\n// 4. Labels for A, B, C\n`,
    validate: (parsed) => {
      if (parsed.errors.length > 0) return { pass: false, msg: parsed.errors[0] };
      const hasCircle = parsed.circles.some(c => Math.abs(c.r - 5) < 0.01);
      const hasShadedTri = parsed.paths.some(p => p.closed && p.fillColor && p.points.length === 3);
      const hasDashed = parsed.paths.some(p => p.dashed && p.points.length >= 2);
      const hasLabels = parsed.labels.length >= 3;

      if (!hasCircle) return { pass: false, msg: 'Step 1 missing: Draw the circle of radius 5 centered at (0,0).' };
      if (!hasShadedTri) return { pass: false, msg: 'Step 2 missing: Use <code>filldraw</code> to shade triangle ABC.' };
      if (!hasDashed) return { pass: false, msg: 'Step 3 missing: Draw the <code>dashed</code> segment from (0,0) to C.' };
      if (!hasLabels) return { pass: false, msg: 'Step 4 missing: Add dots and labels for A, B, and C.' };

      return { pass: true, msg: 'Masterful! You constructed a complete, contest-grade AoPS Asymptote diagram from scratch!' };
    }
  }
];


