/* CMPUT 201: Practical Programming Methodology.
   Based on the FALL 2026 section A1 syllabus (Henry Tang). Winter's can differ: re-check when it is posted.
   That syllabus has no topic list and no due dates, so none are entered here.
   Times are 24-hour "HH:MM", dates "YYYY-MM-DD". Days: 0 = Sun, 1 = Mon … 6 = Sat. */
addCourse({
  key: "cmput201",                 // used in ids and file names: never change it once you have ticks
  plan: {
    cards: [
      { title: "Class info", sub: "Winter 2027 timetable", html: `
        <ul class="cc-ul">
          <li><b>Lecture</b> LEC B1 (75584): Mon, Wed, Fri 1:00–1:50 p.m., NRE 1-001</li>
          <li><b>Lab</b> LAB H04 (77592): Thu 2:00–4:50 p.m., UCOMM 2-086</li>
          <li><b>Instructor:</b> Henry Tang</li>
          <li><b>Runs:</b> Jan 4 to Apr 9, 2027</li>
        </ul>` },
      { title: "How the course works", sub: "Fall 2026 syllabus", html: `
        <ul class="cc-ul">
          <li>C (the C99 standard) and Unix/Linux tools. The syllabus calls the workload <b>heavy</b> and the level medium to high.</li>
          <li><b>9 quizzes</b> and <b>9 lab exercises</b> at 2% each, so something is due most weeks.</li>
          <li><b>2 assignments</b> (9% each), <b>2 midterms</b> (10% each) and a <b>30% final</b>. There is no re-examination.</li>
          <li><b>No late submissions.</b> Remark requests: within 7 days of the marking.</li>
          <li>Labs and assignments live in private GitHub repos. The TA marks whatever is <b>pushed at the deadline</b>, and you demo labs from that version.</li>
          <li>Keep the repos private, even after the course.</li>
          <li>Every quiz has a practice quiz. Midterm 2 and the final have sample written questions, without full answers.</li>
          <li>AI is allowed for your own studying, but not for anything you hand in. You can lose marks for code you can't explain.</li>
        </ul>` },
      { title: "Books", html: `
        <ul class="cc-ul">
          <li><b>Required:</b> C Programming: A Modern Approach, 2nd edition, K. N. King (ISBN 9780393979503). Comes through Course Material Access on Canvas unless you opt out.</li>
          <li><b>Recommended:</b> Introduction to Algorithms, 4th edition, Cormen and others.</li>
        </ul>` },
    ],
    must: [
      ["Compare the Winter syllabus with this page", "First week: weights, instructor, midterm dates"],
      ["Add the real due dates to the planner", "Quizzes, labs, assignments and midterms"],
      ["Check exam dates against Ramadan and Eid", "Expected Feb 8 to Mar 9. Register for a religious accommodation right away if one clashes"],
      ["Decide on Course Material Access", "Opt out only if the book costs you less elsewhere. Check the opt-out deadline"],
      ["Compile and run a C program on Linux", "Before the first lab: gcc, a terminal and an editor"],
      ["Set up GitHub for the course", "Join the course organization, then clone, commit and push once as a test"],
    ],
    // The syllabus has no topic list. These follow the required book (King, 2nd ed.): adjust once the Winter schedule is out.
    check: [
      ["C basics (King ch. 2–10)", [
        ["Tools", "Compile with gcc and warnings on", "Commit and push a repo from the terminal", "Test a program with < input, > output and diff"],
        ["Core C", "Use printf and scanf formats correctly", "Predict integer division, casts and overflow", "Write loops and switch statements without looking anything up", "Pass an array to a function and explain what is really passed", "Explain local, static and global variables", "Write and trace a recursive function"],
      ]],
      ["Pointers and memory (King ch. 11–17)", [
        ["Pointers and strings", "Draw a memory diagram for pointer code", "Use pointer arithmetic to walk an array", "Write strlen and strcpy yourself", "Explain why a string needs its null character"],
        ["Structs and the heap", "Split a program into .c and .h files with a Makefile", "Define a struct and use -> correctly", "Use malloc and free with no leaks", "Build, search and delete from a linked list", "Find a memory bug with gdb or valgrind"],
      ]],
      ["May also come up", [
        ["Not named in the syllabus", "Set, clear and test a bit", "Read and write records in a binary file", "Give the Big-O of a loop", "Write binary search without a bug", "Insert, search and free a binary search tree"],
      ]],
    ],
  },

  recapTitle: "Quick recap",   // the syllabus doesn't say what is allowed in exams

  // Crash course. The syllabus has no topic list, so this follows the required book (King, 2nd ed.) plus the
  // calendar description (abstract data types, Unix tools). Every program shown was compiled and run (C99).
  lessonGroups: [["b0", "Tools: Linux and git"], ["b1", "Part 1: C basics"], ["b2", "Part 2: Pointers and strings"], ["b3", "Part 3: Bigger programs"], ["b4", "Part 4: The heap and data structures"]],
  lessons: [
    /* ---------- Tools ---------- */
    {
      id: "c-unix", ex: "b0", t: "Linux commands you need",
      vids: [
        ["NetworkChuck: 60 Linux Commands you NEED to know (in 10 minutes)", "https://www.youtube.com/watch?v=gd7BXuUQ91w", "11 min, fast overview"],
        ["DevOps Journey: Linux Basics: How to use Linux Standard Input and Output", "https://www.youtube.com/watch?v=YYz8Y_UBrvw", "6 min"],
      ],
      plain: "On the lab machines you work by typing. Every command has the same shape: <b>name, options, then what to use it on</b>, like <code>ls -l lab1</code>. Learn about fifteen of them and you can do the whole course.",
      sym: [
        ["<code>pwd</code>, <code>ls -l</code>, <code>ls -a</code>", "Where am I? What is here? Show hidden files too", ""],
        ["<code>cd lab1</code>, <code>cd ..</code>, <code>cd</code>", "Go in, go up one, go home", "<code>~</code> is your home folder"],
        ["<code>mkdir lab2</code>", "Make a folder", ""],
        ["<code>cp a b</code>, <code>mv a b</code>", "Copy; move or rename", "Both <b>replace</b> b without asking"],
        ["<code>rm a</code>, <code>rm -r dir</code>", "Delete a file or a folder", "There is <b>no trash</b>"],
        ["<code>cat f</code>, <code>less f</code>", "Show a file; scroll through it", "q leaves less"],
        ["<code>grep -n word *.c</code>", "Find a word, with line numbers", "<code>*.c</code> means every .c file here"],
        ["<code>diff a b</code>", "Show how two files differ", "Prints nothing if they are the same"],
        ["<code>chmod +x run.sh</code>", "Allow a script to be run", "Then <code>./run.sh</code>"],
        ["<code>man 3 printf</code>", "The manual page", "Section 3 is C functions"],
      ], symTitle: "The commands", symHead: ["Type", "What it does", "Note"],
      deep: [{ title: "redirection and pipes", body: `
          <p>Every program has an input and an output. Normally they are the keyboard and the screen. You can point them somewhere else, and <b>the C code doesn't change</b>.</p>
          <pre>./add &lt; t1.in             scanf reads from t1.in
./add &gt; out.txt           printf writes to out.txt (erases it first)
./add &gt;&gt; out.txt          printf adds to the end of out.txt
./add 2&gt; err.txt          only stderr goes to err.txt
ls *.c | wc -l            the output of ls becomes the input of wc</pre>
          <p>The last one is a <b>pipe</b>. <code>wc -l</code> counts lines, so together they count your .c files.</p>` }],
      learn: ["<b>Tab</b> finishes a file name for you, and the <b>up arrow</b> brings back old commands.", "<b>Ctrl-C</b> stops a program stuck in a loop. <b>Ctrl-D</b> on an empty line means end of input.", "<code>./prog</code> means \"prog in this folder\". <code>.</code> is here, and <code>..</code> is one folder up.", "A program's return value is saved in <code>$?</code>. 0 means success.", "<code>ls -l</code> starts with permissions such as <code>-rw-r--r--</code>: read, write and execute for you, your group and everyone else."],
      shown: { title: "testing your program without typing the input every time", body: `
        <p><code>add.c</code> reads two numbers and prints their sum. Put the input in <code>t1.in</code> and the answer you expect in <code>t1.want</code>.</p>
        <pre>gcc -Wall -Wextra -std=c99 -g -o add add.c
./add &lt; t1.in &gt; t1.out
diff t1.out t1.want</pre>
        <p>If diff prints nothing, the test passed. If t1.want says 8 but the program printed 7, you get:</p>
        <pre>1c1
&lt; 7
---
&gt; 8</pre>
        <p>Line 1 changed: <code>&lt;</code> is the first file (your output) and <code>&gt;</code> is the second (expected).</p>` },
      more: [{ title: "a script that runs every test", body: `
        <pre>#!/bin/bash
for t in *.in; do
    ./add &lt; "$t" | diff - "\${t%.in}.want" &gt; /dev/null &amp;&amp; echo "$t ok" || echo "$t FAIL"
done</pre>
        <p>Save it as <code>run.sh</code>, type <code>chmod +x run.sh</code> once, then <code>./run.sh</code>. Without the chmod you get "permission denied". The <code>-</code> tells diff to read from the pipe, and <code>\${t%.in}</code> is the name without its ending.</p>` }],
      guided: { q: "<p>Write one command that runs <code>./prog</code> with input from <code>in.txt</code>, keeps only the lines containing \"error\", and saves them in <code>bad.txt</code>.</p>", steps: ["Input from a file: <code>./prog &lt; in.txt</code>.", "Send its output to grep: <code>| grep error</code>.", "Save what is left: <code>&gt; bad.txt</code>."], ans: "<code>./prog &lt; in.txt | grep error &gt; bad.txt</code>" },
      checks: [
        { q: "<code>report.txt</code> already has text in it. What does <code>./prog &gt; report.txt</code> do?", opts: ["Adds to the end", "Erases it, then writes the new output", "Asks you first", "Fails"], a: 1, why: "Use <code>&gt;&gt;</code> to add to the end." },
        { q: "Your program is stuck in an infinite loop. What do you press?", opts: ["Ctrl-D", "Esc", "q", "Ctrl-C"], a: 3, why: "Ctrl-D only says that the input has ended." },
        { q: "What does <code>diff a.txt b.txt</code> print when the files are identical?", opts: ["Nothing", "0", "\"same\"", "Both files"], a: 0, why: "No output means no differences." },
        { q: "What does <code>cp lab1.c lab2.c</code> do if lab2.c already exists?", opts: ["Fails", "Adds lab1.c to its end", "Replaces lab2.c without asking", "Makes lab2.c.1"], a: 2, why: "Use <code>cp -i</code> if you want to be asked first." },
      ],
      links: [["MIT: The Missing Semester (shell, scripting, git)", "https://missing.csail.mit.edu/"]],
      traps: ["<code>gcc -o lab1.c lab1.c</code> can wipe out your source file. The name after <code>-o</code> is the <b>output</b>.", "Typing <code>rm * .o</code> (with a space) deletes everything in the folder.", "Expecting <code>&gt;</code> to catch error messages. Those go to stderr, so use <code>2&gt;</code>."],
      sheet: "< input from file, > output to file (erases), >> append, 2> errors, | pipe. Ctrl-C stop, Ctrl-D end of input. diff prints nothing when files match. chmod +x script, then ./script.",
    },
    {
      id: "c-git", ex: "b0", t: "Git: saving and handing in work",
      vids: [
        ["ByteByteGo: How Git Works: Explained in 4 Minutes", "https://www.youtube.com/watch?v=e9lnsKot_SQ", "4 min"],
        ["codebasics: Git Tutorial 4: Basic Commands: add, commit, push", "https://www.youtube.com/watch?v=eL_0Ok_Gkas", "17 min"],
        ["Philomatics: Never fear merge conflicts again - git merge/pull tutorial", "https://www.youtube.com/watch?v=DloR0BOGNU0", "5 min"],
      ],
      plain: "Git keeps snapshots of your folder, called <b>commits</b>. GitHub holds a copy online. Committing saves on <b>your</b> machine only. Pushing sends it to GitHub, and that is what the TA marks.",
      sym: [
        ["<code>git clone URL</code>", "Download the repo, once", ""],
        ["<code>git status</code>", "What changed? What is ready?", "Type it all the time"],
        ["<code>git add add.c</code>", "Choose what goes in the next commit", "\"Staging\""],
        ["<code>git commit -m \"message\"</code>", "Take the snapshot", "Only what you added"],
        ["<code>git push</code>", "Send your commits to GitHub", "Not handed in until you do"],
        ["<code>git pull</code>", "Get commits from GitHub", "Before you start on another machine"],
        ["<code>git log --oneline</code>", "List the commits", ""],
        ["<code>git diff</code>", "Show changes you haven't added yet", ""],
      ], symTitle: "The commands", symHead: ["Type", "What it does", "Note"],
      figs: [{ title: "where your work is", svg: `<svg viewBox="0 0 640 110" role="img" aria-label="Files go to the staging area with git add, to your commits with git commit, and to GitHub with git push">
        <g fill="none" stroke-width="2"><rect x="8" y="34" width="110" height="44" rx="6" stroke="var(--line)"/><rect x="180" y="34" width="110" height="44" rx="6" stroke="var(--line)"/><rect x="352" y="34" width="110" height="44" rx="6" stroke="var(--line)"/><rect x="524" y="34" width="110" height="44" rx="6" stroke="var(--blue)"/>
        <path d="M120 56H174M167 51l8 5-8 5M292 56H346M339 51l8 5-8 5M464 56H518M511 51l8 5-8 5" stroke="var(--fg)"/></g>
        <g text-anchor="middle"><text x="63" y="61" class="t">your files</text><text x="235" y="61" class="t">staged</text><text x="407" y="61" class="t">commits</text><text x="579" y="61" class="t b">GitHub</text><text x="147" y="28" class="m">git add</text><text x="319" y="28" class="m">git commit</text><text x="491" y="28" class="m">git push</text><text x="235" y="98" class="m">on your machine</text><text x="579" y="98" class="m">what gets marked</text></g></svg>`, cap: "Three steps, in this order. Stop before the last one and nothing has been handed in." }],
      learn: ["Commit small steps with messages that say what changed, like \"Handle empty input\".", "Put compiled programs and .o files in a file named <code>.gitignore</code> (one name or pattern per line), so they never get committed.", "Commit and push early. A half-finished lab on GitHub beats a finished one on your laptop.", "Keep the course repo <b>private</b>. The syllabus says so, even after the course ends."],
      shown: { title: "handing in a lab", body: `
        <pre>git clone https://github.com/…/lab1.git
cd lab1
                     (write add.c, compile it, test it)
git status --short
git add add.c
git commit -m "Add numbers from input"
git push
git status</pre>
        <p>The first status shows <code>?? add.c</code>: git sees the file but isn't tracking it. After <code>git add</code> it shows <code>A&nbsp; add.c</code>.</p>
        <p>The last status is your check. If it says this, you are <b>not</b> done:</p>
        <pre>Your branch is ahead of 'origin/main' by 1 commit.
  (use "git push" to publish your local commits)</pre>
        <p>Then open the repo on github.com and look at the file. That is the version the TA sees.</p>` },
      more: [{ title: "when the push is rejected", body: `
        <pre> ! [rejected]        main -&gt; main (fetch first)</pre>
        <p>GitHub has a commit that you don't have, maybe from your other computer. Nothing is lost:</p>
        <pre>git pull
git push</pre>
        <p>If both sides changed the <b>same lines</b>, git stops with a <b>merge conflict</b> and marks the place in the file:</p>
        <pre>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
your version
=======
the version from GitHub
&gt;&gt;&gt;&gt;&gt;&gt;&gt; (the other commit)</pre>
        <p>Edit the file so it is right, delete the three marker lines, compile, then add, commit and push.</p>` }],
      guided: { q: "<p>You edited <code>list.c</code> and <code>list.h</code>, then typed <code>git add list.c</code> and <code>git commit -m \"Fix delete\"</code>. A friend clones your repo and it doesn't compile. Give two possible reasons.</p>", steps: ["Which files were in the commit? Only list.c was added.", "Did the commit leave your machine? There was no push."], ans: "list.h was never added, so the commit has the new .c with the old .h. And without <code>git push</code>, GitHub still has the old version of both. Fix: add list.h, commit, push." },
      checks: [
        { q: "It is 11:58 p.m. and the lab is due at 11:59. You have added and committed. What is left?", opts: ["Nothing", "<code>git status</code>", "<code>git push</code>", "<code>git pull</code>"], a: 2, why: "The commit is only on your machine until you push." },
        { q: "What does <code>git add</code> do?", opts: ["Marks changes for the next commit", "Creates a new empty file", "Uploads the file", "Downloads new commits"], a: 0, why: "Nothing is saved until the commit, and nothing is online until the push." },
        { q: "Which of these should be in <code>.gitignore</code>?", opts: ["<code>Makefile</code>", "<code>list.h</code>", "<code>README</code>", "<code>*.o</code>"], a: 3, why: "Object files can always be rebuilt from the source." },
      ],
      links: [["Pro Git, the free official book (chapters 1 to 3)", "https://git-scm.com/book/en/v2"]],
      traps: ["Committing but not pushing.", "Copying a repo's files into a new folder instead of cloning it.", "Fixing git problems by deleting things at 11:50 p.m. Copy the folder somewhere safe first, then try."],
      sheet: "status -> add -> commit -m -> push -> check on GitHub. Committed is NOT handed in. Rejected push: pull, then push. Ignore *.o and programs.",
    },

    /* ---------- Part 1 ---------- */
    {
      id: "c-compile", ex: "b1", t: "Compiling and running C",
      vids: [
        ["EngMicroLectures: Compiling, assembling, and linking", "https://www.youtube.com/watch?v=N2y6csonII4", "7 min"],
        ["ProgrammingKnowledge2: How to Compile and Run C program Using GCC on Ubuntu (Linux)", "https://www.youtube.com/watch?v=oLjN6jAg-sY", "5 min"],
      ],
      plain: "Python runs your file directly. C is different: a <b>compiler</b> first turns your whole file into a program, and then you run that program. Many mistakes get caught in the first step, before anything runs.",
      sym: [
        ["<code>-Wall -Wextra</code>", "Turn on warnings", "Always. Warnings are usually real bugs"],
        ["<code>-std=c99</code>", "Use the C99 standard, as in this course", "Always"],
        ["<code>-g</code>", "Keep line numbers for the debugger", "While developing"],
        ["<code>-o name</code>", "Name the program", "Without it you get <code>a.out</code>"],
        ["<code>-c</code>", "Compile to a <code>.o</code> file, don't link", "Programs with several files"],
      ], symTitle: "The gcc options you need", symHead: ["Option", "What it does", "When"],
      deep: [{ title: "from source to program", body: `
        <p><b>1. Preprocess:</b> lines starting with <code>#</code> are handled. <code>#include</code> pastes in a file and <code>#define</code> replaces text.</p>
        <p><b>2. Compile:</b> your C becomes machine code in an object file (<code>.o</code>). Syntax and type errors show up here.</p>
        <p><b>3. Link:</b> object files and libraries are joined into one program. \"undefined reference to …\" means a function was declared but its code was never found.</p>` }],
      shown: { title: "your first program", body: `
        <pre>#include &lt;stdio.h&gt;          // declares printf

int main(void) {            // every program starts here
    printf("Hello, C!\\n");  // \\n ends the line
    return 0;               // 0 tells the shell "it worked"
}</pre>
        <p>In the terminal:</p>
        <pre>gcc -Wall -Wextra -std=c99 -g -o hello hello.c
./hello</pre>
        <p>Output:</p><pre>Hello, C!</pre>
        <p><code>./</code> means \"the program in <b>this</b> folder\".</p>` },
      learn: ["Terminal basics: <code>pwd</code> (where am I), <code>ls</code> (list files), <code>cd dir</code>, <code>mkdir dir</code>, <code>cp a b</code>, <code>mv a b</code>, <code>rm file</code> (no undo!), <code>man 3 printf</code> (manual).", "<code>./prog &lt; in.txt</code> feeds a file in as input. <code>./prog &gt; out.txt</code> saves the output.", "<code>echo $?</code> right after a program shows what <code>main</code> returned.", "Fix the <b>first</b> compiler error first. The later ones are often caused by it."],
      guided: { q: "<p>You run <code>gcc -o app main.c</code> and get \"undefined reference to <code>area</code>\". The function <code>area</code> is written in <code>shapes.c</code>. What went wrong?</p>", steps: ["\"Undefined reference\" is a <b>linker</b> message, so main.c itself compiled.", "The linker looked for the code of <code>area</code> in what you gave it: only main.c.", "It needs shapes.c too."], ans: "Compile both files: <code>gcc -Wall -Wextra -std=c99 -o app main.c shapes.c</code>" },
      checks: [
        { q: "Which step handles <code>#include</code>?", opts: ["Linking", "Preprocessing", "Running", "Debugging"], a: 1, why: "The preprocessor pastes the header in before real compiling starts." },
        { q: "You edit <code>hello.c</code> and run <code>./hello</code>, but nothing changed. Why?", opts: ["The terminal has to be restarted", "printf is broken", "You need sudo", "You didn't compile again"], a: 3, why: "<code>./hello</code> is the old program until you rebuild it." },
        { q: "What does <code>return 0;</code> in <code>main</code> mean?", opts: ["The program succeeded", "The program failed", "Print 0", "Restart"], a: 0, why: "0 means success to the shell. Any other value signals an error." },
      ],
      traps: ["Ignoring warnings because \"it still runs\".", "<code>gcc -o hello.c hello</code> can overwrite your source file. The name after <code>-o</code> is the <b>output</b>.", "Forgetting the semicolon. The error often points to the <b>next</b> line."],
      sheet: "gcc -Wall -Wextra -std=c99 -g -o prog prog.c, then ./prog. Preprocess -> compile -> link. Undefined reference = linker can't find the code.",
    },
    {
      id: "c-types", ex: "b1", t: "Types, division and casts",
      vids: [
        ["Portfolio Courses: Type Casting", "https://www.youtube.com/watch?v=xKOPZ4mEH3I", "8 min"],
        ["Neso Academy: Exceeding The Valid Range of Data Types", "https://www.youtube.com/watch?v=nwfoxcXgs8o", "8 min"],
      ],
      plain: "In C every variable has a fixed type and a fixed size. That makes C fast, but it means dividing two integers <b>throws away the decimals</b>, and numbers that get too big don't fit.",
      sym: [
        ["<code>char</code>", "1 byte: a letter, or a tiny integer", "<code>%c</code> or <code>%d</code>"],
        ["<code>int</code>", "Usually 4 bytes: about ±2.1 billion", "<code>%d</code>"],
        ["<code>unsigned int</code>", "Same size, but never negative", "<code>%u</code>"],
        ["<code>long</code>", "8 bytes on 64-bit Linux", "<code>%ld</code>"],
        ["<code>double</code>", "8 bytes, about 15 digits", "<code>%f</code>"],
        ["<code>size_t</code>", "Unsigned type for sizes and lengths", "<code>%zu</code>"],
      ], symTitle: "The types you'll use", symHead: ["Type", "What it holds", "printf"],
      shown: { title: "division and casts", body: `
        <pre>int a = 7, b = 2;
printf("%d\\n", a / b);             // both ints: drops the .5
printf("%d\\n", a % b);             // remainder
printf("%d\\n", -a / b);            // rounds toward zero, not down
printf("%.1f\\n", (double) a / b);  // cast first, then divide
printf("%.1f\\n", (double) (a / b)); // too late: already 3</pre><p>Output:</p><pre>3
1
-3
3.5
3.0</pre>
        <p>A <b>cast</b> like <code>(double) a</code> converts one value. If either side of <code>/</code> is a double, the division keeps its decimals.</p>` },
      more: [{ title: "wrap-around and characters", body: `
        <pre>unsigned int u = 0;
u = u - 1;                         // wraps around to the largest value
printf("%u\\n", u);
char c = 'A' + 1;                  // a char is a small integer
printf("%c %d\\n", c, c);</pre><p>Output:</p><pre>4294967295
B 66</pre>
        <p>Unsigned numbers wrap around like a car's odometer. Overflow of a <b>signed</b> int is worse: it is <b>undefined behaviour</b>, so anything may happen.</p>` }],
      qtypes: [{ title: "What does this expression equal?", spot: "An expression mixing ints, doubles and casts.",
        steps: ["Do the parts in order: brackets, casts, then <code>* / %</code> from left to right, then <code>+ −</code>.", "At each step, check the types of the <b>two</b> values involved.", "int with int gives an int, so drop the decimals. If one is a double, the result is a double.", "Storing a double in an int drops the decimals again."],
        ex: { q: "<code>5 / 2 * 2.0</code>", work: ["<code>5 / 2</code> first: both ints, so 2.", "<code>2 * 2.0</code>: one double, so 4.0."], ans: "4.0, not 5.0" } }],
      guided: { q: "<p><code>int sum = 17, n = 4; double avg = sum / n;</code> What is <code>avg</code>, and how do you fix it?</p>", steps: ["The right side is worked out first: int / int = 4.", "Only then is it converted to a double: 4.0.", "Make one side a double <b>before</b> dividing."], ans: "<code>avg</code> is 4.0. Write <code>(double) sum / n</code> to get 4.25." },
      checks: [
        { q: "What is <code>9 / 4 + 9 % 4</code>?", opts: ["3.25", "4", "3", "2"], a: 2, why: "9/4 is 2 and 9%4 is 1." },
        { q: "What does <code>(double) (1 / 2)</code> give?", opts: ["0.5", "0.0", "1.0", "A compiler error"], a: 1, why: "1/2 is already 0 before the cast happens." },
        { q: "<code>char c = 'a'; c = c + 2;</code> What is <code>c</code>?", opts: ["'c'", "'a2'", "2", "An error"], a: 0, why: "Characters are small integers, and the letters are in order." },
        { q: "What happens when a signed <code>int</code> overflows?", opts: ["It always wraps to negative", "It becomes a long", "The program always stops", "Undefined behaviour"], a: 3, why: "Only unsigned types are guaranteed to wrap." },
      ],
      traps: ["Casting after the division instead of before.", "Comparing signed with unsigned: in <code>-1 &lt; 1u</code>, the −1 turns into a huge number, so the result is false.", "Testing doubles with <code>==</code>. Rounding makes 0.1 + 0.2 differ from 0.3.", "Using a variable before giving it a value. It holds garbage, not 0."],
      sheet: "int/int drops decimals (toward 0). Cast BEFORE dividing. Unsigned wraps; signed overflow = undefined behaviour. char is a small int.",
    },
    {
      id: "c-io", ex: "b1", t: "printf and scanf",
      vids: [
        ["Portfolio Courses: printf Basics", "https://www.youtube.com/watch?v=ycKZKDCMMzM", "17 min"],
        ["Portfolio Courses: scanf Basics", "https://www.youtube.com/watch?v=jr0hX1iMxrE", "10 min"],
      ],
      plain: "Both use a <b>format string</b> with placeholders like <code>%d</code>. <code>printf</code> fills them in to print. <code>scanf</code> uses them to read input, and it needs the <b>address</b> of each variable, because it has to change it.",
      sym: [
        ["<code>int</code>", "<code>%d</code>", "<code>%d</code>"],
        ["<code>double</code>", "<code>%f</code>", "<code>%lf</code> (different!)"],
        ["<code>char</code>", "<code>%c</code>", "<code>\" %c\"</code> (the space skips blanks and newlines)"],
        ["string", "<code>%s</code>", "<code>%19s</code> for a <code>char[20]</code>"],
      ], symTitle: "The matching placeholders", symHead: ["Type", "printf", "scanf"],
      shown: { title: "width and precision", body: `
        <pre>int n = 42;
double x = 3.14159;
printf("[%d]\\n", n);
printf("[%5d]\\n", n);       // at least 5 wide, right-aligned
printf("[%-5d]\\n", n);      // left-aligned
printf("[%05d]\\n", n);      // padded with zeros
printf("[%.2f]\\n", x);      // 2 decimals
printf("[%8.2f]\\n", x);     // 8 wide and 2 decimals
printf("[%c][%s][%%]\\n", 'y', "yes");</pre><p>Output:</p><pre>[42]
[   42]
[42   ]
[00042]
[3.14]
[    3.14]
[y][yes][%]</pre>
        <p>The first number is the <b>minimum</b> width. The number after the dot is the decimals.</p>` },
      more: [{ title: "reading until the input ends", body: `
        <pre>int x, sum = 0;
while (scanf("%d", &amp;x) == 1) {   // 1 = one value was read
    sum += x;
}
printf("sum = %d\\n", sum);</pre><p>If the input is <code>3 4 5 done</code>:</p><pre>sum = 12</pre>
        <p><code>scanf</code> returns <b>how many values it read</b>. At \"done\" it returns 0, and at the end of the input it returns <code>EOF</code>. Both stop this loop.</p>` }],
      guided: { q: "<p>This program ignores what the user types for the second question. Why? <code>scanf(\"%d\", &amp;age); scanf(\"%c\", &amp;answer);</code></p>", steps: ["The user types 20 and presses Enter.", "<code>%d</code> reads 20 and leaves the newline waiting.", "<code>%c</code> reads any character at all, so it takes that newline."], ans: "Put a space before %c: <code>scanf(\" %c\", &amp;answer);</code>. The space skips all white space first." },
      checks: [
        { q: "What does <code>printf(\"[%6.1f]\", 2.75)</code> do?", opts: ["Prints 6 decimals", "Prints 2.75 exactly", "Prints with 1 decimal, at least 6 characters wide", "Causes an error"], a: 2, why: "Width 6, precision 1." },
        { q: "What is wrong with <code>scanf(\"%d\", x);</code> for an int <code>x</code>?", opts: ["Nothing", "It needs <code>&amp;x</code>", "It needs <code>%i</code>", "It needs a newline"], a: 1, why: "scanf must know <b>where</b> to store the value. Without &amp;, it treats x's value as an address." },
        { q: "The input is <code>7 cat</code>. What does <code>scanf(\"%d %d\", &amp;a, &amp;b)</code> return?", opts: ["1", "2", "0", "7"], a: 0, why: "Only one value matched. \"cat\" isn't a number." },
      ],
      traps: ["<code>%f</code> instead of <code>%lf</code> when scanning a double.", "Forgetting <code>&amp;</code> for ints and doubles. (An array name doesn't need it.)", "<code>%s</code> with no width limit. A long word overflows the array.", "Looping on <code>!= EOF</code>. Bad input returns 0 forever and the loop never ends."],
      sheet: "scanf needs &x and returns how many values it read. double: printf %f, scanf %lf. ' %c' skips blanks. %8.2f = width 8, 2 decimals.",
    },
    {
      id: "c-flow", ex: "b1", t: "Conditions and loops",
      vids: [
        ["Neso Academy: for and while Loops", "https://www.youtube.com/watch?v=qUPXsPtWGoY", "7 min"],
        ["Neso Academy: Conditionals (Switch)", "https://www.youtube.com/watch?v=-JMSaLRqsgo", "7 min"],
        ["Neso Academy: Loop Control Statements − break and continue", "https://www.youtube.com/watch?v=obJcPlAtGVM", "8 min"],
      ],
      plain: "These work much like Python, with braces instead of indentation. The big difference is what counts as true: <b>0 is false and everything else is true</b>. That lets small typos compile and quietly do the wrong thing.",
      sym: [
        ["<code>&amp;&amp;</code>, <code>||</code>, <code>!</code>", "and, or, not", "Stops as soon as the answer is known"],
        ["<code>i++</code>", "Use i, then add 1", "<code>++i</code> adds 1 first"],
        ["<code>break</code>", "Leave the loop or switch now", "Only the innermost one"],
        ["<code>continue</code>", "Skip to the next round", "A for loop still does its update step"],
        ["<code>do { } while (c);</code>", "Runs the body, then checks", "Always runs at least once"],
      ], symTitle: "What to know", symHead: ["Code", "Meaning", "Detail"],
      shown: { title: "adding the digits of a number", body: `
        <pre>int n = 4096, sum = 0;
while (n &gt; 0) {
    sum += n % 10;    // take the last digit
    n /= 10;          // drop the last digit
}
printf("%d\\n", sum);</pre><p>Output:</p><pre>19</pre>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Round</th><th>n before</th><th>digit</th><th>sum</th><th>n after</th></tr></thead><tbody><tr><td>1</td><td>4096</td><td>6</td><td>6</td><td>409</td></tr><tr><td>2</td><td>409</td><td>9</td><td>15</td><td>40</td></tr><tr><td>3</td><td>40</td><td>0</td><td>15</td><td>4</td></tr><tr><td>4</td><td>4</td><td>4</td><td>19</td><td>0</td></tr></tbody></table></div>
        <p>Making a table like this is the safest way to answer \"what does it print?\" questions.</p>` },
      more: [{ title: "switch and fall-through", body: `
        <pre>int day = 6;
switch (day) {
    case 6:                       // no break: falls into case 7
    case 7:  printf("weekend\\n");
             break;
    default: printf("weekday\\n");
}</pre><p>Output:</p><pre>weekend</pre>
        <p>Without a <code>break</code>, C keeps going into the next case. Here that is useful. Usually it is a bug.</p>` }],
      guided: { q: `<p>What does this print?</p><pre>int x = 1;
switch (x) {
    case 1: printf("one ");
    case 2: printf("two ");
            break;
    case 3: printf("three ");
}</pre>`, steps: ["x is 1, so it jumps to <code>case 1</code> and prints \"one \".", "There is no break, so it falls into <code>case 2</code> and prints \"two \".", "Now there is a <code>break</code>, so it leaves the switch."], ans: "<code>one two</code>" },
      checks: [
        { q: "<code>int x = 5; if (x = 0) printf(\"A\"); else printf(\"B\");</code> What does it print?", opts: ["A", "Nothing", "AB", "B"], a: 3, why: "<code>=</code> assigns. x becomes 0, the condition is 0 (false), so B prints. The test should be <code>==</code>." },
        { q: "How many times does <code>for (int i = 0; i &lt;= 5; i++)</code> run its body?", opts: ["6", "5", "4", "Forever"], a: 0, why: "i = 0, 1, 2, 3, 4, 5." },
        { q: "Why is <code>if (n != 0 &amp;&amp; 10 / n &gt; 2)</code> safe when n is 0?", opts: ["Division by 0 gives 0 in C", "The compiler removes it", "<code>&amp;&amp;</code> stops after the first false part", "It isn't safe"], a: 2, why: "This is called short-circuit evaluation. The division never happens." },
        { q: "In C, <code>1 &lt; x &lt; 10</code> with x = 50 is:", opts: ["False", "True", "An error", "Undefined"], a: 1, why: "<code>1 &lt; 50</code> is 1, and then <code>1 &lt; 10</code> is true. Write <code>1 &lt; x &amp;&amp; x &lt; 10</code>." },
      ],
      traps: ["<code>=</code> instead of <code>==</code> in a condition. <code>-Wall</code> warns about it.", "A stray semicolon: <code>while (n &gt; 0);</code> loops forever doing nothing.", "Forgetting braces. Only <b>one</b> statement belongs to an <code>if</code> without them, whatever the indentation.", "Forgetting <code>break</code> in a switch."],
      sheet: "0 is false, everything else true. = assigns, == compares. && and || short-circuit. switch falls through without break. i < n runs n times from 0.",
    },
    {
      id: "c-func", ex: "b1", t: "Functions and scope",
      vids: [
        ["Neso Academy: Call By Value & Call By Reference in C", "https://www.youtube.com/watch?v=HEiPxjVR8CU", "9 min"],
        ["Portfolio Courses: Variable Scope", "https://www.youtube.com/watch?v=IVJoByfBcZs", "10 min"],
        ["Portfolio Courses: Static Local Variables", "https://www.youtube.com/watch?v=Hm5Jc7ajZsk", "6 min"],
      ],
      plain: "C always passes <b>copies</b>. A function gets its own copy of each argument, works on it, and the copy disappears when it returns. So a function can't change your variable unless you give it the variable's address (that's Part 2).",
      sym: [
        ["Local", "Inside a block <code>{ }</code>", "Until the block ends. Starts as garbage"],
        ["<code>static</code> local", "Inside its function", "The whole program. Starts at 0"],
        ["Global", "From its declaration to the end of the file", "The whole program. Starts at 0"],
      ], symTitle: "Where variables live", symHead: ["Kind", "Where you can use it", "How long it lasts"],
      shown: { title: "copies and static", body: `
        <pre>#include &lt;stdio.h&gt;

void add_one(int n) {       // n is a copy
    n = n + 1;
}

int next_id(void) {
    static int id = 100;    // set once, remembered between calls
    id++;
    return id;
}

int main(void) {
    int x = 5;
    add_one(x);
    printf("%d\\n", x);
    printf("%d\\n", next_id());
    printf("%d\\n", next_id());
    return 0;
}</pre><p>Output:</p><pre>5
101
102</pre>
        <p><code>add_one</code> changed only its own copy, so x is still 5. The <code>static</code> variable kept its value between the two calls.</p>` },
      learn: ["A function must be declared before you use it. A <b>prototype</b>, like <code>int max(int a, int b);</code>, does that. The full code can come later.", "Write <code>(void)</code> for no parameters. In C99, empty brackets mean \"not saying\", so the compiler can't check your calls.", "Each call gets its own <b>stack frame</b> for its locals. That is why recursion works, and why the locals are gone after the return."],
      guided: { q: `<p>What does this print?</p><pre>int x = 1;                  // global

int main(void) {
    int x = 2;              // hides the global x
    {
        int x = 3;          // hides both, only inside this block
        x++;
    }
    printf("%d\\n", x);
    return 0;
}</pre>`, steps: ["In <code>main</code>, the local x (2) hides the global one.", "The inner block makes a third x, sets it to 3 and adds 1.", "That x disappears at the closing brace, so the printf sees main's x."], ans: "<code>2</code>" },
      checks: [
        { q: "<code>void f(int n) { n = 9; }</code> After <code>int a = 4; f(a);</code>, what is <code>a</code>?", opts: ["9", "0", "4", "Garbage"], a: 2, why: "f changed a copy." },
        { q: "A <code>static int count = 0;</code> inside a function is set to 0:", opts: ["Once, before the program starts", "At every call", "Never", "Each time the function returns"], a: 0, why: "That is why it can count calls." },
        { q: "What does an uninitialized local <code>int</code> contain?", opts: ["Always 0", "NULL", "−1", "An unpredictable value"], a: 3, why: "Only globals and statics start at 0 automatically." },
      ],
      traps: ["Expecting a function to change your variable without a pointer.", "Returning the address of a local variable. It no longer exists after the return.", "Forgetting to <code>return</code> a value from a non-void function."],
      sheet: "C passes copies. Locals start as garbage and die at }. static locals keep their value, start at 0. Declare before use (prototype).",
    },
    {
      id: "c-arr", ex: "b1", t: "Arrays",
      vids: [
        ["Portfolio Courses: Array Basics", "https://www.youtube.com/watch?v=SqOphaInWOs", "14 min"],
        ["Portfolio Courses: Passing an Array to a Function", "https://www.youtube.com/watch?v=oe2bZKjiWrg", "10 min"],
      ],
      plain: "An array is a row of same-type boxes, side by side in memory. C <b>never checks</b> whether your index is inside it, and it doesn't remember the length for you. Keeping track is your job.",
      shown: { title: "finding the largest value", body: `
        <pre>#include &lt;stdio.h&gt;

int max(const int a[], int n) {     // a is really a pointer
    int best = a[0];
    for (int i = 1; i &lt; n; i++) {
        if (a[i] &gt; best) best = a[i];
    }
    return best;
}

int main(void) {
    int marks[] = {71, 88, 64, 90, 77};
    int n = sizeof(marks) / sizeof(marks[0]);   // 20 / 4
    printf("%d values, max %d\\n", n, max(marks, n));
    return 0;
}</pre><p>Output:</p><pre>5 values, max 90</pre>
        <p><code>sizeof(marks) / sizeof(marks[0])</code> gives the length, but <b>only where the array was declared</b>. Inside <code>max</code>, <code>a</code> is just a pointer, so the length has to be passed in as <code>n</code>.</p>` },
      learn: ["An array of length n has indexes 0 to n − 1.", "<code>int a[5] = {1, 2};</code> sets the rest to 0. <code>int a[5];</code> alone, as a local, holds garbage.", "You can't copy an array with <code>=</code>. Use a loop or <code>memcpy</code>.", "A function <b>can</b> change the caller's array. <code>const</code> in the parameter promises that it won't.", "2D: <code>int g[3][4];</code> is 3 rows of 4. As a parameter you must give the columns: <code>int g[][4]</code>."],
      guided: { q: `<p>What does this print?</p><pre>void change(int a[], int n) {
    a[0] = 99;
    n = 0;
}

int main(void) {
    int v[3] = {1};         // the rest become 0
    int n = 3;
    change(v, n);
    printf("%d %d %d, n = %d\\n", v[0], v[1], v[2], n);
    return 0;
}</pre>`, steps: ["<code>v</code> starts as 1, 0, 0.", "<code>a</code> points at the real <code>v</code>, so <code>a[0] = 99</code> changes it.", "<code>n</code> is a copy, so setting it to 0 does nothing outside."], ans: "<code>99 0 0, n = 3</code>" },
      checks: [
        { q: "<code>int a[10];</code> What does <code>a[10] = 5;</code> do?", opts: ["Makes the array longer", "Undefined behaviour: it writes outside the array", "Always gives a compiler error", "Sets the last element"], a: 1, why: "The last element is a[9]. C may crash, or quietly damage another variable." },
        { q: "Inside <code>void f(int a[])</code>, <code>sizeof(a)</code> gives:", opts: ["The size of the whole array", "The number of elements", "0", "The size of a pointer"], a: 3, why: "Usually 8 on a 64-bit machine, whatever the array's length." },
        { q: "<code>int a[4] = {7};</code> What is <code>a[3]</code>?", opts: ["0", "7", "Garbage", "An error"], a: 0, why: "When you give some values, the rest are set to 0." },
      ],
      traps: ["Looping with <code>i &lt;= n</code>. It should be <code>i &lt; n</code>.", "Using <code>sizeof</code> on an array parameter.", "Trusting a program because it didn't crash. Writing out of bounds can seem to work for weeks."],
      sheet: "Indexes 0..n-1, no bounds checks. Length = sizeof(a)/sizeof(a[0]) only where declared. Functions get a pointer, so pass n. {1} fills the rest with 0.",
    },
    {
      id: "c-recur", ex: "b1", t: "Recursion",
      vids: [
        ["CS50: Recursion - CS50 Shorts", "https://www.youtube.com/watch?v=mz6tAJMVmfM", "14 min"],
        ["Portfolio Courses: Recursion", "https://www.youtube.com/watch?v=STWnc6ZY2fw", "11 min"],
        ["Portfolio Courses: Sum Array Elements Using Recursion", "https://www.youtube.com/watch?v=cAVpNjpOiZU", "5 min"],
      ],
      plain: "A recursive function calls <b>itself</b> on a smaller version of the same problem. It needs two things: a <b>base case</b> that answers directly and stops, and a step that gets closer to it. Trust that the smaller call works, and only ask how to finish from there.",
      shown: { title: "adding up an array", body: `
        <pre>#include &lt;stdio.h&gt;

int sum(const int a[], int n) {
    if (n == 0) return 0;               // base case: nothing to add
    return a[n - 1] + sum(a, n - 1);    // last item + the rest
}

int main(void) {
    int a[] = {4, 7, 1};
    printf("%d\\n", sum(a, 3));
    return 0;
}</pre><p>Output:</p><pre>12</pre>
        <p>Each call waits for the one below it. The answers come back in reverse order:</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Call</th><th>Does</th><th>Returns</th></tr></thead><tbody><tr><td><code>sum(a, 3)</code></td><td>1 + sum(a, 2)</td><td>1 + 11 = <b>12</b></td></tr><tr><td><code>sum(a, 2)</code></td><td>7 + sum(a, 1)</td><td>7 + 4 = 11</td></tr><tr><td><code>sum(a, 1)</code></td><td>4 + sum(a, 0)</td><td>4 + 0 = 4</td></tr><tr><td><code>sum(a, 0)</code></td><td>base case</td><td>0</td></tr></tbody></table></div>` },
      more: [
        { title: "before or after the call?", body: `
          <pre>void show(int n) {
    if (n == 0) return;
    printf("%d ", n);     // on the way down
    show(n - 1);
    printf("%d ", n);     // on the way back
}</pre>
          <p><code>show(3)</code> prints:</p><pre>3 2 1 1 2 3</pre>
          <p>Code <b>before</b> the recursive call runs on the way down: 3, 2, 1. Code <b>after</b> it runs on the way back: 1, 2, 3. Each call has its own n, waiting in its own stack frame.</p>` },
        { title: "printing a number in binary", body: `
          <pre>void print_binary(unsigned n) {
    if (n &gt;= 2) print_binary(n / 2);   // everything but the last digit
    printf("%u", n % 2);               // then the last digit
}</pre>
          <p>Dividing by 2 gives the digits from last to first. Printing after the call turns them around. <code>print_binary(13)</code> prints 1101.</p>` },
      ],
      learn: ["Write the <b>base case first</b>.", "Every call uses a new stack frame. Without a base case the stack fills up and the program crashes (<b>stack overflow</b>).", "Anything recursive can be written with a loop. For a simple list or sum, the loop is faster and uses less memory.", "Recursion is worth it when the data branches, as in trees, or for sorts like quicksort and merge sort.", "Two calls per step can explode. The simple <code>fib(n) = fib(n-1) + fib(n-2)</code> makes 2,692,537 calls for fib(30)."],
      qtypes: [{ title: "Write a recursive function", spot: "\"Write a recursive function that …\", or loops aren't allowed.",
        steps: ["What is the smallest input? Return its answer directly.", "Suppose the function already works for a smaller input.", "Combine that result with the one piece left over.", "Check that every call really gets smaller."],
        ex: { q: "Write <code>int digits(int n)</code>, which counts the digits of a positive number, recursively.", work: ["Smallest input: a number below 10 has 1 digit.", "<code>n / 10</code> is the same number without its last digit.", "So the answer is one more than for <code>n / 10</code>."], ans: "<code>if (n &lt; 10) return 1;</code> then <code>return 1 + digits(n / 10);</code>" } }],
      guided: { q: "<p>Trace <code>f(2, 5)</code>:</p><pre>int f(int b, int e) {\n    if (e == 0) return 1;\n    return b * f(b, e - 1);\n}</pre>", steps: ["The base case is e = 0, which returns 1.", "f(2, 1) = 2 × 1 = 2, then f(2, 2) = 4, f(2, 3) = 8.", "Two more steps: 16, then 32."], ans: "32. It computes b to the power e, using e + 1 = 6 calls." },
      checks: [
        { q: "What happens if a recursive function has no base case?", opts: ["It returns 0", "The compiler refuses it", "It runs once", "It keeps calling itself until the stack runs out"], a: 3, why: "Usually you see a segmentation fault." },
        { q: "<code>int g(int n) { if (n &lt; 10) return n; return n % 10 + g(n / 10); }</code> What is <code>g(472)</code>?", opts: ["274", "13", "472", "7"], a: 1, why: "It adds the digits: 2 + 7 + 4." },
        { q: "In <code>show</code> above, why do the numbers come back as 1 2 3?", opts: ["Each call finishes only after the call inside it", "n is static", "printf waits", "The base case prints them"], a: 0, why: "The deepest call finishes first, so its number is printed first." },
      ],
      traps: ["Forgetting to <code>return</code> the recursive result.", "A base case that can be skipped: testing <code>n == 0</code> while going down by 2 from an odd number.", "Tracing ten levels in your head. Write a table."],
      sheet: "Recursion: base case first, then a smaller call, then combine. Before the call = going down, after = coming back. No base case = stack overflow.",
    },

    /* ---------- Part 2 ---------- */
    {
      id: "c-ptr", ex: "b2", t: "Pointers",
      vids: [
        ["Low Level: you will never ask about pointers again after watching this video", "https://www.youtube.com/watch?v=2ybLD6_2gKM", "8 min"],
        ["mycodeschool: Introduction to pointers in C/C++", "https://www.youtube.com/watch?v=h-HBipu_1P0", "10 min"],
        ["mycodeschool: Working with pointers", "https://www.youtube.com/watch?v=X1DcpcgSUXw", "12 min"],
      ],
      plain: "Every variable sits at an address in memory, like a house on a street. A <b>pointer</b> is a variable that stores an address. <code>&amp;x</code> asks \"where does x live?\" and <code>*p</code> means \"go to that house\".",
      sym: [
        ["<code>int *p;</code>", "p will hold the address of an int", "Here the * is part of the <b>type</b>"],
        ["<code>&amp;x</code>", "The address of x", "Its type is <code>int *</code>"],
        ["<code>*p</code>", "The value at that address", "Read it or change it"],
        ["<code>NULL</code>", "Points at nothing", "Never use <code>*</code> on it"],
      ], symTitle: "The notation", symHead: ["Code", "What it means", "Note"],
      figs: [{ title: "a pointer and what it points to", svg: `<svg viewBox="0 0 560 120" role="img" aria-label="Pointer p stores the address 1000, which is where x lives. x holds 15">
        <g fill="none" stroke-width="2"><rect x="60" y="40" width="130" height="42" rx="6" stroke="var(--blue)"/><rect x="360" y="40" width="130" height="42" rx="6" stroke="var(--green)"/></g>
        <text x="125" y="28" text-anchor="middle" class="t">p (int *)</text><text x="425" y="28" text-anchor="middle" class="t">x (int)</text><text x="125" y="66" text-anchor="middle" class="t">1000</text><text x="425" y="66" text-anchor="middle" class="t">15</text>
        <text x="425" y="102" text-anchor="middle" class="m">lives at address 1000</text><text x="272" y="50" text-anchor="middle" class="m">*p goes here</text>
        <path d="M194 61H350M342 55l9 6-9 6" stroke="var(--fg)" stroke-width="2" fill="none"/></svg>`, cap: "p == &amp;x is the address and *p == 15 is the value. (1000 is a made-up address.)" }],
      shown: { title: "trace it line by line", body: `
        <pre>int x = 10, y = 20;
int *p = &amp;x;        // p holds the address of x
*p = 15;            // go to that address: x is now 15
p = &amp;y;             // p points somewhere else, x is untouched
*p = *p + 1;        // y is now 21
printf("%d %d\\n", x, y);</pre><p>Output:</p><pre>15 21</pre>
        <p><code>p = …</code> changes <b>where it points</b>. <code>*p = …</code> changes <b>the thing it points to</b>. Mixing these up is the most common pointer mistake.</p>` },
      more: [{ title: "letting a function change your variables", body: `
        <pre>#include &lt;stdio.h&gt;

void swap(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int main(void) {
    int x = 1, y = 2;
    swap(&amp;x, &amp;y);           // send addresses, not values
    printf("%d %d\\n", x, y);
    return 0;
}</pre><p>Output:</p><pre>2 1</pre>
        <p>The function still gets copies, but they are copies of <b>addresses</b>. Following them leads to the real x and y. This is why scanf needs <code>&amp;</code>.</p>` }],
      qtypes: [{ title: "What does this pointer code print?", spot: "Several pointers, with lines like <code>*p = *q;</code> and <code>p = q;</code>.",
        steps: ["Draw a box for every variable, and an arrow for every pointer.", "Go one line at a time.", "Star on the left: change the value in the box at the end of the arrow.", "No star on the left: move the arrow."],
        ex: { q: `<pre>int a = 3, b = 8;
int *p = &amp;a, *q = &amp;b;
*p = *q;
q = p;
*q = 5;
printf("%d %d\\n", a, b);</pre>`, work: ["<code>*p = *q</code>: a becomes 8.", "<code>q = p</code>: q now points at a as well.", "<code>*q = 5</code>: a becomes 5. b was never changed."], ans: "<code>5 8</code>" } }],
      guided: { q: "<p>Write a function that gives back <b>both</b> the smallest and the largest value of an array.</p>", steps: ["A function can only return one value, so use pointers for the results.", "The caller makes two ints and passes their addresses.", "Inside, write through the pointers with <code>*min</code> and <code>*max</code>."], ans: `<pre>void min_max(const int a[], int n, int *min, int *max) {
    *min = *max = a[0];
    for (int i = 1; i &lt; n; i++) {
        if (a[i] &lt; *min) *min = a[i];
        if (a[i] &gt; *max) *max = a[i];
    }
}</pre>Call it with <code>min_max(a, n, &amp;lo, &amp;hi);</code>` },
      checks: [
        { q: "<code>int x = 3; int *p = &amp;x; *p = *p * 2;</code> What is x?", opts: ["3", "An address", "6", "9"], a: 2, why: "*p <b>is</b> x, so x = 3 * 2." },
        { q: "What does <code>int *p; *p = 5;</code> do?", opts: ["Undefined behaviour, because p points nowhere valid", "Makes a new int with value 5", "Sets p to 5", "Sets p to NULL"], a: 0, why: "p was never given an address, so you write to a random place." },
        { q: "In <code>int *p, q;</code>, what type is <code>q</code>?", opts: ["<code>int *</code>", "<code>int</code>", "<code>int **</code>", "It is an error"], a: 1, why: "The star belongs to p only. Write <code>int *p, *q;</code> for two pointers." },
        { q: "p and q both point to x. After <code>p = NULL;</code>:", opts: ["x is erased", "q is NULL too", "x becomes 0", "q still points to x"], a: 3, why: "Only p's arrow was removed." },
      ],
      traps: ["Using a pointer before making it point somewhere.", "Using <code>*</code> on NULL. This usually crashes with \"Segmentation fault\".", "Returning <code>&amp;local</code> from a function."],
      sheet: "&x = address of x. *p = the thing p points to. p = q moves the arrow; *p = *q copies the value. To change a caller's variable, pass its address.",
    },
    {
      id: "c-parr", ex: "b2", t: "Pointers and arrays",
      vids: [
        ["mycodeschool: Pointers and arrays", "https://www.youtube.com/watch?v=ASVB8KAFypk", "9 min"],
        ["mycodeschool: Pointer types, pointer arithmetic, void pointers", "https://www.youtube.com/watch?v=JTttg85xsbo", "11 min"],
      ],
      plain: "Used in an expression, an array's name becomes a pointer to its first element. Adding 1 to a pointer moves it by <b>one element</b>, not one byte. So <code>a[i]</code> is just a nicer way to write <code>*(a + i)</code>.",
      shown: { title: "walking through an array", body: `
        <pre>int a[5] = {10, 20, 30, 40, 50};
int *p = a;                  // same as &amp;a[0]
printf("%d\\n", *(p + 2));    // same as a[2]
p += 3;
printf("%d %d\\n", *p, p[-1]);
printf("%d\\n", (int) (p - a)); // distance in elements, not bytes

int sum = 0;
for (int *q = a; q &lt; a + 5; q++) {
    sum += *q;
}
printf("%d\\n", sum);</pre><p>Output:</p><pre>30
40 30
3
150</pre>
        <p>The loop stops at <code>a + 5</code>, one past the end. You may <b>point</b> there to compare, but never read or write there.</p>` },
      sym: [
        ["<code>*p++</code>", "Take the value, then move p on", "The most common one"],
        ["<code>(*p)++</code>", "Add 1 to the value", "p stays put"],
        ["<code>*++p</code>", "Move p on, then take the value", ""],
        ["<code>++*p</code>", "Add 1 to the value, then use it", "p stays put"],
      ], symTitle: "Four lookalikes", symHead: ["Code", "What it does", "Note"],
      deep: [{ title: "arrays are not pointers", body: "<p>They act alike in expressions, but there are differences:</p><p><b>sizeof:</b> <code>sizeof(array)</code> is the whole array. <code>sizeof(pointer)</code> is just the pointer.<br><b>Assignment:</b> <code>p = a;</code> is fine. <code>a = p;</code> doesn't compile.<br><b>Storage:</b> <code>int a[5];</code> reserves space for 5 ints. <code>int *p;</code> reserves space for one address and no ints.</p>" }],
      guided: { q: `<p>What does this print?</p><pre>int a[] = {4, 7, 1};
int *p = a;
int x = *p++;
int y = ++*p;
printf("%d %d | %d %d %d\\n", x, y, a[0], a[1], a[2]);</pre>`, steps: ["<code>*p++</code>: x gets 4, then p moves on to a[1].", "<code>++*p</code>: a[1] goes from 7 to 8, and y gets 8.", "a[0] and a[2] were never changed."], ans: "<code>4 8 | 4 8 1</code>" },
      checks: [
        { q: "<code>int a[] = {5, 6, 7, 8}; int *p = a + 1;</code> What is <code>p[2]</code>?", opts: ["7", "8", "6", "Out of bounds"], a: 1, why: "p[2] is *(a + 1 + 2), which is a[3]." },
        { q: "ints are 4 bytes and <code>p</code> holds address 1000. What address is <code>p + 3</code>?", opts: ["1003", "1004", "1000", "1012"], a: 3, why: "3 elements × 4 bytes." },
        { q: "<code>p = &amp;a[1]; q = &amp;a[6];</code> What is <code>q - p</code>?", opts: ["5", "20", "7", "An address"], a: 0, why: "Subtracting pointers gives a distance in elements." },
      ],
      traps: ["Thinking <code>p + 1</code> means one byte.", "Subtracting or comparing pointers into two different arrays. That is undefined.", "Reading <code>*p++</code> as adding 1 to the value."],
      sheet: "a[i] == *(a+i). p+1 moves one ELEMENT. q-p = elements between. *p++ = use value, move pointer. (*p)++ = change value.",
    },
    {
      id: "c-str", ex: "b2", t: "Strings",
      vids: [
        ["mycodeschool: Character arrays and pointers - part 1", "https://www.youtube.com/watch?v=Bf8a6IC1dE8", "15 min"],
        ["mycodeschool: Character arrays and pointers - part 2", "https://www.youtube.com/watch?v=vFZTxvUoZSU", "10 min"],
      ],
      plain: "C has no string type. A string is a <code>char</code> array that ends with a special <b>null character</b>, <code>'\\0'</code>. Every string function just walks along until it finds that marker. If it's missing, they keep going into memory that isn't yours.",
      figs: [{ title: "\"cat\" in a char[6]", svg: `<svg viewBox="0 0 560 110" role="img" aria-label="Six boxes: c, a, t, null, null, null, with indexes 0 to 5. strlen is 3">
        <g fill="none" stroke-width="2"><g stroke="var(--blue)"><rect x="60" y="30" width="60" height="40"/><rect x="130" y="30" width="60" height="40"/><rect x="200" y="30" width="60" height="40"/></g><rect x="270" y="30" width="60" height="40" stroke="var(--amber)"/><g stroke="var(--line)"><rect x="340" y="30" width="60" height="40"/><rect x="410" y="30" width="60" height="40"/></g></g>
        <g class="t" text-anchor="middle"><text x="90" y="56" class="t">c</text><text x="160" y="56" class="t">a</text><text x="230" y="56" class="t">t</text><text x="300" y="56" class="t">\\0</text><text x="370" y="56" class="m">\\0</text><text x="440" y="56" class="m">\\0</text></g>
        <g text-anchor="middle"><text x="90" y="92" class="m">0</text><text x="160" y="92" class="m">1</text><text x="230" y="92" class="m">2</text><text x="300" y="92" class="m">3</text><text x="370" y="92" class="m">4</text><text x="440" y="92" class="m">5</text></g></svg>`, cap: "strlen is 3 (it stops at the first null). sizeof is 6 (the whole array). You need at least 4 boxes to store \"cat\"." }],
      sym: [
        ["<code>strlen(s)</code>", "Length, without the null", "Counts every time, so don't call it in a loop condition"],
        ["<code>strcpy(dst, src)</code>", "Copy", "dst must have room, including the null"],
        ["<code>strcat(dst, src)</code>", "Add to the end", "dst must have room for both"],
        ["<code>strcmp(a, b)</code>", "Compare alphabetically", "<b>0 means equal</b>"],
      ], symTitle: "The functions in string.h", symHead: ["Function", "What it does", "Careful"],
      shown: { title: "using them", body: `<pre>char s[10] = "cat";
printf("%zu %zu\\n", strlen(s), sizeof(s));
s[0] = 'b';                       // fine: s is our own array
strcat(s, "man");
printf("%s\\n", s);
printf("%d\\n", strcmp(s, "batman") == 0);</pre><p>Output:</p><pre>3 10
batman
1</pre>` },
      more: [{ title: "writing strlen and strcpy yourself", body: `
        <pre>size_t my_strlen(const char *s) {
    size_t n = 0;
    while (s[n] != '\\0') n++;     // stop at the null character
    return n;
}

void my_strcpy(char *dst, const char *src) {
    while ((*dst++ = *src++) != '\\0')
        ;                         // copies the '\\0' too, then stops
}</pre>
        <p>In <code>my_strcpy</code>, each round copies one character and moves both pointers. The value of an assignment is the character copied, so the loop stops <b>after</b> copying the null.</p>` }],
      guided: { q: "<p>Write a function that changes every lowercase vowel in a string to a capital, using a pointer.</p>", steps: ["Loop until <code>*s</code> is the null character, moving s along.", "Check <code>*s</code> against the five vowels.", "Lowercase letters are in order, and so are capitals, so <code>*s - 'a' + 'A'</code> converts one (<code>toupper</code> does it too)."], ans: `<pre>void upper_vowels(char *s) {
    for (; *s != '\\0'; s++) {
        if (*s == 'a' || *s == 'e' || *s == 'i' || *s == 'o' || *s == 'u') {
            *s = *s - 'a' + 'A';
        }
    }
}</pre>\"edmonton\" becomes <code>EdmOntOn</code>` },
      checks: [
        { q: "How many bytes do you need to store \"hello\"?", opts: ["5", "4", "6", "8"], a: 2, why: "5 letters plus the null character." },
        { q: "How do you test whether two strings have the same text?", opts: ["<code>a == b</code>", "<code>strcmp(a, b) == 0</code>", "<code>strcmp(a, b) == 1</code>", "<code>a = b</code>"], a: 1, why: "<code>==</code> compares addresses, and strcmp returns 0 for equal strings." },
        { q: "<code>char *s = \"dog\"; s[0] = 'f';</code> This is:", opts: ["Undefined behaviour: string literals must not be changed", "Fine, s becomes \"fog\"", "A way to make a new string", "The same as strcpy"], a: 0, why: "Use <code>char s[] = \"dog\";</code> to get your own copy that you can change." },
        { q: "What is the difference between <code>'a'</code> and <code>\"a\"</code>?", opts: ["Nothing", "'a' is longer", "\"a\" is a number", "'a' is one char, \"a\" is two: a letter and a null"], a: 3, why: "Single quotes for a character, double quotes for a string." },
      ],
      traps: ["Forgetting the + 1 for the null character.", "Comparing strings with <code>==</code>.", "<code>if (strcmp(a, b))</code> is true when they are <b>different</b>.", "<code>strncpy</code> doesn't add a null if the source is too long."],
      sheet: "String = chars + '\\0'. Space needed = strlen + 1. strcmp == 0 means equal. Never compare with ==. Never modify a literal.",
    },

    /* ---------- Part 3 ---------- */
    {
      id: "c-files", ex: "b3", t: "Several files, headers and make",
      vids: [
        ["Jacob Sorber: Compiling C programs with Multiple Files", "https://www.youtube.com/watch?v=2YfM-HxQd_8", "6 min"],
        ["Jacob Sorber: Learn make in 60 seconds", "https://www.youtube.com/watch?v=a8mPKBxQ9No", "2 min"],
        ["NeuralNine: Makefiles Make Your Life Easier", "https://www.youtube.com/watch?v=yWLkyN_Satk", "12 min"],
        ["Portfolio Courses: Function-like Macros", "https://www.youtube.com/watch?v=4DS5E5tgxIA", "24 min"],
      ],
      plain: "Real programs are split up. A <b>header</b> (<code>.h</code>) says what exists, and a <b>source file</b> (<code>.c</code>) holds the code. <code>make</code> then rebuilds only the parts that changed.",
      sym: [
        ["Function prototypes", ".h", "Others need to call them"],
        ["Types (struct, typedef, enum) and #define constants that are shared", ".h", "Others need to use them"],
        ["Function code", ".c", "Must exist only once"],
        ["Helper functions, marked <code>static</code>", ".c", "Private to that file"],
      ], symTitle: "What goes where", symHead: ["Thing", "File", "Why"],
      shown: { title: "a Makefile", body: `
        <pre>CC = gcc
CFLAGS = -Wall -Wextra -std=c99 -g

prog: main.o stack.o
    $(CC) $(CFLAGS) -o prog main.o stack.o

main.o: main.c stack.h
    $(CC) $(CFLAGS) -c main.c

stack.o: stack.c stack.h
    $(CC) $(CFLAGS) -c stack.c

clean:
    rm -f prog *.o</pre>
        <p>Each rule says: <b>target: what it depends on</b>, then a command that must start with a real <b>Tab</b>. If any dependency is newer than the target, make runs the command.</p>
        <p>Run <code>make</code> to build the first target, or <code>make clean</code> to delete what was built.</p>
        <p>If you change <code>stack.c</code>, only <code>stack.o</code> and <code>prog</code> are rebuilt. If you change <code>stack.h</code>, everything is, because both files include it.</p>` },
      deep: [{ title: "include guards", body: `<p>If a header is pasted in twice, its types get defined twice and it won't compile. The guard makes the second copy empty:</p><pre>#ifndef STACK_H
#define STACK_H
/* declarations */
#endif</pre><p>Use <code>#include &lt;stdio.h&gt;</code> for system headers and <code>#include \"stack.h\"</code> for your own.</p>` }],
      more: [{ title: "macros only replace text", body: `
        <pre>#define BAD(x)  x * x
#define GOOD(x) ((x) * (x))

int main(void) {
    printf("%d\\n", BAD(3 + 1));    // becomes 3 + 1 * 3 + 1
    printf("%d\\n", GOOD(3 + 1));   // becomes ((3 + 1) * (3 + 1))
    return 0;
}</pre><p>Output:</p><pre>7
16</pre>
        <p>Put brackets around every parameter and around the whole thing. Even then, <code>GOOD(i++)</code> would increase i twice, so a function is usually better.</p>` }],
      guided: { q: "<p>You have main.c, list.c and list.h. Both .c files include list.h. You edit only main.c. What does <code>make</code> do?</p>", steps: ["main.o depends on main.c, which is newer: rebuild main.o.", "list.o depends on list.c and list.h, which didn't change: skip it.", "The program depends on main.o, which is now newer: link again."], ans: "It compiles main.c and links. list.c isn't compiled again." },
      checks: [
        { q: "What belongs in a header file?", opts: ["The full code of every function", "The main function", "Compiled code", "Function prototypes and shared types"], a: 3, why: "Code in a header would end up in several object files and clash when linking." },
        { q: "<code>#define DOUBLE(x) x + x</code>. What is <code>DOUBLE(3) * 2</code>?", opts: ["9", "12", "6", "18"], a: 0, why: "It becomes 3 + 3 * 2 = 9. Brackets would give 12." },
        { q: "make says \"missing separator\". The usual cause is:", opts: ["A missing semicolon in C", "gcc isn't installed", "Spaces instead of a Tab before a command", "A missing header"], a: 2, why: "Commands in a Makefile must start with a Tab." },
        { q: "What does <code>static</code> in front of a function do?", opts: ["Makes it faster", "Keeps it private to its .c file", "Makes it run once", "Puts it in the header"], a: 1, why: "Other files can't call it, so names don't clash." },
      ],
      traps: ["Putting a semicolon after a <code>#define</code>. It gets pasted in too.", "Including a <code>.c</code> file. Include headers, and compile the .c files.", "Leaving a header out of the Makefile's dependencies. Then changes to it don't trigger a rebuild."],
      sheet: ".h = declarations + include guard. .c = code. Makefile: target: dependencies, then TAB command. Macro: bracket every parameter and the whole thing.",
    },
    {
      id: "c-struct", ex: "b3", t: "Structs",
      vids: [
        ["Portfolio Courses: Arrow Operator For Pointers To Structs", "https://www.youtube.com/watch?v=w5XM1N7hLgc", "7 min"],
        ["Kris Jordan: Structs (Structures) in C - An Introductory Tutorial on typedefs, struct pointers, & arrow operator", "https://www.youtube.com/watch?v=qqtmtuedaBM", "34 min"],
      ],
      plain: "A <b>struct</b> bundles related values under one name, a bit like a Python class with only data. Unlike arrays, structs <b>are</b> copied when you assign them or pass them to a function.",
      sym: [
        ["<code>s.gpa</code>", "Member of a struct", "s is a struct"],
        ["<code>p-&gt;gpa</code>", "Member through a pointer", "p points to a struct"],
        ["<code>(*p).gpa</code>", "Exactly the same as <code>p-&gt;gpa</code>", "Brackets are required"],
      ], symTitle: "Dot or arrow?", symHead: ["Code", "What it means", "Use it when"],
      shown: { title: "copy or original?", body: `
        <pre>#include &lt;stdio.h&gt;

typedef struct {
    char name[20];
    double gpa;
} Student;

void raise_copy(Student s)  { s.gpa += 0.5; }   // changes a copy
void raise_real(Student *s) { s-&gt;gpa += 0.5; }  // changes the original

int main(void) {
    Student a = {"Sam", 3.0};
    Student b = a;                  // structs can be copied with =
    raise_copy(a);
    raise_real(&amp;b);
    printf("%s %.1f, %s %.1f\\n", a.name, a.gpa, b.name, b.gpa);
    return 0;
}</pre><p>Output:</p><pre>Sam 3.0, Sam 3.5</pre>
        <p><code>raise_copy</code> got a full copy, so Sam's 3.0 didn't change. <code>raise_real</code> got the address of b, so b did.</p>` },
      learn: ["<code>typedef</code> gives a type a shorter name, so you can write <code>Student</code> instead of <code>struct student</code>.", "Pass big structs as <code>const Student *</code>: no copying, and a promise not to change it.", "You can't compare structs with <code>==</code>. Compare the members.", "<code>sizeof</code> a struct can be more than the sum of its members, because the compiler adds <b>padding</b>.", "An <code>enum</code> names a list of ints. A <code>union</code> stores only one of its members at a time, in shared space."],
      guided: { q: `<p>What does this print?</p><pre>enum colour { RED, GREEN = 5, BLUE };

int main(void) {
    printf("%d %d %d\\n", RED, GREEN, BLUE);
    return 0;
}</pre>`, steps: ["Counting starts at 0, so RED is 0.", "GREEN is set to 5.", "Each next name is one more than the last."], ans: "<code>0 5 6</code>" },
      checks: [
        { q: "<code>Student *p</code> points to a student. How do you read the gpa?", opts: ["<code>p.gpa</code>", "<code>*p.gpa</code>", "<code>p-&gt;gpa</code>", "<code>&amp;p.gpa</code>"], a: 2, why: "<code>*p.gpa</code> means <code>*(p.gpa)</code>, which is wrong because the dot binds more tightly." },
        { q: "<code>Student b = a; b.gpa = 2.0;</code> What happens to <code>a.gpa</code>?", opts: ["Nothing, b is a separate copy", "It becomes 2.0", "It becomes 0", "It is an error"], a: 0, why: "Assigning a struct copies all of its members." },
        { q: "<code>a</code> is a Student with <code>char name[20]</code>. How do you set the name?", opts: ["<code>a.name = \"Ali\";</code>", "<code>strcpy(a.name, \"Ali\");</code>", "<code>a-&gt;name = \"Ali\";</code>", "<code>name(a) = \"Ali\";</code>"], a: 1, why: "name is an array, and arrays can't be assigned with <code>=</code>." },
      ],
      traps: ["Forgetting the semicolon after the closing brace of a struct.", "Expecting a function to change a struct passed by value.", "Copying a struct that contains a pointer: both copies then point to the <b>same</b> data."],
      sheet: "struct.member, pointer->member. = copies the whole struct. Can't use == on structs. Pass const T * to avoid copying.",
    },
    {
      id: "c-fileio", ex: "b3", t: "Files and command-line arguments",
      vids: [
        ["Portfolio Courses: File Access Basics", "https://www.youtube.com/watch?v=HQNsriyMhtY", "24 min"],
        ["Portfolio Courses: Command Line Arguments", "https://www.youtube.com/watch?v=wa2AfzyOff0", "7 min"],
      ],
      plain: "Programs get information from the words after their name on the command line (<code>argv</code>) and from files. Anything can go wrong with a file, so <b>check every open</b>, and close what you open.",
      sym: [
        ["<code>argc</code>, <code>argv</code>", "How many words, and the words", "<code>argv[0]</code> is the program's name"],
        ["<code>fopen(name, \"r\")</code>", "Open. <code>\"w\"</code> <b>erases</b>, <code>\"a\"</code> adds to the end", "Returns NULL if it fails"],
        ["<code>fgets(buf, size, fp)</code>", "Read one line, keeps the newline", "Returns NULL at the end"],
        ["<code>fscanf(fp, …)</code>, <code>fprintf(fp, …)</code>", "scanf and printf for files", ""],
        ["<code>fclose(fp)</code>", "Close and save", "Do it once per open file"],
        ["<code>stdin</code>, <code>stdout</code>, <code>stderr</code>", "Always open", "Send error messages to stderr"],
      ], symTitle: "The tools", symHead: ["Code", "What it does", "Note"],
      shown: { title: "counting the lines in a file", body: `
        <pre>#include &lt;stdio.h&gt;

int main(int argc, char *argv[]) {
    if (argc != 2) {
        fprintf(stderr, "usage: %s file\\n", argv[0]);
        return 1;
    }
    FILE *fp = fopen(argv[1], "r");
    if (fp == NULL) {
        perror(argv[1]);                // prints why it failed
        return 1;
    }
    char line[256];
    int n = 0;
    while (fgets(line, sizeof(line), fp) != NULL) n++;
    fclose(fp);
    printf("%d lines\\n", n);
    return 0;
}</pre><p>With a 3-line file, <code>./lines notes.txt</code> prints:</p><pre>3 lines</pre>
        <p>A line longer than 255 characters would be counted more than once, because fgets reads it in pieces.</p>` },
      guided: { q: "<p>You run <code>./copy in.txt out.txt</code>. What are <code>argc</code> and <code>argv[2]</code>, and what type is <code>argv[2]</code>?</p>", steps: ["The words are ./copy, in.txt and out.txt: 3 of them.", "argv starts at 0 with the program's name.", "Each one is a string, even if it looks like a number."], ans: "argc is 3, and argv[2] is the string \"out.txt\" (type <code>char *</code>). To use a number, convert it with <code>atoi</code> or, better, <code>strtol</code>." },
      checks: [
        { q: "What happens to an existing file opened with <code>\"w\"</code>?", opts: ["You add to its end", "Its contents are erased", "fopen fails", "It becomes read-only"], a: 1, why: "Use \"a\" to add to the end." },
        { q: "Why print error messages to <code>stderr</code>?", opts: ["It is faster", "stdout can't print text", "It prints in red", "They still show on screen when output is sent to a file"], a: 3, why: "<code>./prog &gt; out.txt</code> moves only stdout." },
        { q: "Why is <code>while (!feof(fp))</code> usually a mistake?", opts: ["It becomes true only after a read has failed", "feof doesn't exist", "It closes the file", "It only works for binary files"], a: 0, why: "The last round uses data that wasn't read. Test the result of fgets or fscanf instead." },
      ],
      traps: ["Using argv[1] without checking argc.", "Not checking fopen for NULL.", "Storing <code>getchar()</code> in a char. It returns an <b>int</b>, so that EOF can be told apart from real characters."],
      sheet: "argc counts the program name. fopen -> check NULL -> read until fgets returns NULL -> fclose. \"w\" erases. getchar returns int.",
    },
    {
      id: "c-binfile", ex: "b3", t: "Binary files",
      vids: [
        ["Portfolio Courses: Binary File Access Introduction", "https://www.youtube.com/watch?v=UtckqNKZFrA", "16 min"],
        ["Portfolio Courses: fseek() Function", "https://www.youtube.com/watch?v=tY6o2ZrGdeM", "8 min"],
      ],
      plain: "A text file stores 1234567 as seven characters. A binary file stores the same <b>4 bytes</b> that the int uses in memory. Binary is smaller, and every record has the same size, so you can jump straight to number 500. The cost is that people can't read it.",
      sym: [
        ["<code>fopen(name, \"rb\")</code>, <code>\"wb\"</code>", "Open for binary reading or writing", "\"wb\" erases, like \"w\""],
        ["<code>fwrite(ptr, size, count, fp)</code>", "Copy count items from memory to the file", "Returns how many it wrote"],
        ["<code>fread(ptr, size, count, fp)</code>", "Copy items from the file into memory", "Returns how many it read"],
        ["<code>fseek(fp, bytes, SEEK_SET)</code>", "Jump to a position from the start", "Also <code>SEEK_CUR</code>, <code>SEEK_END</code>"],
        ["<code>ftell(fp)</code>", "Where am I, in bytes?", "At the end, this is the file size"],
      ], symTitle: "The tools", symHead: ["Code", "What it does", "Note"],
      shown: { title: "write 3 records, read only the second", body: `
        <pre>#include &lt;stdio.h&gt;

typedef struct { int id; double mark; } Rec;

int main(void) {
    Rec out[3] = {{101, 71.5}, {102, 88.0}, {103, 64.5}};

    FILE *fp = fopen("marks.bin", "wb");
    if (fp == NULL) { perror("marks.bin"); return 1; }
    if (fwrite(out, sizeof(Rec), 3, fp) != 3) fprintf(stderr, "write failed\\n");
    fclose(fp);

    fp = fopen("marks.bin", "rb");
    if (fp == NULL) { perror("marks.bin"); return 1; }
    Rec r;
    fseek(fp, 1 * (long) sizeof(Rec), SEEK_SET);   // skip 1 record
    if (fread(&amp;r, sizeof(Rec), 1, fp) == 1) printf("%d %.1f\\n", r.id, r.mark);

    fseek(fp, 0, SEEK_END);                        // how many records?
    printf("%ld records\\n", ftell(fp) / (long) sizeof(Rec));
    fclose(fp);
    return 0;
}</pre><p>Output:</p><pre>102 88.0
3 records</pre>
        <p>Record i starts at byte <code>i * sizeof(Rec)</code>. That is why you can jump to it without reading the ones before.</p>` },
      learn: ["Read until <code>fread</code> returns fewer items than you asked for: <code>while (fread(&amp;r, sizeof(r), 1, fp) == 1)</code>.", "<b>Never write a pointer</b> to a file. The address means nothing the next time the program runs. Write the data it points to.", "A binary file may not work on another kind of computer: int sizes, padding and byte order can differ.", "fseek counts in <b>bytes</b>, not records."],
      guided: { q: "<p>A binary file holds ints of 4 bytes each. Write the lines that change the 10th int (index 9) to 0, using a file opened with <code>\"rb+\"</code>.</p>", steps: ["Index 9 starts at byte 9 × 4 = 36, or <code>9 * sizeof(int)</code>.", "Jump there with fseek.", "Write one int from a variable."], ans: "<code>int zero = 0;</code><br><code>fseek(fp, 9 * (long) sizeof(int), SEEK_SET);</code><br><code>fwrite(&amp;zero, sizeof(int), 1, fp);</code>" },
      checks: [
        { q: "What does <code>fread</code> return?", opts: ["The number of bytes read", "The number of whole items read", "0 if it worked", "A pointer to the data"], a: 1, why: "Compare it with the count you asked for." },
        { q: "Why shouldn't you <code>fwrite</code> a struct that holds a <code>char *name</code>?", opts: ["Structs can't be written", "It would be too long", "The name would be written twice", "Only the address is saved, not the letters"], a: 3, why: "Use an array inside the struct, or write the length and then the letters." },
        { q: "How do you find the size of an open file?", opts: ["<code>fseek</code> to the end, then <code>ftell</code>", "<code>sizeof(fp)</code>", "<code>strlen(fp)</code>", "<code>fread</code> with size 0"], a: 0, why: "sizeof(fp) is only the size of a pointer." },
      ],
      traps: ["Seeking to <code>i</code> instead of <code>i * sizeof(Rec)</code>.", "Printing a binary file with cat and thinking it is broken.", "Ignoring the return value of fread and using data that never arrived."],
      sheet: "fread/fwrite(ptr, size, count, fp) return items done. Record i is at i*sizeof(Rec): fseek(fp, ..., SEEK_SET). fseek END + ftell = size. Never save pointers.",
    },
    {
      id: "c-bits", ex: "b3", t: "Bitwise operators",
      vids: [
        ["Portfolio Courses: Bitwise Operators", "https://www.youtube.com/watch?v=WBim3afbYQw", "12 min"],
        ["Jacob Sorber: How do I Set, Clear, and Toggle a Single Bit?", "https://www.youtube.com/watch?v=F9742wnBWRc", "9 min"],
      ],
      plain: "Every int is a row of bits. Bitwise operators work on each bit separately. That lets you pack 32 yes/no answers into one <code>unsigned int</code>, and it is how file permissions, hardware and network code work.",
      sym: [
        ["<code>x &amp; y</code>", "and: 1 if <b>both</b> are 1", "12 &amp; 10 = 8"],
        ["<code>x | y</code>", "or: 1 if <b>either</b> is 1", "12 | 10 = 14"],
        ["<code>x ^ y</code>", "xor: 1 if they are <b>different</b>", "12 ^ 10 = 6"],
        ["<code>~x</code>", "not: flips every bit", "~0u is all ones"],
        ["<code>x &lt;&lt; n</code>", "Shift left: multiply by 2ⁿ", "5 &lt;&lt; 3 = 40"],
        ["<code>x &gt;&gt; n</code>", "Shift right: divide by 2ⁿ, drop the rest", "44 &gt;&gt; 3 = 5"],
      ], symTitle: "The operators", symHead: ["Code", "What it does", "Example"],
      formulas: [
        { f: "(x &gt;&gt; i) &amp; 1u", name: "Read bit i", letters: "Bit 0 is on the right", ex: "x = 44, i = 3 gives 1" },
        { f: "x |= 1u &lt;&lt; i", name: "Turn bit i on" },
        { f: "x &amp;= ~(1u &lt;&lt; i)", name: "Turn bit i off" },
        { f: "x ^= 1u &lt;&lt; i", name: "Flip bit i" },
      ],
      deep: [{ title: "hex is a short way to write bits", body: `
          <p>One hex digit is exactly 4 bits. So 0x2C is 2 = 0010 and C = 1100, which gives 0010 1100. Its value is 32 + 8 + 4 = 44.</p>
          <p>The digits after 9 are A = 10, B = 11, C = 12, D = 13, E = 14 and F = 15. <code>0xFF</code> is 8 ones, or 255. Print hex with <code>%x</code> or <code>%X</code>.</p>` }],
      shown: { title: "one number, bit by bit", body: `
        <pre>#include &lt;stdio.h&gt;

int main(void) {
    unsigned x = 0x2C;                 // 0010 1100 = 44

    printf("bit 3: %u\\n", (x &gt;&gt; 3) &amp; 1u);
    x |= 1u &lt;&lt; 0;                      // turn bit 0 on
    printf("%u\\n", x);
    x &amp;= ~(1u &lt;&lt; 2);                   // turn bit 2 off
    printf("%u\\n", x);
    x ^= 1u &lt;&lt; 5;                      // flip bit 5
    printf("%u 0x%X\\n", x, x);
    return 0;
}</pre><p>Output:</p><pre>bit 3: 1
45
41
9 0x9</pre>
        <p>0010 1100 (44), then bit 0 on: 0010 1101 (45), bit 2 off: 0010 1001 (41), bit 5 flipped: 0000 1001 (9).</p>` },
      more: [{ title: "counting the ones", body: `
        <pre>int count_ones(unsigned x) {
    int n = 0;
    while (x != 0) {
        n += x &amp; 1u;    // add the last bit
        x &gt;&gt;= 1;        // drop it
    }
    return n;
}</pre>
        <p><code>count_ones(44)</code> returns 3. The loop ends when no ones are left, so it never runs more than 32 times.</p>` }],
      learn: ["Use <b>unsigned</b> types for bits. Shifting negative numbers has traps.", "<code>1u &lt;&lt; i</code> is a <b>mask</b>: a number with only bit i on.", "<code>&amp;</code> and <code>|</code> are not <code>&amp;&amp;</code> and <code>||</code>. 4 &amp; 2 is 0, but 4 &amp;&amp; 2 is 1.", "<code>x &amp; 1u</code> tells you whether x is odd."],
      guided: { q: "<p>x is an unsigned int. Write an expression that gives bits 4 to 7 of x as a number from 0 to 15, and use it on x = 0xA7.</p>", steps: ["Move bits 4 to 7 down to the bottom: <code>x &gt;&gt; 4</code>.", "Keep only 4 bits: <code>&amp; 0xF</code>."], ans: "<code>(x &gt;&gt; 4) &amp; 0xF</code>. For 0xA7 it gives 0xA = 10, the first hex digit." },
      checks: [
        { q: "What is <code>6 &amp; 3</code>?", opts: ["7", "2", "1", "9"], a: 1, why: "110 and 011 are both 1 only in the middle: 010." },
        { q: "What is wrong with <code>if (x &amp; 1 == 0)</code>?", opts: ["Nothing", "x must be signed", "== is done first, so it means x &amp; (1 == 0)", "It needs &amp;&amp;"], a: 2, why: "Write <code>(x &amp; 1) == 0</code>. Always put brackets around bitwise operators." },
        { q: "Which line turns <b>on</b> bit 5 and leaves the others alone?", opts: ["<code>x |= 1u &lt;&lt; 5;</code>", "<code>x &amp;= 1u &lt;&lt; 5;</code>", "<code>x = 1u &lt;&lt; 5;</code>", "<code>x |= 5;</code>"], a: 0, why: "or with 0 changes nothing, and or with 1 gives 1." },
      ],
      traps: ["Forgetting that bit numbers start at 0 on the right.", "Shifting by 32 or more on a 32-bit int. That is undefined behaviour.", "<code>x &lt;&lt; 2;</code> on its own changes nothing. You need <code>x &lt;&lt;= 2;</code> or <code>x = x &lt;&lt; 2;</code>"],
      sheet: "Test (x>>i)&1u. Set x |= 1u<<i. Clear x &= ~(1u<<i). Flip x ^= 1u<<i. << doubles, >> halves. Bracket everything: == binds tighter than &. 1 hex digit = 4 bits.",
    },

    /* ---------- Part 4 ---------- */
    {
      id: "c-malloc", ex: "b4", t: "malloc and free",
      vids: [
        ["mycodeschool: Pointers and dynamic memory - stack vs heap", "https://www.youtube.com/watch?v=_8-ht2AKyH4", "17 min"],
        ["mycodeschool: Dynamic memory allocation in C - malloc calloc realloc free", "https://www.youtube.com/watch?v=xDVC3wKjS64", "18 min"],
        ["Portfolio Courses: Memory Leaks And How To Prevent Them", "https://www.youtube.com/watch?v=lQCLAKfcYI4", "15 min"],
      ],
      plain: "Local variables disappear when their function returns, and in basic C you need to know array sizes early. <b>malloc</b> asks for memory of any size, at any time, and it stays yours until you <b>free</b> it. Forget to free it and you have a leak.",
      sym: [
        ["Stack", "Local variables", "Freed automatically at the end of the block"],
        ["Heap", "What malloc gives you", "Stays until you call free"],
      ], symTitle: "Two kinds of memory", symHead: ["Where", "What lives there", "When it goes away"],
      learn: ["<code>malloc(n * sizeof(*p))</code>: space for n things. The contents are garbage.", "<code>calloc(n, sizeof(*p))</code>: the same, but filled with zeros.", "<code>realloc(p, bytes)</code>: resize. It may move the block, so use the pointer it returns.", "<code>free(p)</code>: give it back. <code>free(NULL)</code> is allowed and does nothing.", "The rule: <b>exactly one free for each successful malloc</b>."],
      shown: { title: "an array that grows", body: `
        <pre>#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int main(void) {
    int n = 0, cap = 2;
    int *a = malloc(cap * sizeof(*a));
    if (a == NULL) return 1;            // always check

    for (int x = 1; x &lt;= 5; x++) {
        if (n == cap) {                 // full: double the space
            cap *= 2;
            int *tmp = realloc(a, cap * sizeof(*a));
            if (tmp == NULL) { free(a); return 1; }
            a = tmp;
        }
        a[n++] = x * x;
    }
    printf("n = %d, cap = %d, last = %d\\n", n, cap, a[n - 1]);
    free(a);                            // one free for the block
    return 0;
}</pre><p>Output:</p><pre>n = 5, cap = 8, last = 25</pre>
        <p>The result of realloc goes into <code>tmp</code> first. If it fails and you had written <code>a = realloc(a, …)</code>, you'd lose the only pointer to the old block.</p>
        <p>Doubling means you rarely copy, which is how Python lists grow so cheaply too (with a smaller factor).</p>` },
      qtypes: [{ title: "Find the memory bug", spot: "\"What is wrong with this code?\" and there is a malloc or free.",
        steps: ["Is every malloc checked for NULL?", "Is the size right? Look for a missing <code>sizeof</code> or a missing + 1 for a string.", "Follow every path to a return: is everything freed?", "After each free: is the pointer used again, or freed again?", "Is the last pointer to a block ever overwritten?"],
        ex: { q: "<pre>int *p = malloc(10 * sizeof(int));\np = malloc(20 * sizeof(int));\nfree(p);</pre>", work: ["The first block's address is overwritten by the second malloc.", "Nothing points to the first block any more, so it can never be freed."], ans: "A leak of 40 bytes (10 ints of 4 bytes). Add <code>free(p);</code> before the second malloc. Neither malloc is checked for NULL either." } }],
      guided: { q: "<p>Write a function that returns a new copy of a string, on the heap.</p>", steps: ["Space needed: the length plus 1 for the null.", "Check malloc's result.", "Copy, then return the pointer. Heap memory survives the return."], ans: `<pre>char *copy_string(const char *s) {
    char *t = malloc(strlen(s) + 1);    // + 1 for the '\\0'
    if (t == NULL) return NULL;
    strcpy(t, s);
    return t;                           // the caller must free it
}</pre>` },
      checks: [
        { q: "What is wrong with <code>int *a = malloc(10);</code> if you want 10 ints?", opts: ["Nothing", "malloc needs a type name", "It is 10 bytes, not 10 ints", "It should be free(10)"], a: 2, why: "Use <code>malloc(10 * sizeof(*a))</code>." },
        { q: "After <code>free(p);</code>, reading <code>*p</code> is:", opts: ["Undefined behaviour (use after free)", "Always 0", "Fine until the next malloc", "A compiler error"], a: 0, why: "The memory isn't yours any more. Setting p = NULL after free makes such a mistake crash straight away." },
        { q: "Which of these can you pass to <code>free</code>?", opts: ["The address of a local variable", "A string literal", "<code>p + 1</code>, where p came from malloc", "Exactly the pointer malloc returned"], a: 3, why: "free only accepts pointers to the start of a heap block (or NULL)." },
        { q: "Why can a function return malloc'd memory but not a local array?", opts: ["Arrays are too big", "Heap memory stays after the function returns", "malloc copies it", "It can return both"], a: 1, why: "The local array's memory is given up at the return." },
      ],
      traps: ["Freeing the same block twice.", "Losing the last pointer to a block.", "Writing <code>sizeof(a)</code> when a is a pointer: that is the pointer's size.", "Freeing a struct before the memory its members point to."],
      sheet: "T *p = malloc(n * sizeof(*p)); check NULL; free once. realloc into tmp. strlen+1 for strings. Leak, double free, use after free, overflow.",
    },
    {
      id: "c-list", ex: "b4", t: "Linked lists",
      vids: [
        ["mycodeschool: Linked List - Implementation in C/C++", "https://www.youtube.com/watch?v=vcQIFT79_50", "14 min"],
        ["mycodeschool: Linked List in C/C++ - Inserting a node at beginning", "https://www.youtube.com/watch?v=cAZ8CyDY56s", "13 min"],
        ["mycodeschool: Linked List in C/C++ - Delete a node at nth position", "https://www.youtube.com/watch?v=Y0n86K43GO4", "12 min"],
        ["mycodeschool: Reverse a linked list - Iterative method", "https://www.youtube.com/watch?v=sYcOK51hl-A", "14 min"],
      ],
      plain: "A linked list is a chain of boxes on the heap. Each <b>node</b> holds a value and a pointer to the next node, and the last one points to NULL. Adding at the front is instant, but reaching item 100 means walking there.",
      figs: [{ title: "the list 30, 20, 10", svg: `<svg viewBox="0 0 640 100" role="img" aria-label="head points to a node with 30, which points to 20, which points to 10, which points to NULL">
        <g fill="none" stroke-width="2"><rect x="100" y="30" width="110" height="40" rx="5" stroke="var(--blue)"/><rect x="260" y="30" width="110" height="40" rx="5" stroke="var(--blue)"/><rect x="420" y="30" width="110" height="40" rx="5" stroke="var(--blue)"/><path d="M160 30v40M320 30v40M480 30v40" stroke="var(--line)"/>
        <path d="M58 50H94M87 45l8 5-8 5M185 50H254M247 45l8 5-8 5M345 50H414M407 45l8 5-8 5M505 50H574M567 45l8 5-8 5" stroke="var(--fg)"/></g>
        <g fill="var(--fg)"><circle cx="185" cy="50" r="3.5"/><circle cx="345" cy="50" r="3.5"/><circle cx="505" cy="50" r="3.5"/></g>
        <g text-anchor="middle"><text x="34" y="55" class="t">head</text><text x="130" y="55" class="t">30</text><text x="290" y="55" class="t">20</text><text x="450" y="55" class="t">10</text><text x="602" y="55" class="t">NULL</text><text x="130" y="88" class="m">value</text><text x="185" y="88" class="m">next</text></g></svg>`, cap: "10 was pushed first and 30 last. New nodes go at the front, so the list is in reverse order." }],
      sym: [
        ["Get item i", "Instant", "Walk there: O(n)"],
        ["Add at the front", "Shift everything: O(n)", "Instant"],
        ["Search (unsorted)", "O(n)", "O(n)"],
        ["Extra memory", "None per item", "One pointer per item"],
      ], symTitle: "Array or linked list?", symHead: ["Task", "Array", "Linked list"],
      shown: { title: "build, print and free a list", body: `
        <pre>#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

struct node {
    int value;
    struct node *next;
};

// returns the new head
struct node *push(struct node *head, int value) {
    struct node *n = malloc(sizeof(*n));
    if (n == NULL) exit(1);
    n-&gt;value = value;
    n-&gt;next = head;
    return n;
}

void free_list(struct node *head) {
    while (head != NULL) {
        struct node *next = head-&gt;next;   // save it before freeing
        free(head);
        head = next;
    }
}

int main(void) {
    struct node *head = NULL;             // empty list
    for (int i = 1; i &lt;= 3; i++) head = push(head, i * 10);
    for (struct node *p = head; p != NULL; p = p-&gt;next) printf("%d ", p-&gt;value);
    printf("\\n");
    free_list(head);
    return 0;
}</pre><p>Output:</p><pre>30 20 10 </pre>
        <p>In <code>free_list</code> you must save <code>head-&gt;next</code> <b>before</b> freeing. After the free, the node's contents are off limits.</p>` },
      more: [{ title: "deleting a value", body: `
        <pre>struct node *delete_value(struct node *head, int value) {
    struct node *prev = NULL, *cur = head;
    while (cur != NULL &amp;&amp; cur-&gt;value != value) {
        prev = cur;
        cur = cur-&gt;next;
    }
    if (cur == NULL) return head;            // not found (or empty list)
    if (prev == NULL) head = cur-&gt;next;      // it was the first node
    else              prev-&gt;next = cur-&gt;next; // skip over it
    free(cur);
    return head;
}</pre>
        <p>Keep two pointers, one step apart. To remove <code>cur</code>, make the previous node skip over it. The first node has no previous one, so it needs its own case.</p>` }],
      qtypes: [{ title: "Write a linked list function", spot: "\"Write a function that inserts, deletes, counts or reverses …\"",
        steps: ["Draw a list of 3 nodes and mark which arrows must change.", "Write the walking loop: <code>for (p = head; p != NULL; p = p-&gt;next)</code>.", "Change the arrows in an order that never loses the rest of the list.", "Test on paper: empty list, one node, first node, last node, value not found."],
        ex: { q: "Count how often a value appears.", work: ["Start a counter at 0 and walk the list.", "Add 1 each time the value matches.", "An empty list: the loop never runs, and it returns 0. Correct."], ans: `<pre>int count(const struct node *head, int value) {
    int n = 0;
    for (const struct node *p = head; p != NULL; p = p-&gt;next) {
        if (p-&gt;value == value) n++;
    }
    return n;
}</pre>` } }],
      guided: { q: "<p>What is wrong here? <code>while (head != NULL) { free(head); head = head-&gt;next; }</code></p>", steps: ["The first line of the body frees the node.", "The second line reads <code>head-&gt;next</code> from the node that was just freed."], ans: "It is a use after free. Save <code>next</code> first, then free, then move on." },
      checks: [
        { q: "You push 1, 2, 3 and 4 at the front. What order is the list in?", opts: ["1 2 3 4", "4 3 2 1", "1 4 3 2", "Any order"], a: 1, why: "The last one pushed is at the front." },
        { q: "To insert node <code>n</code> after node <code>p</code>, which order is right?", opts: ["<code>p-&gt;next = n; n-&gt;next = p-&gt;next;</code>", "<code>n = p-&gt;next; p = n;</code>", "<code>p = n; n-&gt;next = p;</code>", "<code>n-&gt;next = p-&gt;next; p-&gt;next = n;</code>"], a: 3, why: "Connect the new node to the rest first. The first option makes n point to itself and loses the rest." },
        { q: "Why does <code>push</code> return the new head?", opts: ["The caller's head pointer has to be updated", "To check for errors only", "malloc requires it", "To free it"], a: 0, why: "The function got a copy of head. Use <code>head = push(head, x)</code>, or pass a <code>struct node **</code>." },
      ],
      traps: ["Forgetting the empty list. <code>head-&gt;next</code> crashes when head is NULL.", "Calling <code>push(head, x);</code> and ignoring the result.", "Not setting the last node's <code>next</code> to NULL."],
      sheet: "Walk: for (p = head; p != NULL; p = p->next). Insert: n->next = p->next; p->next = n. Free: save next, free, move. Test empty, first, last, missing.",
    },
    {
      id: "c-bigo", ex: "b4", t: "Searching, sorting and Big-O",
      vids: [
        ["Michael Sambol: Big-O notation in 5 minutes", "https://www.youtube.com/watch?v=__vX2sjlpXU", "5 min"],
        ["mycodeschool: What is binary search", "https://www.youtube.com/watch?v=j5uXyPJ0Pew", "13 min"],
      ],
      plain: "Big-O says how the work <b>grows</b> when the data grows. If the list gets 10 times longer, does your code take the same time, 10 times longer, or 100 times longer? It ignores the exact seconds and looks only at the shape.",
      sym: [
        ["O(1)", "Same work for any size", "<code>a[i]</code>, push on a stack"],
        ["O(log n)", "Halves what is left each step", "Binary search"],
        ["O(n)", "One pass", "Linear search, strlen, walking a list"],
        ["O(n log n)", "A little more than one pass", "Merge sort. qsort is usually about this"],
        ["O(n²)", "A loop inside a loop", "Bubble, insertion and selection sort"],
      ], symTitle: "From fast to slow", symHead: ["Name", "Meaning", "Examples"],
      shown: { title: "binary search", body: `
        <pre>#include &lt;stdio.h&gt;

// index of key in the sorted array a, or -1
int find(const int a[], int n, int key) {
    int lo = 0, hi = n - 1;
    while (lo &lt;= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == key) return mid;
        if (a[mid] &lt; key) lo = mid + 1;   // key is in the right half
        else              hi = mid - 1;   // key is in the left half
    }
    return -1;
}

int main(void) {
    int a[] = {3, 8, 12, 19, 25, 31, 44};
    printf("%d %d\\n", find(a, 7, 31), find(a, 7, 10));
    return 0;
}</pre><p>Output:</p><pre>5 -1</pre>
        <p>Looking for 31: the middle is a[3] = 19, too small, so lo = 4. The middle is now a[5] = 31. Found in 2 looks instead of 6.</p>
        <p>The array <b>must be sorted</b>. <code>lo &lt;= hi</code> matters: with <code>&lt;</code> you would skip the last item left.</p>` },
      more: [{ title: "how big is the difference?", body: `
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>n</th><th>Linear search, worst case</th><th>Binary search, worst case</th></tr></thead><tbody><tr><td>10</td><td>10</td><td>4</td></tr><tr><td>1,000</td><td>1,000</td><td>10</td></tr><tr><td>1,000,000</td><td>1,000,000</td><td>20</td></tr><tr><td>1,000,000,000</td><td>1,000,000,000</td><td>30</td></tr></tbody></table></div>
        <p>1000 times more data costs binary search only 10 more looks. But sorting first costs O(n log n), so for <b>one</b> search a linear search is cheaper.</p>` }],
      learn: ["Keep only the fastest-growing part and drop constants: 3n² + 5n + 20 is O(n²).", "Loops one after the other <b>add</b>. Loops inside each other <b>multiply</b>.", "A loop that doubles or halves its counter is O(log n).", "Big-O usually describes the <b>worst case</b> unless the question says otherwise.", "C has <code>bsearch</code> in stdlib.h. It takes the same kind of compare function as qsort."],
      qtypes: [{ title: "Find the Big-O of some code", spot: "\"What is the running time in terms of n?\"",
        steps: ["Find the loops that depend on n.", "Count how many times each one runs.", "Multiply nested loops and add separate ones.", "Look inside function calls too: strlen is itself a loop."],
        ex: { q: "<code>for (size_t i = 0; i &lt; strlen(s); i++) count += s[i] == 'a';</code>", work: ["The loop runs n times, where n is the length of s.", "strlen(s) is called for every test, and each call walks all n letters."], ans: "O(n²). Save the length in a variable first, or test <code>s[i] != '\\0'</code>, and it is O(n)." } }],
      guided: { q: "<p>Give the Big-O:</p><pre>for (int i = 0; i &lt; n; i++)\n    for (int j = 1; j &lt; n; j *= 2)\n        total++;</pre>", steps: ["The outer loop runs n times.", "j doubles: 1, 2, 4, 8 … so the inner loop runs about log n times.", "Nested, so multiply."], ans: "O(n log n)" },
      checks: [
        { q: "What does binary search need?", opts: ["A linked list", "A sorted array", "An odd number of items", "No repeated values"], a: 1, why: "Without order, one look can't rule out half of the items." },
        { q: "Insertion sort takes 1 second for some data. About how long for 10 times as much?", opts: ["10 seconds", "20 seconds", "1000 seconds", "100 seconds"], a: 3, why: "O(n²): 10² = 100 times as long." },
        { q: "Why is binary search a poor fit for a linked list?", opts: ["You can't jump to the middle", "Lists can't be sorted", "Nodes are too big", "It would change the list"], a: 0, why: "Walking to the middle is already O(n)." },
        { q: "What is 4n + 7n log n + 100?", opts: ["O(n)", "O(100)", "O(n log n)", "O(n²)"], a: 2, why: "n log n grows fastest, and constants are dropped." },
      ],
      traps: ["Running binary search on unsorted data. It gives wrong answers without an error.", "Updating <code>lo = mid</code> instead of <code>mid + 1</code>. That can loop forever.", "Calling something O(2n). Constants don't belong in Big-O."],
      sheet: "O(1) < log n < n < n log n < n^2. Nested loops multiply, separate loops add, halving = log n. Binary search: sorted, lo<=hi, mid+1 / mid-1, 1M items = 20 looks.",
    },
    {
      id: "c-adt", ex: "b4", t: "Abstract data types",
      vids: [
        ["mycodeschool: Data structures: Introduction to stack", "https://www.youtube.com/watch?v=F1F2imiOJfk", "8 min"],
        ["mycodeschool: Data structures: Introduction to Queues", "https://www.youtube.com/watch?v=XuCbpw6Bj1U", "9 min"],
        ["Jacob Sorber: Make your Data Type more Abstract with Opaque Types in C", "https://www.youtube.com/watch?v=TsUOhPsZk6k", "14 min"],
      ],
      plain: "An <b>abstract data type</b> is defined by what you can <b>do</b> with it, not by how it is built. A stack can push and pop. Whether it uses an array or a linked list inside is hidden, so you can change that later without breaking anyone's code.",
      sym: [
        ["Stack", "Last in, first out", "Undo, function calls"],
        ["Queue", "First in, first out", "Print jobs, waiting lines"],
        ["List", "Items in order, by position", "Most things"],
      ], symTitle: "Common ADTs", symHead: ["ADT", "Rule", "Used for"],
      shown: { title: "a stack: the public part (stack.h)", body: `
        <pre>#ifndef STACK_H              // include guard
#define STACK_H

typedef struct stack Stack;  // hidden: users can't see inside

Stack *stack_new(void);      // returns NULL if out of memory
int    stack_push(Stack *s, int x);     // 1 = ok, 0 = failed
int    stack_pop(Stack *s, int *out);   // 0 if empty
void   stack_free(Stack *s);

#endif</pre>
        <p>The header names <code>struct stack</code> but doesn't show what is inside. Users can hold a <code>Stack *</code>, but they can't touch its members. This is called an <b>opaque</b> (incomplete) type.</p>` },
      more: [
        { title: "the hidden part (stack.c)", body: `<pre>#include &lt;stdlib.h&gt;
#include "stack.h"

struct node  { int value; struct node *next; };
struct stack { struct node *top; };

Stack *stack_new(void) {
    Stack *s = malloc(sizeof(*s));
    if (s != NULL) s-&gt;top = NULL;
    return s;
}

int stack_push(Stack *s, int x) {
    struct node *n = malloc(sizeof(*n));
    if (n == NULL) return 0;
    n-&gt;value = x;
    n-&gt;next = s-&gt;top;
    s-&gt;top = n;
    return 1;
}

int stack_pop(Stack *s, int *out) {
    if (s-&gt;top == NULL) return 0;
    struct node *n = s-&gt;top;
    *out = n-&gt;value;
    s-&gt;top = n-&gt;next;
    free(n);
    return 1;
}

void stack_free(Stack *s) {
    int unused;
    while (stack_pop(s, &amp;unused))
        ;
    free(s);
}</pre><p>It's the linked list from the last lesson: push and pop both work at the front.</p>` },
        { title: "using it (main.c)", body: `<pre>#include &lt;stdio.h&gt;
#include "stack.h"

int main(void) {
    Stack *s = stack_new();
    if (s == NULL) return 1;
    for (int i = 1; i &lt;= 3; i++) stack_push(s, i);
    int x;
    while (stack_pop(s, &amp;x)) printf("%d ", x);
    printf("\\n");
    stack_free(s);
    return 0;
}</pre><p>Output:</p><pre>3 2 1 </pre><p>main never mentions nodes. If stack.c changed to an array, main.c wouldn't change at all.</p>` },
      ],
      guided: { q: "<p>You're writing a queue as a linked list. You add at the back and remove from the front. What should <code>struct queue</code> contain so that both are instant?</p>", steps: ["Removing from the front needs a pointer to the first node.", "Adding at the back needs the last node. Without a pointer you'd have to walk there every time.", "Careful case: when the queue becomes empty, both must be reset to NULL."], ans: "Two pointers, <code>front</code> and <code>back</code> (and often a <code>size</code>)." },
      checks: [
        { q: "Push 1, push 2, pop, push 3, pop, pop. What comes out, in order?", opts: ["1 2 3", "3 2 1", "2 3 1", "2 1 3"], a: 2, why: "Pop gives 2, then 3 goes in and comes out, then 1 is left." },
        { q: "Why hide the struct inside stack.c?", opts: ["Other code can't depend on the details, so you can change them", "To save memory", "C requires it", "To make it run faster"], a: 0, why: "This is called information hiding or encapsulation." },
        { q: "A user of stack.h writes <code>s-&gt;top</code>. What happens?", opts: ["It works", "It returns NULL", "It crashes when it runs", "It doesn't compile"], a: 3, why: "The compiler doesn't know the struct's members outside stack.c." },
      ],
      traps: ["Popping an empty stack. Decide what happens, and say so in the header.", "Making helper functions public. Mark them <code>static</code>.", "Writing a <code>new</code> function without a matching <code>free</code> function."],
      sheet: "ADT = operations, not implementation. .h: typedef struct x X; + prototypes. .c: the real struct. Stack LIFO, queue FIFO. Every _new needs a _free.",
    },
    {
      id: "c-tree", ex: "b4", t: "Binary search trees",
      vids: [
        ["mycodeschool: Data structures: Binary Search Tree", "https://www.youtube.com/watch?v=pYT9F8_LFTM", "19 min"],
        ["mycodeschool: Binary search tree - Implementation in C/C++", "https://www.youtube.com/watch?v=COZK7NATh4k", "19 min"],
        ["mycodeschool: Binary tree traversal: Preorder, Inorder, Postorder", "https://www.youtube.com/watch?v=gm8DUJJhmY4", "14 min"],
        ["mycodeschool: Delete a node from Binary Search Tree", "https://www.youtube.com/watch?v=gcULXE7ViZw", "18 min"],
      ],
      plain: "A linked list node has one arrow. A tree node has two: <b>left</b> for smaller keys and <b>right</b> for larger ones. At every node you go one way and ignore the other side, just like binary search. And unlike a sorted array, adding a key doesn't shift anything.",
      figs: [{ title: "insert 50, 30, 70, 20, 40, 80", svg: `<svg viewBox="0 0 640 210" role="img" aria-label="Root 50. Left child 30 with children 20 and 40. Right child 70 with right child 80">
        <g stroke="var(--fg)" stroke-width="1.5"><path d="M302 44L218 86M338 44L422 86M182 114L138 156M218 114L262 156M458 114L502 156"/></g>
        <g fill="none" stroke="var(--blue)" stroke-width="2"><circle cx="320" cy="30" r="22"/><circle cx="200" cy="100" r="22"/><circle cx="440" cy="100" r="22"/><circle cx="120" cy="170" r="22"/><circle cx="280" cy="170" r="22"/><circle cx="520" cy="170" r="22"/></g>
        <g text-anchor="middle"><text x="320" y="34" class="t b">50</text><text x="200" y="104" class="t b">30</text><text x="440" y="104" class="t b">70</text><text x="120" y="174" class="t b">20</text><text x="280" y="174" class="t b">40</text><text x="520" y="174" class="t b">80</text><text x="238" y="56" class="m">smaller</text><text x="390" y="58" class="m">larger</text></g></svg>`, cap: "Everything left of 50 is smaller and everything right is larger. The same rule holds at every node." }],
      sym: [
        ["Root", "The node at the top", "50"],
        ["Leaf", "A node with no children", "20, 40, 80"],
        ["Height", "The number of levels (some books count one less)", "3"],
        ["In-order", "Left, node, right", "20 30 40 50 70 80"],
        ["Pre-order", "Node, left, right", "50 30 20 40 70 80"],
        ["Post-order", "Left, right, node", "20 40 30 80 70 50"],
      ], symTitle: "The words", symHead: ["Word", "Meaning", "In the diagram"],
      shown: { title: "build, print and free a tree", body: `
        <pre>#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

struct tnode {
    int key;
    struct tnode *left, *right;
};

// returns the root of the tree with key added
struct tnode *insert(struct tnode *t, int key) {
    if (t == NULL) {                      // empty spot: put it here
        struct tnode *n = malloc(sizeof(*n));
        if (n == NULL) exit(1);
        n-&gt;key = key;
        n-&gt;left = n-&gt;right = NULL;
        return n;
    }
    if (key &lt; t-&gt;key)      t-&gt;left  = insert(t-&gt;left, key);
    else if (key &gt; t-&gt;key) t-&gt;right = insert(t-&gt;right, key);
    return t;                             // equal: already there
}

void print_sorted(const struct tnode *t) {
    if (t == NULL) return;
    print_sorted(t-&gt;left);
    printf("%d ", t-&gt;key);
    print_sorted(t-&gt;right);
}

void free_tree(struct tnode *t) {
    if (t == NULL) return;
    free_tree(t-&gt;left);
    free_tree(t-&gt;right);
    free(t);                              // the node itself goes last
}

int main(void) {
    int a[] = {50, 30, 70, 20, 40, 80};
    struct tnode *root = NULL;
    for (int i = 0; i &lt; 6; i++) root = insert(root, a[i]);
    print_sorted(root);
    printf("\\n");
    free_tree(root);
    return 0;
}</pre><p>Output:</p><pre>20 30 40 50 70 80</pre>
        <p>In-order printing gives the keys <b>sorted</b>. Freeing uses post-order: free the children first, because after <code>free(t)</code> you can't read <code>t-&gt;left</code>.</p>` },
      more: [
        { title: "search and height", body: `
          <pre>const struct tnode *search(const struct tnode *t, int key) {
    while (t != NULL &amp;&amp; t-&gt;key != key) {
        t = key &lt; t-&gt;key ? t-&gt;left : t-&gt;right;
    }
    return t;                 // NULL if it isn't there
}

int height(const struct tnode *t) {   // levels: 0 for an empty tree
    if (t == NULL) return 0;
    int l = height(t-&gt;left), r = height(t-&gt;right);
    return 1 + (l &gt; r ? l : r);
}</pre>
          <p>Search only ever goes down one path, so a loop is enough. Height has to look at both sides, so it is naturally recursive.</p>` },
        { title: "deleting a key", body: `
          <p><b>No children:</b> free it and set the parent's arrow to NULL.</p>
          <p><b>One child:</b> the parent's arrow skips to that child, as in a linked list.</p>
          <p><b>Two children:</b> copy in the smallest key from its <b>right</b> side, then delete that key from the right side. It has at most one child, so it is an easy case.</p>
          <p>Deleting 50 above: the smallest key on the right is 70. The root becomes 70, and 80 moves up.</p>` },
      ],
      learn: ["Search, insert and delete take O(height).", "A bushy tree has a height of about log n. Keys added <b>in sorted order</b> make a chain of height n, and then it is as slow as a list.", "<code>root = insert(root, key)</code>: keep the returned value, because the first insert changes root from NULL.", "Most tree functions look alike: if t is NULL return, then handle left, right and this node."],
      guided: { q: "<p>Insert 8, 3, 10, 1, 6, 14, 4 into an empty tree. How many nodes do you look at to find 4, and what does pre-order print?</p>", steps: ["8 is the root. 3 goes left and 10 goes right.", "1 is left of 3 and 6 is right of 3. 14 is right of 10. 4 goes left at 8, right at 3, left at 6.", "Path to 4: 8, 3, 6, 4."], ans: "4 nodes. Pre-order: 8 3 1 6 4 10 14." },
      checks: [
        { q: "Which order prints a binary search tree from smallest to largest?", opts: ["Pre-order", "In-order", "Post-order", "The order of insertion"], a: 1, why: "Left (smaller), node, right (larger)." },
        { q: "You insert 1, 2, 3, 4, 5 in that order. What is the height, in levels?", opts: ["3", "2", "5", "1"], a: 2, why: "Every key goes right, so it is really a linked list." },
        { q: "Why must <code>free_tree</code> free the children before the node?", opts: ["It is faster", "Leaves are bigger", "free only works on leaves", "The node holds the only pointers to them"], a: 3, why: "After freeing the node, using its pointers is a use-after-free bug." },
      ],
      links: [["VisuAlgo: watch insert, search and delete step by step", "https://visualgo.net/en/bst"]],
      traps: ["Checking only that each child is on the right side of its parent. The <b>whole</b> left side must be smaller than the node.", "Calling <code>insert(root, key);</code> and ignoring the result.", "Forgetting the NULL test at the start of a recursive function."],
      sheet: "BST: left < node < right, everywhere. In-order = sorted. Free in post-order. O(height): log n if bushy, n if inserted sorted. root = insert(root, key).",
    },
    {
      id: "c-fp", ex: "b4", t: "Function pointers and qsort",
      vids: [
        ["Portfolio Courses: Function Pointers", "https://www.youtube.com/watch?v=f_uWOWViYc0", "19 min"],
        ["Portfolio Courses: Using qsort() To Sort An Array", "https://www.youtube.com/watch?v=rHoOWG6Ihs4", "10 min"],
      ],
      plain: "Functions have addresses too, so you can pass one function to another. The library's <code>qsort</code> can sort <b>anything</b>, because you hand it a function that knows how to compare two items.",
      shown: { title: "sorting ints", body: `
        <pre>#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int by_value(const void *a, const void *b) {
    int x = *(const int *) a;
    int y = *(const int *) b;
    return (x &gt; y) - (x &lt; y);     // negative, 0 or positive
}

int main(void) {
    int v[] = {30, 4, 100, 21};
    qsort(v, 4, sizeof(v[0]), by_value);   // pass the function itself
    for (int i = 0; i &lt; 4; i++) printf("%d ", v[i]);
    printf("\\n");
    return 0;
}</pre><p>Output:</p><pre>4 21 30 100 </pre>
        <p>qsort doesn't know the type, so it hands you <code>const void *</code> (\"address of something\"). You convert that to <code>const int *</code> and then follow it.</p>` },
      sym: [
        ["Negative", "a comes before b", ""],
        ["0", "They are equal", "Their order isn't guaranteed"],
        ["Positive", "a comes after b", ""],
      ], symTitle: "What the compare function returns", symHead: ["Result", "Meaning", "Note"],
      learn: ["<code>int (*f)(int)</code> reads \"f is a pointer to a function that takes an int and returns an int\".", "The brackets matter: <code>int *f(int)</code> is a function that returns an <code>int *</code>.", "A function's name without brackets is its address: pass <code>by_value</code>, not <code>by_value()</code>.", "To sort from largest to smallest, swap the roles of a and b."],
      guided: { q: `<p>What does this print?</p><pre>int twice(int x)  { return 2 * x; }
int square(int x) { return x * x; }

int apply(int (*f)(int), int x) { return f(x); }

int main(void) {
    printf("%d %d\\n", apply(twice, 5), apply(square, 5));
    return 0;
}</pre>`, steps: ["In the first call f is <code>twice</code>, so f(5) = 10.", "In the second call f is <code>square</code>, so f(5) = 25."], ans: "<code>10 25</code>" },
      checks: [
        { q: "Why is <code>return x - y;</code> risky in a compare function?", opts: ["It sorts backwards", "It can overflow for very large values", "It isn't an int", "qsort needs 1, 0 or −1 exactly"], a: 1, why: "For example, a large positive minus a large negative doesn't fit in an int. qsort accepts any negative or positive number." },
        { q: "You sort an array of <code>char *</code> strings. What does <code>const void *a</code> really point to?", opts: ["A char", "The whole array", "An int", "A <code>char *</code> (one element of the array)"], a: 3, why: "It is the address of an element, so use <code>*(char * const *) a</code> and then strcmp." },
        { q: "What is the third argument of <code>qsort</code>?", opts: ["The size of one element in bytes", "The number of elements", "The size of the array", "The compare function"], a: 0, why: "The order is: array, count, element size, compare function." },
      ],
      traps: ["Writing <code>by_value()</code> when passing the function.", "Comparing the pointers instead of the values they point to.", "Using <code>*</code> on a <code>void *</code> without converting it first."],
      sheet: "qsort(a, n, sizeof(a[0]), cmp). cmp(const void *, const void *) returns <0, 0, >0. int (*f)(int) = pointer to function.",
    },
    {
      id: "c-debug", ex: "b4", t: "Finding bugs: gdb and valgrind",
      vids: [
        ["Low Level: GDB is REALLY easy! Find Bugs in Your Code with Only A Few Commands", "https://www.youtube.com/watch?v=Dq8l1_-QgAc", "7 min"],
        ["Jacob Sorber: Finding memory errors with Valgrind", "https://www.youtube.com/watch?v=Sddn1UjzSAo", "3 min"],
        ["Brian Fraser: C Dynamic Memory Debugging with Valgrind", "https://www.youtube.com/watch?v=bb1bTJtgXrI", "18 min"],
      ],
      plain: "Memory bugs often show up far from the line that caused them. Don't guess. <b>valgrind</b> watches every memory access and tells you which line did it. <b>gdb</b> lets you pause a program and look inside.",
      sym: [
        ["<code>break main</code>, <code>break file.c:12</code>", "Pause there", ""],
        ["<code>run</code>", "Start the program", "Arguments go after it"],
        ["<code>next</code>, <code>step</code>", "Next line. step goes <b>into</b> functions", "Short: n, s"],
        ["<code>print x</code>", "Show a value", "Works for <code>*p</code> and <code>a[i]</code> too"],
        ["<code>backtrace</code>", "How did we get here?", "First thing to type after a crash"],
        ["<code>continue</code>, <code>quit</code>", "Run on, leave", "Short: c, q"],
      ], symTitle: "The gdb commands you need", symHead: ["Command", "What it does", "Note"],
      deep: [{ title: "what valgrind is telling you", body: `
        <p>Compile with <code>-g</code>, then run <code>valgrind --leak-check=full ./prog</code>. Fix the <b>first</b> error first.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Message</th><th>What it usually means</th></tr></thead><tbody>
        <tr><td>Invalid write of size 4</td><td>Writing outside a block, or after free. 4 bytes suggests an int</td></tr>
        <tr><td>Invalid read of size 8</td><td>The same for reading. 8 bytes suggests a pointer or a double</td></tr>
        <tr><td>Conditional jump … depends on uninitialised value(s)</td><td>An <code>if</code> or loop used a variable you never set</td></tr>
        <tr><td>definitely lost: 12 bytes in 1 blocks</td><td>A leak: nothing points to that block any more</td></tr>
        <tr><td>Invalid free()</td><td>Freed twice, or not a pointer from malloc</td></tr></tbody></table></div>` }],
      shown: { title: "a program that \"works\"", body: `
        <pre>#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int main(void) {
    int *a = malloc(3 * sizeof(*a));
    if (a == NULL) return 1;
    for (int i = 0; i &lt;= 3; i++) a[i] = i;   // line 7
    printf("%d\\n", a[2]);
    return 0;
}</pre>
        <p>I ran this and it printed <code>2</code>, as if nothing was wrong. It has two bugs.</p>
        <p><b>1. Overflow, line 7:</b> <code>i &lt;= 3</code> writes a[3], but the block only holds a[0] to a[2]. A memory checker reports a write of size 4 on that line. Fix: <code>i &lt; 3</code>.</p>
        <p><b>2. Leak:</b> there's no <code>free(a);</code> before the return. That is 12 bytes lost.</p>` },
      learn: ["<b>Segmentation fault</b> means you used memory that isn't yours: often NULL, an uninitialized pointer or a wild index.", "To find the line: <code>gdb ./prog</code>, then <code>run</code>, then <code>backtrace</code>.", "<code>-fsanitize=address</code> is a gcc option that finds many of the same bugs while the program runs. Don't combine it with valgrind.", "Print debugging: end messages with a newline, or they may not appear before a crash."],
      guided: { q: "<p>Your list program crashes. gdb's backtrace shows <code>#0 count (head=0x0, value=5) at list.c:14</code>. What do you know?</p>", steps: ["Frame #0 is where it stopped: function <code>count</code>, line 14 of list.c.", "<code>head=0x0</code> means head is NULL.", "So line 14 probably uses <code>head-&gt;…</code> without checking."], ans: "count was called with an empty list and used it. Look at line 14, and make the loop test <code>p != NULL</code> before using p." },
      checks: [
        { q: "Your program prints the right answer. Does that mean it has no memory bugs?", opts: ["Yes", "Yes, if gcc gave no errors", "No, undefined behaviour can look fine", "Only on Linux"], a: 2, why: "The example above printed the right thing with two bugs in it." },
        { q: "Which gdb command goes <b>inside</b> a function call?", opts: ["<code>step</code>", "<code>next</code>", "<code>print</code>", "<code>break</code>"], a: 0, why: "next runs the whole call and stops on the following line." },
        { q: "What must you add when compiling so valgrind can show line numbers?", opts: ["<code>-o</code>", "<code>-c</code>", "<code>-std=c99</code>", "<code>-g</code>"], a: 3, why: "-g keeps the debug information." },
      ],
      traps: ["Fixing the last valgrind error first. Later ones are often caused by the first.", "Forgetting to recompile after a fix.", "Thinking the crash line is always the guilty line. The damage may have been done earlier."],
      sheet: "gcc -g. valgrind --leak-check=full ./prog, fix the first error first. gdb: break, run, next, step, print, backtrace, continue. Segfault = memory that isn't yours.",
    },
  ],
  guide: { info: "", unit: "sections", sections: [] },   // Study guide
  practice: {
    note: "Written coding problems, 10 marks each. Write your answer on paper first, about 12 minutes per problem, then mark yourself with the guide. <b>Midterm Part B:</b> 3 problems, 30 marks, 35 minutes. <b>Final Part B:</b> 6 problems, 60 marks, 75 minutes. Do Part A of each in the Practice exams tab. The syllabus says midterm 2 and the final have written questions, but it doesn't show their style or length, so these are my own.",
    sets: [["w1", "C basics"], ["w2", "Pointers and strings"], ["w3", "Structs and the heap"], ["m1", "Midterm Part B"], ["f1", "Final Part B"]],
    questions: [
      { x: "w1", n: 1, t: "Reverse a number (10 marks)", b: `
        <p><b>(a)</b> Write <code>int reverse(int n)</code>, which returns the digits of a non-negative number in reverse order, so 1234 becomes 4321. Don't use strings. [6]<br><b>(b)</b> Use it to write <code>int is_palindrome(int n)</code>. [2]<br><b>(c)</b> What does <code>reverse(120)</code> return, and why? [2]</p>`, a: `
        <pre>int reverse(int n) {
    int r = 0;
    while (n &gt; 0) {
        r = r * 10 + n % 10;   // move r left, add the last digit
        n /= 10;
    }
    return r;
}

int is_palindrome(int n) {
    return n == reverse(n);
}</pre>
        <p><b>(a)</b> A loop that stops at 0 [1], last digit with <code>% 10</code> [1], drop it with <code>/ 10</code> [1], build r with <code>r * 10 + digit</code> [2], start r at 0 and return it [1].</p>
        <p><b>(b)</b> Compares n with its reverse [1] and returns the result [1].</p>
        <p><b>(c)</b> 21 [1]. The reverse is 021, and an int doesn't store leading zeros [1]. For very large numbers the reverse may not fit in an int.</p>` },
      { x: "w1", n: 2, t: "Remove duplicates from a sorted array (10 marks)", b: `
        <p>Write <code>int remove_duplicates(int a[], int n)</code>. The array is sorted. Keep one copy of each value at the front, in order, and return how many there are. Don't use a second array.</p><p>Example: 1 1 2 5 5 5 9 becomes 1 2 5 9, and the function returns 4.</p>`, a: `
        <pre>int remove_duplicates(int a[], int n) {
    if (n == 0) return 0;
    int k = 1;                      // a[0] always stays
    for (int i = 1; i &lt; n; i++) {
        if (a[i] != a[k - 1]) {     // different from the last one kept
            a[k] = a[i];
            k++;
        }
    }
    return k;
}</pre>
        <p>Handles n = 0 [1]. Uses two positions: one that reads, one that writes [3]. Compares with the last value kept [2]. Copies and moves the write position on [2]. Correct loop bounds [1]. Returns the count [1].</p>
        <p>The caller's array really changes, because <code>a</code> is a pointer to it.</p>` },
      { x: "w2", n: 1, t: "Trace the pointers (10 marks)", b: `
        <p>What does this program print? Show a memory diagram after each line of <code>mystery</code> for the first call.</p><pre>void mystery(int *p, int *q, int r) {
    *p = *q + r;
    q = p;
    *q = *q + 1;
    r = 100;
}

int main(void) {
    int a = 1, b = 2, c = 3;
    mystery(&amp;a, &amp;b, c);
    printf("%d %d %d\\n", a, b, c);
    mystery(&amp;b, &amp;b, a);
    printf("%d %d %d\\n", a, b, c);
    return 0;
}</pre>`, a: `
        <pre>6 2 3
6 9 3</pre>
        <p><b>First call</b> (p to a, q to b, r = 3): <code>*p = *q + r</code> makes a = 2 + 3 = 5 [2]. <code>q = p</code> points q at a [1]. <code>*q = *q + 1</code> makes a = 6 [1]. <code>r = 100</code> only changes a copy, so c stays 3 [1].</p>
        <p><b>Second call</b> (p and q both to b, r = 6): b = 2 + 6 = 8 [2], then b = 9 [1].</p>
        <p>Both output lines correct [2].</p>` },
      { x: "w2", n: 2, t: "Count the words (10 marks)", b: `
        <p>Write <code>int count_words(const char *s)</code>. Words are separated by one or more spaces, and there may be spaces at the start and end. Use a pointer to walk the string, with no library functions.</p>`, a: `
        <pre>int count_words(const char *s) {
    int count = 0, in_word = 0;
    for (; *s != '\\0'; s++) {
        if (*s == ' ') {
            in_word = 0;
        } else if (!in_word) {      // first letter of a new word
            in_word = 1;
            count++;
        }
    }
    return count;
}</pre>
        <p>Stops at the null character [2]. Moves a pointer along [1]. Remembers whether it is inside a word [3]. Counts only at the <b>start</b> of a word [2]. Works for the empty string and for only spaces: both give 0 [2].</p>
        <p>Counting spaces and adding 1 is the tempting answer, but it fails with double spaces.</p>` },
      { x: "w2", n: 3, t: "Join two strings (10 marks)", b: `
        <p>Write <code>char *join(const char *a, const char *b, char sep)</code>. It returns a <b>new</b> string on the heap, so <code>join(\"cmput\", \"201\", '-')</code> gives \"cmput-201\". Return NULL if there is no memory. [8]</p><p>Who has to free the result? [2]</p>`, a: `
        <pre>char *join(const char *a, const char *b, char sep) {
    size_t la = strlen(a), lb = strlen(b);
    char *t = malloc(la + 1 + lb + 1);   // a, sep, b, '\\0'
    if (t == NULL) return NULL;
    strcpy(t, a);
    t[la] = sep;
    strcpy(t + la + 1, b);               // copies the '\\0' too
    return t;
}</pre>
        <p>Right size: both lengths + 1 for the separator + 1 for the null [3]. Checks malloc [1]. Copies a [1], puts in the separator [1], copies b to the right place [1], and the result ends with a null [1].</p>
        <p>The <b>caller</b> frees it [1], because join can't free memory it is returning [1].</p>` },
      { x: "w3", n: 1, t: "Best student (10 marks)", b: `
        <p><b>(a)</b> Define a type <code>Student</code> with a name of up to 29 characters and 3 marks. [2]<br><b>(b)</b> Write <code>average</code>, which takes a pointer to a Student. [3]<br><b>(c)</b> Write <code>best</code>, which returns a pointer to the student with the highest average in an array of n, or NULL if n is 0. [5]</p>`, a: `
        <pre>typedef struct {
    char name[30];
    double marks[3];
} Student;

double average(const Student *s) {
    return (s-&gt;marks[0] + s-&gt;marks[1] + s-&gt;marks[2]) / 3;
}

const Student *best(const Student a[], int n) {
    if (n &lt;= 0) return NULL;
    const Student *b = &amp;a[0];
    for (int i = 1; i &lt; n; i++) {
        if (average(&amp;a[i]) &gt; average(b)) b = &amp;a[i];
    }
    return b;
}</pre>
        <p><b>(a)</b> Room for 30 chars, including the null [1]. Correct typedef with a semicolon [1].</p>
        <p><b>(b)</b> Uses <code>-&gt;</code> [1], adds the three marks [1], and divides without losing decimals [1].</p>
        <p><b>(c)</b> Handles n = 0 [1], starts with the first student [1], loops over the rest [1], compares averages [1], and returns a pointer into the array, not to a local copy [1].</p>` },
      { x: "w3", n: 2, t: "Linked list: sorted insert and reverse (10 marks)", b: `
        <p>Use <code>struct node { int value; struct node *next; };</code></p>
        <p><b>(a)</b> Write <code>insert_sorted(head, value)</code>. It adds a value to a list that is in increasing order, keeps the order, and returns the head. [6]<br><b>(b)</b> Write <code>reverse(head)</code> without making any new nodes. It returns the new head. [4]</p>`, a: `
        <pre>struct node *insert_sorted(struct node *head, int value) {
    struct node *n = malloc(sizeof(*n));
    if (n == NULL) return head;
    n-&gt;value = value;
    if (head == NULL || value &lt;= head-&gt;value) {   // goes first
        n-&gt;next = head;
        return n;
    }
    struct node *p = head;
    while (p-&gt;next != NULL &amp;&amp; p-&gt;next-&gt;value &lt; value) p = p-&gt;next;
    n-&gt;next = p-&gt;next;
    p-&gt;next = n;
    return head;
}

struct node *reverse(struct node *head) {
    struct node *prev = NULL;
    while (head != NULL) {
        struct node *next = head-&gt;next;   // save the rest
        head-&gt;next = prev;                // turn the arrow around
        prev = head;
        head = next;
    }
    return prev;
}</pre>
        <p><b>(a)</b> Creates and fills a node, checking malloc [1]. Handles an empty list [1] and going first [1]. Stops at the node <b>before</b> the right spot [1], tests <code>p-&gt;next != NULL</code> first [1], and links in the right order [1].</p>
        <p><b>(b)</b> Saves next [1], turns the arrow around [1], moves both pointers on [1], and returns prev, not head [1].</p>` },
      { x: "w3", n: 3, t: "A queue (10 marks)", b: `
        <p>A queue is stored as a linked list with a pointer to the front and one to the back. Write the two structs, <code>enqueue</code> (add at the back) and <code>dequeue</code> (remove from the front). Both must be instant whatever the length, and both return 1 for success or 0 for failure.</p>`, a: `
        <pre>#include &lt;stdlib.h&gt;

struct node  { int value; struct node *next; };
struct queue { struct node *front, *back; };

int enqueue(struct queue *q, int x) {
    struct node *n = malloc(sizeof(*n));
    if (n == NULL) return 0;
    n-&gt;value = x;
    n-&gt;next = NULL;                       // it will be the last one
    if (q-&gt;back == NULL) q-&gt;front = n;    // the queue was empty
    else                 q-&gt;back-&gt;next = n;
    q-&gt;back = n;
    return 1;
}

int dequeue(struct queue *q, int *out) {
    struct node *n = q-&gt;front;
    if (n == NULL) return 0;
    *out = n-&gt;value;
    q-&gt;front = n-&gt;next;
    if (q-&gt;front == NULL) q-&gt;back = NULL; // it is empty now
    free(n);
    return 1;
}</pre>
        <p>Structs [2]. <b>enqueue:</b> new node with next = NULL [1], the empty case sets front [1], otherwise links after back [1], moves back [1]. <b>dequeue:</b> returns 0 when empty [1], passes the value out through the pointer [1], moves front and frees the node [1], and resets back when the queue becomes empty [1].</p>
        <p>Forgetting that last reset is the classic bug: back would point to freed memory.</p>` },
      { x: "w3", n: 4, t: "Find the bugs (10 marks)", b: `
        <p>This should return a heap copy of an array of n strings. It has a bug on each of lines 2, 3, 4 and 5. Say what is wrong with each one and what could happen [8]. Then write a function that frees the result [2].</p><pre>char **copy_names(char *names[], int n) {
    char **out = malloc(n);                      // line 2
    for (int i = 0; i &lt;= n; i++) {               // line 3
        out[i] = malloc(strlen(names[i]));       // line 4
        out[i] = names[i];                       // line 5
    }
    return out;
}</pre>`, a: `
        <p><b>Line 2:</b> <code>malloc(n)</code> gives n bytes, but it needs n <b>pointers</b> [1]. Later writes go past the end [1].</p>
        <p><b>Line 3:</b> <code>i &lt;= n</code> goes one too far [1] and reads names[n], which doesn't exist [1].</p>
        <p><b>Line 4:</b> no + 1 for the null [1], so copying the text would overflow by one byte [1].</p>
        <p><b>Line 5:</b> it copies the <b>pointer</b>, not the text [1]. The new block leaks, and the \"copy\" still shares the original's memory [1].</p>
        <p>None of the mallocs are checked either. Corrected, with the free function [2]:</p><pre>char **copy_names(char *names[], int n) {
    char **out = malloc(n * sizeof(*out));
    if (out == NULL) return NULL;
    for (int i = 0; i &lt; n; i++) {
        out[i] = malloc(strlen(names[i]) + 1);
        if (out[i] == NULL) {                    // undo what we did
            while (i &gt; 0) free(out[--i]);
            free(out);
            return NULL;
        }
        strcpy(out[i], names[i]);
    }
    return out;
}

void free_names(char **out, int n) {
    for (int i = 0; i &lt; n; i++) free(out[i]);
    free(out);
}</pre>` },
      { x: "m1", n: 1, t: "Trace the array (10 marks)", b: `
        <p>What does this program print? Show the array after each change.</p><pre>#include &lt;stdio.h&gt;

void f(int *p, int n) {
    for (int i = 0; i &lt; n; i++) p[i] += i;
    p = p + n;
    *p = 0;
}

int main(void) {
    int a[5] = {5, 5, 5, 5, 5};
    int *q = a + 1;
    f(q, 2);
    *q++ = 9;
    *q += 10;
    for (int i = 0; i &lt; 5; i++) printf("%d ", a[i]);
    printf("%d\\n", (int) (q - a));
    return 0;
}</pre>`, a: `
        <pre>5 9 16 0 5 2</pre>
        <p><b>In f:</b> p starts at a[1]. The loop adds 0 to a[1] and 1 to a[2], so a = 5 5 6 5 5 [2]. <code>p = p + 2</code> moves p to a[3] [1], and a[3] becomes 0 [1].</p>
        <p><b>Back in main:</b> q still points to a[1], because f only had a copy of the pointer [1]. <code>*q++ = 9</code> sets a[1] = 9, <b>then</b> moves q to a[2] [2]. <code>*q += 10</code> makes a[2] = 16 [1].</p>
        <p>The array line is correct [1]. <code>q - a</code> is 2, counted in elements [1].</p>` },
      { x: "m1", n: 2, t: "Remove a character (10 marks)", b: `
        <p><b>(a)</b> Write <code>void squeeze(char *s, char c)</code>. It removes every c from the string, in place, without a second array. So \"banana\" without 'a' becomes \"bnn\". [8]</p><p><b>(b)</b> Why would <code>char *t = \"banana\"; squeeze(t, 'a');</code> be a bug? [2]</p>`, a: `
        <pre>void squeeze(char *s, char c) {
    char *w = s;                  // where the next kept letter goes
    for (; *s != '\\0'; s++) {
        if (*s != c) {
            *w = *s;
            w++;
        }
    }
    *w = '\\0';                    // end the shorter string
}</pre>
        <p><b>(a)</b> Two positions, one that reads and one that writes [2]. Stops at the null character [1]. Copies only the letters to keep [2]. Moves the write position only then [1]. Ends the new string with a null [2].</p>
        <p><b>(b)</b> t points to a string literal [1], and changing one is undefined behaviour, usually a crash [1]. Use <code>char t[] = \"banana\";</code> to get your own copy.</p>` },
      { x: "m1", n: 3, t: "Second largest (10 marks)", b: `
        <p>Write <code>int second_largest(const int a[], int n, int *out)</code>. It stores the second largest <b>different</b> value in <code>*out</code> and returns 1. If there isn't one, it returns 0 and leaves <code>*out</code> alone.</p><p>Examples: 4 9 7 9 gives 7. 5 5 5 has none. Go through the array only once.</p>`, a: `
        <pre>int second_largest(const int a[], int n, int *out) {
    if (n &lt; 1) return 0;
    int max = a[0], second = 0, found = 0;
    for (int i = 1; i &lt; n; i++) {
        if (a[i] &gt; max) {
            second = max;             // the old best drops to second
            max = a[i];
            found = 1;
        } else if (a[i] &lt; max &amp;&amp; (!found || a[i] &gt; second)) {
            second = a[i];
            found = 1;
        }
    }
    if (found) *out = second;
    return found;
}</pre>
        <p>Handles n of 0 and arrays with no second value [2]. Tracks the largest [1]. When a new largest is found, the old one becomes second [2]. Handles values between the two [2]. Ignores repeats of the largest [1]. Writes through <code>*out</code> only when there is an answer [1]. Returns 1 or 0 [1].</p>
        <p>Starting <code>second</code> at 0 without a <code>found</code> flag is the classic mistake: it fails for negative numbers such as −3, −8.</p>` },
      { x: "f1", n: 1, t: "Permissions in bits (10 marks)", b: `
        <p>Permissions are kept in an unsigned int: bit 0 is read, bit 1 is write and bit 2 is execute.</p>
        <p><b>(a)</b> Define READ, WRITE and EXEC with shifts. [2]<br><b>(b)</b> Write <code>grant</code> and <code>revoke</code>. Both take the permissions and which ones to change, and return the new value. [4]<br><b>(c)</b> Write <code>has_all(perms, which)</code>, which returns 1 only if <b>every</b> bit in which is on. [2]<br><b>(d)</b> perms is 0. You grant READ | EXEC, then revoke READ. What number do you have? [2]</p>`, a: `
        <pre>#define READ  (1u &lt;&lt; 0)
#define WRITE (1u &lt;&lt; 1)
#define EXEC  (1u &lt;&lt; 2)

unsigned grant(unsigned perms, unsigned which)  { return perms | which; }
unsigned revoke(unsigned perms, unsigned which) { return perms &amp; ~which; }
int has_all(unsigned perms, unsigned which)     { return (perms &amp; which) == which; }</pre>
        <p><b>(a)</b> 1, 2 and 4 made with shifts [1], with brackets around each one [1].</p>
        <p><b>(b)</b> grant uses or [2]. revoke uses and with the flipped mask [2]. Using <code>^</code> or <code>-</code> for revoke breaks when the permission was already off.</p>
        <p><b>(c)</b> Keeps only the bits in question [1] and compares with which, not with 0 [1]. Testing <code>!= 0</code> would accept any one of them.</p>
        <p><b>(d)</b> 101 = 5 after the grant [1], then 100 = <b>4</b> [1].</p>` },
      { x: "f1", n: 2, t: "Split a program into files (10 marks)", b: `
        <p>A program has <code>main</code>, which calls <code>double mean(const int a[], int n)</code>. You want main in main.c and mean in stats.c.</p>
        <p><b>(a)</b> Write stats.h. [4]<br><b>(b)</b> Write a Makefile that builds <code>prog</code> and rebuilds only what is needed. [5]<br><b>(c)</b> You change only stats.c. Which commands does make run? [1]</p>`, a: `
        <pre>#ifndef STATS_H
#define STATS_H

double mean(const int a[], int n);

#endif</pre>
        <p><b>(a)</b> Include guard: ifndef, define and endif [2]. The prototype [1] with a semicolon and no function body [1].</p>
        <pre>prog: main.o stats.o
	gcc -o prog main.o stats.o

main.o: main.c stats.h
	gcc -Wall -Wextra -std=c99 -g -c main.c

stats.o: stats.c stats.h
	gcc -Wall -Wextra -std=c99 -g -c stats.c</pre>
        <p><b>(b)</b> prog depends on both .o files [1] and links them [1]. Each .o has its own rule using <code>-c</code> [1]. Both list stats.h [1]. Command lines start with a tab [1].</p>
        <p><b>(c)</b> It compiles stats.c, then links prog. main.o is left alone [1].</p>` },
      { x: "f1", n: 3, t: "Average from a file (10 marks)", b: `
        <p>Write a complete program that takes a file name on the command line. Each line has a name (up to 29 letters, no spaces) and a mark. Print how many marks there are, the average, and who has the best mark. Handle every problem you can think of.</p><pre>Ali 80
Sara 91.5
Liam 64</pre><p>should print:</p><pre>3 marks, average 78.5, best Sara</pre>`, a: `
        <pre>#include &lt;stdio.h&gt;

int main(int argc, char *argv[]) {
    if (argc != 2) {
        fprintf(stderr, "usage: %s file\\n", argv[0]);
        return 1;
    }
    FILE *fp = fopen(argv[1], "r");
    if (fp == NULL) {
        perror(argv[1]);
        return 1;
    }
    char name[30], best[30] = "";
    double mark, sum = 0, top = -1;
    int n = 0;
    while (fscanf(fp, "%29s %lf", name, &amp;mark) == 2) {
        sum += mark;
        n++;
        if (mark &gt; top) {
            top = mark;
            snprintf(best, sizeof(best), "%s", name);
        }
    }
    fclose(fp);
    if (n == 0) {
        printf("no marks\\n");
        return 0;
    }
    printf("%d marks, average %.1f, best %s\\n", n, sum / n, best);
    return 0;
}</pre>
        <p>Checks argc and explains how to use the program [1]. Checks fopen for NULL [1]. Errors go to stderr and return non-zero [1]. The loop tests the result of fscanf, not feof [2]. <code>%29s</code> limits the name [1]. Adds and counts [1]. Keeps the best mark and copies the name with it [1]. Avoids dividing by 0 for an empty file [1]. Closes the file [1].</p>
        <p><code>best = name</code> doesn't compile for arrays, and saving a pointer to name wouldn't work either: name changes on the next line.</p>` },
      { x: "f1", n: 4, t: "Merge two sorted lists (10 marks)", b: `
        <p>Use <code>struct node { int value; struct node *next; };</code></p>
        <p><b>(a)</b> Write <code>struct node *merge(struct node *a, struct node *b)</code>. Both lists are in increasing order. Join their nodes into one sorted list and return its head. Don't make any new nodes on the heap. [8]<br><b>(b)</b> What is its Big-O for lists of length n and m? [1]<br><b>(c)</b> After the call, should you free a, b and the result? [1]</p>`, a: `
        <pre>struct node *merge(struct node *a, struct node *b) {
    struct node dummy = {0, NULL};     // a fake first node
    struct node *tail = &amp;dummy;
    while (a != NULL &amp;&amp; b != NULL) {
        if (a-&gt;value &lt;= b-&gt;value) { tail-&gt;next = a; a = a-&gt;next; }
        else                      { tail-&gt;next = b; b = b-&gt;next; }
        tail = tail-&gt;next;
    }
    tail-&gt;next = (a != NULL) ? a : b;  // attach what is left
    return dummy.next;
}</pre>
        <p><b>(a)</b> Works when one or both lists are empty [2]. Loops while both have nodes [1]. Takes the smaller front node [1], links it at the end of the result [1], and moves both that list and the tail forward [1]. Attaches the rest [1]. Returns the real first node, not the dummy [1].</p>
        <p><b>(b)</b> O(n + m), since each step uses up one node [1].</p>
        <p><b>(c)</b> Free only the result. It contains all the nodes from a and b, so freeing those too would be a double free [1].</p>` },
      { x: "f1", n: 5, t: "A queue in an array (10 marks)", b: `
        <p>Make a queue of ints that holds up to 100 items. The array is used <b>in a circle</b>: after the last place comes place 0 again.</p>
        <p><b>(a)</b> Define the struct and write <code>init</code>. [3]<br><b>(b)</b> Write <code>enqueue</code>, which returns 0 if the queue is full. [3]<br><b>(c)</b> Write <code>dequeue</code>, which gives the value back through a pointer and returns 0 if the queue is empty. [3]<br><b>(d)</b> Why not just shift everything one place left on each dequeue? [1]</p>`, a: `
        <pre>#define CAP 100

typedef struct {
    int data[CAP];
    int front;     // index of the oldest item
    int count;     // how many items are stored
} Queue;

void init(Queue *q) { q-&gt;front = 0; q-&gt;count = 0; }

int enqueue(Queue *q, int x) {
    if (q-&gt;count == CAP) return 0;                 // full
    q-&gt;data[(q-&gt;front + q-&gt;count) % CAP] = x;      // next free spot
    q-&gt;count++;
    return 1;
}

int dequeue(Queue *q, int *out) {
    if (q-&gt;count == 0) return 0;                   // empty
    *out = q-&gt;data[q-&gt;front];
    q-&gt;front = (q-&gt;front + 1) % CAP;
    q-&gt;count--;
    return 1;
}</pre>
        <p><b>(a)</b> An array and enough to know where the queue starts and ends [2]. init sets both to 0 [1].</p>
        <p><b>(b)</b> Checks for full [1], writes to the right place with <code>%</code> [1], updates the count [1].</p>
        <p><b>(c)</b> Checks for empty [1], reads the front through <code>*out</code> [1], moves front with <code>%</code> and lowers the count [1].</p>
        <p><b>(d)</b> Shifting makes every dequeue O(n) instead of O(1) [1].</p>` },
      { x: "f1", n: 6, t: "Questions about a tree (10 marks)", b: `
        <p>Use <code>struct tnode { int key; struct tnode *left, *right; };</code> for a binary search tree.</p>
        <p><b>(a)</b> Insert 50, 30, 70, 20, 40, 80 and draw the tree. What does an in-order print show? [2]<br><b>(b)</b> Write <code>min_key</code>, which returns the smallest key. The tree isn't empty. [2]<br><b>(c)</b> Write <code>count_range(t, lo, hi)</code>, which counts the keys from lo to hi, both included. Don't visit parts of the tree that can't have any. [5]<br><b>(d)</b> When does <code>min_key</code> take O(n) time? [1]</p>`, a: `
        <pre>int count_range(const struct tnode *t, int lo, int hi) {
    if (t == NULL) return 0;
    int n = (t-&gt;key &gt;= lo &amp;&amp; t-&gt;key &lt;= hi) ? 1 : 0;
    if (t-&gt;key &gt; lo) n += count_range(t-&gt;left, lo, hi);
    if (t-&gt;key &lt; hi) n += count_range(t-&gt;right, lo, hi);
    return n;
}

int min_key(const struct tnode *t) {   // t is not NULL
    while (t-&gt;left != NULL) t = t-&gt;left;
    return t-&gt;key;
}</pre>
        <p><b>(a)</b> 50 at the top, 30 and 70 below it, 20 and 40 under 30, and 80 to the right of 70 [1]. In-order: 20 30 40 50 70 80 [1].</p>
        <p><b>(b)</b> Goes left until there is no left child [1] and returns that key [1]. No recursion is needed.</p>
        <p><b>(c)</b> NULL gives 0 [1]. Counts this node if it is in the range [1]. Adds up both sides [1]. Skips the left side when the key is already ≤ lo [1] and the right side when it is already ≥ hi [1].</p>
        <p><b>(d)</b> When the keys were inserted from largest to smallest, so every node has only a left child [1].</p>` },
    ],
  },

  // Quizzes: one per crash course part. XQ(topic, question, code, options, index of the right answer, why). Plain text, not HTML.
  exams: [
    { id: "c201-q1", title: "Quiz 1: C basics", sub: "Crash course part 1 · 10 questions", min: 15, qs: [
      XQ("Types and division", "What does this print?", `printf("%d %d\\n", 17 / 5, 17 % 5);`, ["3.4 2", "3 2", "3 4", "4 2"], 1, "Both are ints, so 17 / 5 drops the decimals. The remainder is 17 - 15 = 2."),
      XQ("Types and division", "What does this print?", `int a = 3, b = 4;
double x = a / b + (double) a / b;
printf("%.2f\\n", x);`, ["1.50", "0.00", "1.00", "0.75"], 3, "a / b is int division: 0. The cast makes the second part 0.75."),
      XQ("printf and scanf", "What does this print?", `printf("[%4d][%-4d][%.1f]\\n", 7, 7, 2.25 * 2);`, ["[   7][7   ][4.5]", "[7   ][   7][4.5]", "[0007][7   ][4.5]", "[   7][7   ][4.50]"], 0, "Width 4 aligns right, and the minus sign aligns left. .1 means one decimal."),
      XQ("printf and scanf", "x is a double. Which line reads it correctly?", "", [`scanf("%f", &x);`, `scanf("%lf", x);`, `scanf("%lf", &x);`, `scanf("%d", &x);`], 2, "A double needs %lf in scanf, and scanf needs the address."),
      XQ("Loops and conditions", "What does this print?", `int i, n = 0;
for (i = 10; i > 0; i -= 3) n++;
printf("%d %d\\n", i, n);`, ["1 3", "-2 4", "0 4", "-2 3"], 1, "i goes 10, 7, 4, 1 (four rounds), then -2, and the test fails. i keeps that last value."),
      XQ("Loops and conditions", "What does this print?", `int i = 0;
while (i < 6) {
    i++;
    if (i % 2 == 0) continue;
    if (i == 5) break;
    printf("%d ", i);
}
printf("%d\\n", i);`, ["1 3 5", "1 3 5 6", "1 2 3 4 5", "1 3 6"], 0, "It prints 1 and 3 in the loop. At i = 5 it breaks before printing, and the last printf prints 5."),
      XQ("Loops and conditions", "What does this print?", `int g = 2;
switch (g) {
    case 1: printf("A");
    case 2: printf("B");
    case 3: printf("C"); break;
    default: printf("D");
}
printf("\\n");`, ["B", "BCD", "ABC", "BC"], 3, "It starts at case 2 and falls through into case 3, where the break stops it."),
      XQ("Functions and scope", "What does this print?", `int next(void) { static int n = 1; n *= 2; return n; }
int main(void) {
    next();
    next();
    printf("%d\\n", next());
    return 0;
}`, ["2", "1", "8", "6"], 2, "The static n is set to 1 only once, then doubled on every call: 2, 4, 8."),
      XQ("Functions and scope", "What does this print?", `void f(int x, int a[]) { x = 10; a[1] = 10; }
int main(void) {
    int x = 1, a[2] = {1, 1};
    f(x, a);
    printf("%d %d\\n", x, a[1]);
    return 0;
}`, ["10 10", "1 1", "1 10", "10 1"], 2, "x is copied, so it doesn't change. The array is passed as a pointer, so its contents can."),
      XQ("Arrays", "Which loop visits every element of int a[n] exactly once and stays in bounds?", "", ["for (int i = 1; i <= n; i++)", "for (int i = 0; i <= n; i++)", "for (int i = 0; i < n - 1; i++)", "for (int i = n - 1; i >= 0; i--)"], 3, "Indexes go from 0 to n - 1. Going backwards is fine. The others miss an element or go past the end."),
    ] },
    { id: "c201-q2", title: "Quiz 2: Pointers and strings", sub: "Crash course part 2 · 10 questions", min: 18, qs: [
      XQ("Pointers", "What does this print?", `int a = 5, b = 7;
int *p = &a, *q = &b;
*p = *q + 1;
p = q;
*p = 0;
printf("%d %d\\n", a, b);`, ["0 7", "8 7", "8 0", "5 0"], 2, "a becomes 8. Then p points to b, so *p = 0 changes b."),
      XQ("Pointers", "What does this print?", `void f(int *p) { *p += 2; p = NULL; }
int main(void) {
    int x = 3;
    int *q = &x;
    f(q);
    f(q);
    printf("%d\\n", *q);
    return 0;
}`, ["7", "3", "5", "Nothing, it crashes"], 0, "Setting p to NULL only changes f's copy of the pointer. q still points to x, which goes 3, 5, 7."),
      XQ("Pointers", "What is wrong with this function?", `int *make(void) {
    int x = 42;
    return &x;
}`, ["Nothing, it returns 42", "It returns the address of a variable that no longer exists", "It should return *x", "x must be a pointer"], 1, "x disappears when make returns. Use malloc, or let the caller pass in a pointer."),
      XQ("Pointer arithmetic", "What does this print?", `int a[] = {2, 4, 6, 8, 10};
int *p = a + 1;
printf("%d %d %d\\n", *p, *(p + 2), p[-1]);`, ["2 6 0", "4 6 2", "4 8 4", "4 8 2"], 3, "p points to a[1]. p + 2 is a[3], and p[-1] is a[0]."),
      XQ("Pointer arithmetic", "What does this print?", `int a[] = {1, 5, 9};
int *p = a;
int x = (*p)++;
int y = *++p;
printf("%d %d %d\\n", x, y, a[0]);`, ["1 5 2", "2 5 2", "1 6 1", "1 5 1"], 0, "(*p)++ gives 1 and then makes a[0] 2. *++p moves to a[1] first, so y is 5."),
      XQ("Pointer arithmetic", "a is declared as double a[10]. What is the type of &a[3]?", "", ["double", "int", "double *", "double **"], 2, "a[3] is a double, so its address is a pointer to a double."),
      XQ("Strings", "What does this print?", `char s[20] = "data";
printf("%d %d\\n", (int) strlen(s), (int) sizeof(s));`, ["4 4", "4 20", "5 20", "20 20"], 1, "strlen counts up to the null character. sizeof is the whole array."),
      XQ("Strings", "What does this print?", `char s[] = "computer";
s[4] = '\\0';
printf("%s %c\\n", s, s[5]);`, ["compter t", "comp u", "computer t", "comp t"], 3, "Printing stops at the null in s[4]. The letters after it are still in memory: s[5] is 't'."),
      XQ("Strings", "Which test is true when the strings a and b contain the same text?", "", ["!strcmp(a, b)", "strcmp(a, b)", "a == b", "strlen(a) == strlen(b)"], 0, "strcmp returns 0 for equal strings, and !0 is 1 (true). Equal lengths don't mean equal text."),
      XQ("Strings", "What happens here?", `char dst[5];
strcpy(dst, "hello");`, ["dst holds hello, and all is well", "dst holds hell", "It writes one byte past the end of dst", "strcpy returns NULL"], 2, "hello needs 6 bytes with the null. strcpy never checks the size, so this is undefined behaviour."),
    ] },
    { id: "c201-q3", title: "Quiz 3: Bigger programs", sub: "Crash course part 3 · 10 questions", min: 15, qs: [
      XQ("Headers and make", "Where should the full code of a function used by several .c files go?", "", ["In a header that they all include", "In every .c file", "In one .c file, with a prototype in a header", "In the Makefile"], 2, "One definition, many declarations. Code in a shared header causes \"multiple definition\" errors when linking."),
      XQ("Headers and make", "What are the #ifndef / #define / #endif lines around a header for?", "", ["They make compiling faster", "They stop its contents from being included twice in one file", "They hide the functions from other files", "They are needed for system headers only"], 1, "The second time, the name is already defined, so everything up to #endif is skipped."),
      XQ("Headers and make", "Only util.c was edited since the last build. Which commands does make run?", `app: main.o util.o
	gcc -o app main.o util.o
main.o: main.c util.h
	gcc -c main.c
util.o: util.c util.h
	gcc -c util.c`, ["gcc -c util.c, then the gcc -o app line", "All three", "Only gcc -c util.c", "Only the gcc -o app line"], 0, "util.o is out of date, and then app is older than util.o. main.o doesn't depend on util.c."),
      XQ("Macros", "What does this print?", `#define HALF(x) x / 2
int main(void) {
    printf("%d\\n", HALF(6 + 4));
    return 0;
}`, ["5", "3", "10", "8"], 3, "It becomes 6 + 4 / 2 = 8. Write ((x) / 2)."),
      XQ("Macros", "What does this print?", `#define MAX(a, b) ((a) > (b) ? (a) : (b))
int main(void) {
    int i = 5, j = 3;
    int m = MAX(i++, j);
    printf("%d %d\\n", m, i);
    return 0;
}`, ["5 6", "6 7", "6 6", "5 7"], 1, "i++ is pasted in twice. The test uses 5 and makes i 6. Then the result is 6 and i becomes 7."),
      XQ("Structs", "What does this print?", `typedef struct { int x, y; } Point;
void move(Point p, Point *q) { p.x = 9; q->x = 9; }
int main(void) {
    Point a = {1, 2}, b = {3, 4};
    move(a, &b);
    printf("%d %d\\n", a.x, b.x);
    return 0;
}`, ["9 9", "9 3", "1 9", "1 3"], 2, "a is copied, so it doesn't change. b is changed through its address."),
      XQ("Structs", "p is a pointer to a struct with a member count. Which one adds 1 to that member?", "", ["p->count++;", "p.count++;", "*p.count++;", "&p->count++;"], 0, "The arrow follows the pointer. *p.count would try p.count first, which doesn't compile."),
      XQ("Structs", "What does this print?", `struct box { int id; char tag[8]; };
int main(void) {
    struct box a = {1, "red"};
    struct box b = a;
    b.tag[0] = 'b';
    printf("%s %s\\n", a.tag, b.tag);
    return 0;
}`, ["bed bed", "red red", "bed red", "red bed"], 3, "Assigning a struct copies everything in it, including an array inside it."),
      XQ("Files and arguments", "You run ./stats -v data.txt. What is argc?", "", ["2", "3", "4", "1"], 1, "The program's name counts: ./stats, -v and data.txt."),
      XQ("Files and arguments", "Which loop reads a whole file line by line correctly?", "", ["while (fgets(line, sizeof(line), fp) != NULL)", "while (!feof(fp)) fgets(line, sizeof(line), fp);", "while (fp != NULL) fgets(line, sizeof(line), fp);", "while (fgets(line, sizeof(line), fp) != EOF)"], 0, "fgets returns NULL at the end. feof becomes true only after a read has failed, so the last line is handled twice."),
    ] },
    { id: "c201-q4", title: "Quiz 4: Heap and data structures", sub: "Crash course part 4 · 10 questions", min: 18, qs: [
      XQ("malloc and free", "Which line correctly gets space for n doubles?", "", ["double *a = malloc(n);", "double *a = malloc(sizeof(a) * n);", "double a = malloc(n * sizeof(double));", "double *a = malloc(n * sizeof(*a));"], 3, "*a is a double, so sizeof(*a) is the size of one element. sizeof(a) is the size of a pointer: here also 8, but only by luck."),
      XQ("malloc and free", "How many bytes are leaked (an int is 4 bytes)?", `int *p = malloc(5 * sizeof(int));
int *q = malloc(5 * sizeof(int));
p = q;
free(p);`, ["0", "20", "40", "5"], 1, "p = q loses the only pointer to the first block. The second block is freed through p."),
      XQ("malloc and free", "What is the problem here?", `char *s = malloc(10);
char *t = s;
free(s);
free(t);`, ["A leak", "free(t) needs a cast", "A double free", "Nothing"], 2, "s and t hold the same address, so the same block is freed twice."),
      XQ("Linked lists", "head is the list 1 -> 2 -> 3 -> 4. What does this print?", `struct node *p = head;
while (p->next != NULL) {
    printf("%d ", p->value);
    p = p->next;
}`, ["1 2 3", "1 2 3 4", "2 3 4", "Nothing, it crashes"], 0, "The loop stops at the last node, so 4 isn't printed. Also, it would crash on an empty list."),
      XQ("Linked lists", "p points to a node in the middle of a list. What does this do?", `struct node *t = p->next;
p->next = t->next;
free(t);`, ["Removes p", "Removes every node after p", "Swaps p with the next node", "Removes the node after p"], 3, "p's arrow now skips over t, and then t is freed. It needs a check that p->next isn't NULL."),
      XQ("Linked lists", "How long does it take to reach the last of n nodes, starting from head only?", "", ["The same time whatever n is", "Time that grows with n", "Time that grows with n squared", "It isn't possible"], 1, "You have to follow every arrow, one by one: O(n). A tail pointer makes it instant."),
      XQ("Abstract data types", "Start with an empty stack: push 4, push 5, pop, push 6, push 7, pop. What is on top now?", "", ["4", "7", "6", "5"], 2, "The first pop removes 5 and the second removes 7. That leaves 4 with 6 on top."),
      XQ("Abstract data types", "queue.h contains only: typedef struct queue Queue; plus prototypes. Which line in main.c will NOT compile?", "", ["int n = q->size;", "Queue *q = queue_new();", "enqueue(q, 5);", "queue_free(q);"], 0, "main.c doesn't know what is inside the struct, so it can only pass the pointer around."),
      XQ("Function pointers", "What does this print?", `int add(int a, int b) { return a + b; }
int mul(int a, int b) { return a * b; }
int main(void) {
    int (*ops[2])(int, int) = {add, mul};
    printf("%d\\n", ops[1](3, 4) - ops[0](3, 4));
    return 0;
}`, ["7", "12", "-5", "5"], 3, "ops[1] is mul (12) and ops[0] is add (7). 12 - 7 = 5."),
      XQ("Debugging", "valgrind says: Invalid read of size 4, inside a block that was free'd. What happened?", "", ["A block was never freed", "The program used memory after freeing it", "malloc returned NULL", "A variable was never given a value"], 1, "This is a use after free. valgrind also shows the line where the block was freed."),
    ] },
    { id: "c201-m1a", title: "Practice midterm, Part A", sub: "Crash course parts 1 and 2 · 15 questions · then do Midterm Part B in the Practice tab", min: 25, qs: [
      XQ("Linux and git", "You ran git add and git commit before the deadline, but not git push. What can the TA see?", "", ["Your newest version", "Only the version from your last push", "Both versions", "An empty repo in every case"], 1, "A commit stays on your machine until you push it."),
      XQ("Linux and git", "What does ./prog < in.txt > out.txt do?", "", ["Compares in.txt with out.txt", "Copies in.txt to out.txt", "Reads the program from in.txt", "Runs prog with input from in.txt and saves its output in out.txt"], 3, "< sets where the input comes from and > sets where the output goes. The C code doesn't change."),
      XQ("Types and division", "What does this print?", `int a = 7;
double b = a / 2;
printf("%.1f %.1f\\n", b, a / 2.0);`, ["3.0 3.5", "3.5 3.5", "3.0 3.0", "3.5 3.0"], 0, "7 / 2 is done with ints and gives 3, and only then becomes 3.0. In a / 2.0 one side is a double."),
      XQ("Types and division", "What does this print?", `printf("%c %d\\n", 'A' + 2, 'D' - 'A');`, ["67 3", "C 68", "C 3", "A2 3"], 2, "Characters are small numbers. 'A' + 2 is the code of 'C', and 'D' is 3 after 'A'."),
      XQ("printf and scanf", "The user types: 5 x. What does this scanf return?", `int a, b;
int n = scanf("%d %d", &a, &b);`, ["0", "1", "2", "EOF"], 1, "It fills a, then stops at the x. The return value counts the items filled."),
      XQ("Loops and conditions", "What does this print?", `int c = 0;
for (int i = 0; i < 4; i++)
    for (int j = i; j < 4; j++) c++;
printf("%d\\n", c);`, ["16", "6", "12", "10"], 3, "The inner loop runs 4, 3, 2 and 1 times."),
      XQ("Loops and conditions", "What does this print?", `int n = 100, c = 0;
while (n > 1) {
    n /= 3;
    c++;
}
printf("%d %d\\n", n, c);`, ["0 5", "1 3", "1 4", "3 3"], 2, "100, 33, 11, 3, 1: four divisions, and then the test fails."),
      XQ("Functions and scope", "What does this print?", `void swap(int a, int b) { int t = a; a = b; b = t; }
int main(void) {
    int x = 1, y = 2;
    swap(x, y);
    printf("%d %d\\n", x, y);
    return 0;
}`, ["1 2", "2 1", "2 2", "1 1"], 0, "swap gets copies. To change x and y it needs pointers."),
      XQ("Arrays", "What does this print?", `int a[5] = {1, 2, 3, 4, 5};
for (int i = 0; i < 4; i++) a[i + 1] = a[i];
printf("%d %d %d\\n", a[0], a[2], a[4]);`, ["1 2 4", "1 3 5", "1 1 1", "2 4 5"], 2, "Each step copies the value that was just written, so the 1 spreads to the end. To shift right, start from the end."),
      XQ("Recursion", "What does this print?", `void f(int n) {
    if (n <= 0) return;
    f(n - 2);
    printf("%d ", n);
}
int main(void) {
    f(5);
    printf("\\n");
    return 0;
}`, ["5 3 1", "1 3 5", "5 3 1 -1", "1 2 3 4 5"], 1, "The print comes after the call, so the deepest call prints first."),
      XQ("Recursion", "What happens when f(3) is called?", `int f(int n) { return n * f(n - 1); }`, ["It returns 6", "It returns 0", "The compiler stops with an error", "It never stops calling itself and crashes"], 3, "There is no base case, so the stack fills up."),
      XQ("Pointers", "What does this print?", `int a = 3, *p = &a, **q = &p;
**q = 8;
printf("%d %d\\n", a, *p);`, ["8 8", "3 8", "3 3", "8 3"], 0, "*q is p, and **q is what p points to: a."),
      XQ("Pointer arithmetic", "What does this print?", `int a[] = {10, 20, 30, 40};
int *p = a + 1;
printf("%d %d\\n", *(p + 2), p[-1]);`, ["30 10", "40 20", "40 10", "30 20"], 2, "p points to 20. Two further is 40, and one back is 10."),
      XQ("Strings", "What does this print?", `char s[] = "winter";
s[3] = '\\0';
printf("%s %d %d\\n", s, (int) strlen(s), (int) sizeof(s));`, ["win 3 3", "win 3 7", "winter 6 7", "win 4 7"], 1, "The string now ends after 3 letters, but the array still has room for 6 letters and a null."),
      XQ("Strings", "s is a char array. Why is if (s == \"yes\") wrong?", "", ["It needs single quotes", "It should be s = \"yes\"", "== only works on numbers under 256", "It compares two addresses, not the letters"], 3, "Use strcmp(s, \"yes\") == 0."),
    ] },
    { id: "c201-fa", title: "Practice final, Part A", sub: "Whole course · 25 questions · then do Final Part B in the Practice tab", min: 45, qs: [
      XQ("Linux and git", "What does this print?  ls *.c | wc -l", "", ["The names of the .c files", "The number of lines in every .c file", "The number of .c files in this folder", "The longest .c file"], 2, "ls prints one name per line into the pipe, and wc -l counts the lines."),
      XQ("Linux and git", "git push says: rejected (fetch first). What should you do?", "", ["git pull, then git push", "Delete the repo and start again", "git commit again", "Wait and try later"], 0, "GitHub has a commit you don't have. Get it first, then push."),
      XQ("Types and division", "What does this print?", `unsigned int u = 0;
u--;
printf("%d\\n", u > 100);`, ["0", "-1", "It doesn't compile", "1"], 3, "An unsigned int can't be negative. It wraps around to its largest value."),
      XQ("printf and scanf", "What does this print?", `printf("%05.1f|%x\\n", 3.14159, 255);`, ["3.1|255", "003.1|ff", "00003.1|ff", "003.14|ff"], 1, "Width 5 in total, filled with zeros, with 1 decimal. %x prints hex."),
      XQ("Loops and conditions", "What does this print?", `int i = 10;
do {
    printf("%d ", i);
    i += 5;
} while (i < 10);
printf("%d\\n", i);`, ["10 15", "10", "15", "10 10"], 0, "A do-while always runs once, because the test is at the bottom."),
      XQ("Functions and scope", "What does this print?", `int x = 1;
if (x > 0) {
    int x = 5;
    x++;
}
printf("%d\\n", x);`, ["6", "5", "1", "2"], 2, "The x inside the braces is a different variable, and it is gone after the }."),
      XQ("Recursion", "What does this print?", `int f(int a, int b) { return b == 0 ? a : f(b, a % b); }
int main(void) {
    printf("%d\\n", f(48, 18));
    return 0;
}`, ["18", "12", "0", "6"], 3, "f(48, 18), f(18, 12), f(12, 6), f(6, 0). It finds the greatest common divisor."),
      XQ("Arrays", "What does this print?", `int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
printf("%d\\n", m[1][0] + m[0][2]);`, ["8", "7", "5", "9"], 1, "Row 1, column 0 is 4. Row 0, column 2 is 3."),
      XQ("Pointers", "What is wrong here?", `int *make(void) {
    int n = 5;
    return &n;
}`, ["Nothing", "n should be a double", "n is gone when the function returns", "It leaks memory"], 2, "The pointer leads to a dead local variable. Use malloc, or let the caller pass in a place to write."),
      XQ("Pointer arithmetic", "What does this print?", `int a[10];
int *p = &a[2], *q = &a[7];
printf("%d\\n", (int) (q - p));`, ["5", "20", "4", "6"], 0, "Subtracting pointers counts elements, not bytes."),
      XQ("Strings", "What is the smallest n that makes this safe?", `char d[n];
strcpy(d, "hello");`, ["5", "4", "7", "6"], 3, "5 letters and the null character."),
      XQ("Headers and make", "You change only stats.h, then type make. What gets rebuilt?", `prog: main.o stats.o
	gcc -o prog main.o stats.o
main.o: main.c stats.h
	gcc -c main.c
stats.o: stats.c stats.h
	gcc -c stats.c`, ["Only prog", "main.o, stats.o and prog", "Only stats.o and prog", "Nothing, since headers aren't compiled"], 1, "Both .o files list stats.h, so both are out of date. prog depends on them."),
      XQ("Macros", "What does this print?", `#define MAX(a, b) ((a) > (b) ? (a) : (b))
int calls = 0;
int f(void) { calls++; return 5; }
int main(void) {
    int m = MAX(f(), 1);
    printf("%d %d\\n", m, calls);
    return 0;
}`, ["5 1", "1 1", "5 2", "1 2"], 2, "f() is pasted in twice: once in the test and once in the result."),
      XQ("Structs", "What does this print?", `struct s { int a[2]; };
void f(struct s x) { x.a[0] = 9; }
int main(void) {
    struct s v = {{1, 2}};
    f(v);
    printf("%d\\n", v.a[0]);
    return 0;
}`, ["1", "9", "2", "0"], 0, "The whole struct is copied, including the array inside it."),
      XQ("Files and arguments", "You type: ./p \"a b\" c. What is argc?", "", ["2", "4", "5", "3"], 3, "The program's name, then a b as one word because of the quotes, then c."),
      XQ("Binary files", "The file holds 24 bytes and an int is 4 bytes. What does this return?", `int a[10];
size_t n = fread(a, sizeof(int), 10, fp);`, ["24", "6", "10", "0"], 1, "fread returns the number of whole items it read: 24 / 4."),
      XQ("Bitwise operators", "What does this print?", `unsigned int x = 12;
printf("%u %u %u\\n", x >> 2, x << 1, x & 10);`, ["3 24 8", "6 24 10", "3 13 8", "3 24 14"], 0, "12 is 1100. Shift right by 2: 11 = 3. Shift left by 1: 24. 1100 & 1010 = 1000 = 8."),
      XQ("Bitwise operators", "Which line turns bit 3 of x off?", "", ["x &= 1u << 3;", "x ^= ~(1u << 3);", "x &= ~(1u << 3);", "x |= ~(1u << 3);"], 2, "The mask has a 0 only at bit 3. and-ing with it clears that bit and keeps the rest."),
      XQ("malloc and free", "Which is true after this runs?", `int *a = malloc(10 * sizeof(int));
int *b = a;
free(a);`, ["b is NULL", "b still holds a good copy of the data", "You must also free(b)", "b points to freed memory"], 3, "There was only one block, and it is gone. Freeing b would be a double free."),
      XQ("Linked lists", "What does this print?", `struct node { int v; struct node *next; };
int main(void) {
    struct node c = {3, NULL}, b = {2, &c}, a = {1, &b};
    a.next = b.next;
    for (struct node *p = &a; p != NULL; p = p->next) printf("%d ", p->v);
    printf("\\n");
    return 0;
}`, ["1 2 3", "1 3", "1 2", "2 3"], 1, "a now skips over b. That is how you remove a node."),
      XQ("Abstract data types", "A stack gets: push 1, push 2, push 3, pop, pop, push 4, pop, pop. In what order do the values come out?", "", ["3 2 4 1", "1 2 3 4", "4 3 2 1", "3 2 1 4"], 0, "3 and 2 leave first. Then 4 goes on top of 1."),
      XQ("Function pointers", "What does this print?", `int sq(int x) { return x * x; }
int twice(int (*f)(int), int x) { return f(f(x)); }
int main(void) {
    printf("%d\\n", twice(sq, 3));
    return 0;
}`, ["9", "18", "27", "81"], 3, "sq(3) = 9, then sq(9) = 81."),
      XQ("Searching and Big-O", "A sorted array has 1000 items. At most how many items does binary search look at?", "", ["500", "1000", "10", "32"], 2, "Each look halves what is left, and 2 to the power 10 is 1024."),
      XQ("Binary search trees", "You insert 1, 2, 3, ..., n in order into an empty binary search tree. How long does one search take in the worst case?", "", ["O(1)", "O(n)", "O(log n)", "O(n log n)"], 1, "Every key goes to the right, so the tree is really a linked list."),
      XQ("Debugging", "AddressSanitizer reports: heap-buffer-overflow, WRITE of size 4, 0 bytes after a 40-byte region. The block is an array of ints called a. What is the likely bug?", "", ["Writing to a[10]", "Writing to a[9]", "a was never freed", "a is NULL"], 0, "40 bytes hold 10 ints, a[0] to a[9]. The write starts right after the last one."),
    ] },
  ],

  // Exam review tab: notes and one new question for each topic you miss.
  review: {
    topics: {
      "Linux and git": { html: "<p><code>&lt;</code> is input, <code>&gt;</code> is output (it erases first), <code>|</code> connects two programs. For git: add, commit, <b>push</b>. Only pushed work is handed in.</p><p>See <b>Linux commands you need</b> and <b>Git: saving and handing in work</b>.</p>",
        drill: [{ q: "You want to add the output of ./prog to the end of log.txt. Which command?", c: "", o: ["./prog > log.txt", "./prog >> log.txt", "./prog < log.txt", "./prog | log.txt"], a: 1, w: ">> adds to the end. A single > would erase the file first." }] },
      "Recursion": { html: "<p>Find the base case, then write a small table of calls. Code before the call runs going down, and code after it runs coming back.</p><p>See <b>Recursion</b>.</p>",
        drill: [{ q: "What does this print?", c: `int f(int n) {
    if (n <= 1) return n;
    return f(n - 1) + f(n - 2);
}
int main(void) {
    printf("%d\\n", f(6));
    return 0;
}`, o: ["5", "13", "8", "21"], a: 2, w: "f(0) to f(6) is 0, 1, 1, 2, 3, 5, 8." }] },
      "Binary files": { html: "<p><code>fread</code> and <code>fwrite</code> return the number of whole <b>items</b>. Record i starts at byte i × sizeof(record).</p><p>See <b>Binary files</b>.</p>",
        drill: [{ q: "Each record is 16 bytes. Which call moves to record 5 (counting from 0)?", c: "", o: ["fseek(fp, 5, SEEK_SET);", "fseek(fp, 80, SEEK_END);", "fseek(fp, 64, SEEK_SET);", "fseek(fp, 80, SEEK_SET);"], a: 3, w: "5 × 16 = 80 bytes from the start." }] },
      "Bitwise operators": { html: "<p>Write the numbers in binary, one under the other. Build a mask with <code>1u &lt;&lt; i</code>: or sets, and with ~ clears, xor flips.</p><p>See <b>Bitwise operators</b>.</p>",
        drill: [{ q: "What does this print?", c: `unsigned int x = 5;
x |= 1u << 1;
x &= ~1u;
printf("%u\\n", x);`, o: ["6", "7", "4", "5"], a: 0, w: "101, then bit 1 on: 111, then bit 0 off: 110 = 6." }] },
      "Searching and Big-O": { html: "<p>Count how often each loop runs. Nested loops multiply, separate ones add, and halving gives log n. Binary search needs a <b>sorted array</b>.</p><p>See <b>Searching, sorting and Big-O</b>.</p>",
        drill: [{ q: "What is the running time?", c: `for (int i = 0; i < n; i++) total += a[i];
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) total += a[i] * a[j];`, o: ["O(n)", "O(2n)", "O(n^2)", "O(n^3)"], a: 2, w: "n + n^2 steps. Keep only the part that grows fastest." }] },
      "Binary search trees": { html: "<p>Smaller left, larger right, at <b>every</b> node. In-order gives sorted order, and the cost is the height: log n when bushy, n when it is a chain.</p><p>See <b>Binary search trees</b>.</p>",
        drill: [{ q: "You insert 40, 20, 60, 30 into an empty tree. Where does 30 go?", c: "", o: ["Left of 20", "Right of 20", "Left of 60", "Right of 60"], a: 1, w: "30 < 40, so go left to 20. 30 > 20, so it goes on its right." }] },
      "Types and division": { html: "<p>int / int drops the decimals. Cast one side <b>before</b> dividing: <code>(double) a / b</code>. <code>%</code> gives the remainder.</p><p>See the lesson <b>Types, division and casts</b>.</p>",
        drill: [{ q: "What does this print?", c: `printf("%.1f\\n", 7 / 2 * 1.0);`, o: ["3.5", "3.0", "4.0", "3"], a: 1, w: "7 / 2 comes first and is already 3." }] },
      "printf and scanf": { html: "<p><code>%8.2f</code> means at least 8 wide with 2 decimals. A minus sign aligns left. For a double: <code>%f</code> to print, <code>%lf</code> to scan. scanf needs <code>&amp;</code> and returns how many values it read.</p><p>See <b>printf and scanf</b>.</p>",
        drill: [{ q: "The input is: 5 6 x. What does scanf(\"%d %d %d\", &a, &b, &c) return?", c: "", o: ["3", "0", "2", "EOF"], a: 2, w: "Two numbers matched before the x stopped it." }] },
      "Loops and conditions": { html: "<p>Make a table with one row per round and write down every variable. Check what the variable is <b>after</b> the loop. In a switch, keep going until you hit a <code>break</code>.</p><p>See <b>Conditions and loops</b>.</p>",
        drill: [{ q: "What does this print?", c: `int n = 0;
for (int i = 0; i < 3; i++)
    for (int j = i; j < 3; j++)
        n++;
printf("%d\\n", n);`, o: ["9", "3", "5", "6"], a: 3, w: "The inner loop runs 3, then 2, then 1 times." }] },
      "Functions and scope": { html: "<p>Arguments are copies, so plain variables don't change outside. Arrays arrive as pointers, so their contents can. A <code>static</code> local is set once and keeps its value.</p><p>See <b>Functions and scope</b>.</p>",
        drill: [{ q: "What does this print?", c: `int x = 5;
void f(void) { x++; }
int main(void) {
    int x = 1;
    f();
    printf("%d\\n", x);
    return 0;
}`, o: ["1", "2", "6", "5"], a: 0, w: "f changes the global x. main prints its own local x." }] },
      "Arrays": { html: "<p>Indexes run from 0 to n − 1, and nothing stops you from going outside. Inside a function, <code>sizeof</code> an array parameter is only the size of a pointer.</p><p>See <b>Arrays</b>.</p>",
        drill: [{ q: "What does this print?", c: `int a[5] = {3, 1};
printf("%d\\n", a[0] + a[1] + a[4]);`, o: ["Garbage", "4", "5", "3"], a: 1, w: "The elements you don't list are set to 0." }] },
      "Pointers": { html: "<p>Draw boxes and arrows. <code>p = …</code> moves the arrow. <code>*p = …</code> changes the box at the end of it. A pointer passed to a function is also a copy.</p><p>See <b>Pointers</b>.</p>",
        drill: [{ q: "What does this print?", c: `int x = 1, y = 2;
int *p = &x;
int **pp = &p;
*pp = &y;
*p = 9;
printf("%d %d\\n", x, y);`, o: ["9 2", "9 9", "1 9", "1 2"], a: 2, w: "*pp is p itself, so p now points to y." }] },
      "Pointer arithmetic": { html: "<p><code>a[i]</code> is <code>*(a + i)</code>, and adding 1 moves one element. <code>*p++</code> uses the value and moves the pointer. <code>(*p)++</code> changes the value.</p><p>See <b>Pointers and arrays</b>.</p>",
        drill: [{ q: "What does this print?", c: `int a[] = {3, 6, 9, 12};
int *p = &a[3];
printf("%d %d\\n", (int) (p - a), *(p - 2));`, o: ["3 6", "12 6", "3 9", "12 9"], a: 0, w: "They are 3 elements apart, and p - 2 is a[1]." }] },
      "Strings": { html: "<p>A string ends at its first null character. It needs <code>strlen + 1</code> bytes. Compare with <code>strcmp(a, b) == 0</code>, never with <code>==</code>.</p><p>See <b>Strings</b>.</p>",
        drill: [{ q: "What does this print?", c: `const char *s = "abcdef";
printf("%s %d\\n", s + 2, (int) strlen(s + 2));`, o: ["abcdef 6", "cdef 6", "c 4", "cdef 4"], a: 3, w: "s + 2 is the string that starts at the third letter." }] },
      "Headers and make": { html: "<p>Declarations go in the <code>.h</code>, code goes in one <code>.c</code>. make rebuilds a target when something it depends on is newer.</p><p>See <b>Several files, headers and make</b>.</p>",
        drill: [{ q: "util.h is listed as a dependency of main.o and util.o. You edit util.h. How many .c files does make compile again?", c: "", o: ["0", "2", "1", "It depends on gcc"], a: 1, w: "Both object files depend on it, so both are rebuilt." }] },
      "Macros": { html: "<p>A macro only replaces text. Write out what it becomes, <b>then</b> apply the normal order of operations. An argument used twice is also evaluated twice.</p><p>See <b>Several files, headers and make</b>.</p>",
        drill: [{ q: "What does this print?", c: `#define SUM(a, b) a + b
int main(void) {
    printf("%d\\n", 2 * SUM(3, 4));
    return 0;
}`, o: ["14", "11", "10", "24"], a: 2, w: "2 * 3 + 4 = 10. Brackets around the whole macro would give 14." }] },
      "Structs": { html: "<p>Dot for a struct, arrow for a pointer to one. <code>=</code> copies the whole struct, including arrays inside it. Pointers inside it are copied too, but they then share the same data.</p><p>See <b>Structs</b>.</p>",
        drill: [{ q: "What does this print?", c: `struct s { int *p; };
int main(void) {
    int n = 1;
    struct s a = {&n}, b = a;
    *b.p = 7;
    printf("%d\\n", *a.p);
    return 0;
}`, o: ["7", "1", "0", "Garbage"], a: 0, w: "The pointer was copied, so both structs point to the same n." }] },
      "Files and arguments": { html: "<p>argc counts the program's name, and every argv entry is a string. Check <code>fopen</code> for NULL, and loop on the result of the read, not on <code>feof</code>.</p><p>See <b>Files and command-line arguments</b>.</p>",
        drill: [{ q: "You run ./add 3 4. What does argv[1] + 1 mean?", c: "", o: ["4", "31", "A compiler error", "The address of the second character of \"3\""], a: 3, w: "argv[1] is a string (a char *), so + 1 moves the pointer. Convert it with atoi or strtol first." }] },
      "malloc and free": { html: "<p>One free for each successful malloc. Follow each block: does something always point to it, is it freed once, and is it unused afterwards?</p><p>See <b>malloc and free</b>.</p>",
        drill: [{ q: "Why is a = realloc(a, size) risky?", c: "", o: ["realloc can't make a block bigger", "If it fails, a becomes NULL and the old block leaks", "realloc always moves the block", "It frees the block twice"], a: 1, w: "On failure realloc returns NULL but keeps the old block. Store the result in a temporary pointer first." }] },
      "Linked lists": { html: "<p>Draw three nodes and move the arrows. Save <code>next</code> before a free or before changing it. Always test the empty list, the first node and the last node.</p><p>See <b>Linked lists</b>.</p>",
        drill: [{ q: "Which line adds node n to the front of a list?", c: "", o: ["head = n; n->next = head;", "head->next = n;", "n->next = head; head = n;", "n = head; head->next = n;"], a: 2, w: "Connect the new node to the old list first, then move head. The first option makes n point to itself." }] },
      "Abstract data types": { html: "<p>Stack: last in, first out. Queue: first in, first out. The header shows the operations, and the struct's contents stay in the <code>.c</code> file.</p><p>See <b>Abstract data types</b>.</p>",
        drill: [{ q: "A queue gets: enqueue 1, enqueue 2, dequeue, enqueue 3, dequeue. What is at the front?", c: "", o: ["1", "2", "It is empty", "3"], a: 3, w: "1 leaves first, then 2. Only 3 is left." }] },
      "Function pointers": { html: "<p><code>int (*f)(int, int)</code> is a pointer to a function. Use the name without brackets to pass it, and <code>f(3, 4)</code> to call it.</p><p>See <b>Function pointers and qsort</b>.</p>",
        drill: [{ q: "A qsort compare function gets a and b. To sort ints from smallest to largest, what should it return when a's value is the smaller one?", c: "", o: ["A negative number", "0", "A positive number", "a"], a: 0, w: "Negative means a comes before b." }] },
      "Debugging": { html: "<p>Compile with <code>-g</code>, run valgrind and fix the first error first. In gdb, type <code>backtrace</code> after a crash.</p><p>See <b>Finding bugs: gdb and valgrind</b>.</p>",
        drill: [{ q: "valgrind says: definitely lost: 40 bytes in 1 blocks. What is this?", c: "", o: ["A write past the end", "A double free", "A memory leak", "An uninitialized variable"], a: 2, w: "One block of 40 bytes was never freed, and nothing points to it any more." }] },
    },
    miss: {},
  },

  // Grade tab. Weights exactly as printed in the Fall 2026 syllabus, which add up to 104, not 100.
  grade: {
    note: "The Fall 2026 syllabus weights add up to 104%, not 100% (18 + 18 + 18 + 20 + 30). Marks here are scaled to 100. Fix the weights when the Winter syllabus is out. It gives no letter cut-offs.",
    parts: [
      { name: "Quizzes", weight: 18, note: "9 × 2%, enter your average" },
      { name: "Lab exercises", weight: 18, note: "9 × 2%, enter your average" },
      { name: "Assignment 1", weight: 9 },
      { name: "Assignment 2", weight: 9 },
      { name: "Midterm 1", weight: 10 },
      { name: "Midterm 2", weight: 10 },
      { name: "Final", weight: 30 },
    ],
  },
});
