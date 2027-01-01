/* STAT 252: Introduction to Applied Statistics II.
   Based on the FALL 2026 common syllabus. Winter's can differ: re-check weights, dates and topics
   when it is posted. Fall's due dates are NOT entered as deadlines, only as a rough guide in the plan.
   Times are 24-hour "HH:MM", dates "YYYY-MM-DD". Days: 0 = Sun, 1 = Mon … 6 = Sat. */
addCourse({
  key: "stat252",                 // used in ids and file names: never change it once you have ticks
  plan: {
    cards: [
      { title: "Class info", sub: "Winter 2027 timetable", html: `
        <ul class="cc-ul">
          <li><b>Lecture</b> LEC R1 (77529): Mon, Wed, Fri 12:00–12:50 p.m., CCIS E1-60</li>
          <li><b>Instructor:</b> Michael Kowalski</li>
          <li><b>Runs:</b> Jan 4 to Apr 9, 2027</li>
        </ul>` },
      { title: "STAT 151 catch-up", sub: "9 days, about an hour a day", html: `
        <p>STAT 252 builds on STAT 151 from the first class. This gets you ready before it starts. The lessons are at the top of the <b>Crash course</b> tab.</p>
        <table class="pq-tbl"><thead><tr><th>Day</th><th>Do this</th></tr></thead><tbody>
          <tr><td>1</td><td><b>STAT 151 check-up</b> (Practice exams tab), then read your exam review. Then Describing data</td></tr>
          <tr><td>2</td><td>Probability basics, Random variables</td></tr>
          <tr><td>3</td><td>The normal curve and z-scores</td></tr>
          <tr><td>4</td><td><b>Sampling distributions.</b> Take your time, everything after this uses it</td></tr>
          <tr><td>5</td><td>Confidence intervals</td></tr>
          <tr><td>6</td><td><b>Hypothesis tests.</b> Do the coffee example again on paper without looking</td></tr>
          <tr><td>7</td><td>What a p-value really says, Which method</td></tr>
          <tr><td>8</td><td>Proportions, Chi-square</td></tr>
          <tr><td>9</td><td>The 5 STAT 151 problems in the Practice tab, then the check-up again</td></tr>
        </tbody></table>
        <p><b>Short on time?</b> Do days 4 to 7. Sampling distributions, intervals, tests and p-values are what STAT 252 uses most.</p>` },
      { title: "How the course works", sub: "Fall 2026 syllabus", html: `
        <ul class="cc-ul">
          <li><b>Your final mark is the better of two schemes:</b> midterm 30% + final 50%, or midterm 15% + final 65%. A weak midterm can be rescued by the final.</li>
          <li><b>5 homework assignments (10%)</b> and <b>4 SPSS lab assignments (10%)</b>, submitted on Assign2 by 9:59 p.m. Late work is not accepted.</li>
          <li>Homework needs full working: a number on its own gets no marks.</li>
          <li><b>Exams are closed book</b>, short and long answer. Formula sheet, tables and SPSS output are provided. Midterm: 90 minutes, Topics 1–3. Final: 180 minutes, everything.</li>
          <li>Bring your own <b>non-programmable</b> calculator and your student photo ID.</li>
          <li>No textbook. Print or download the Canvas notes, because the examples are worked through in class.</li>
          <li>AI is allowed for your own studying, but not for anything you hand in.</li>
        </ul>` },
      { title: "Topics", sub: "Fall 2026, number of MWF classes", html: `
        <table class="pq-tbl"><thead><tr><th>Topic</th><th>Classes</th><th>Tested on</th></tr></thead><tbody>
          <tr><td>1. Intro + design concepts</td><td>2</td><td>Midterm, final</td></tr>
          <tr><td>2. Inferences for one or two populations</td><td>5</td><td>Midterm, final</td></tr>
          <tr><td>3. Inferences for several populations</td><td>7</td><td>Midterm, final</td></tr>
          <tr><td>4. Simple linear regression</td><td>6</td><td>Final</td></tr>
          <tr><td>5. Multiple linear regression</td><td>7</td><td>Final</td></tr>
          <tr><td>6. Two-factor ANOVA</td><td>6</td><td>Final</td></tr>
        </tbody></table>` },
      { title: "Rough timeline", sub: "estimate, not real due dates", html: `
        <p>Fall's due dates moved to the same teaching week of Winter. Use it to see the busy stretches only.</p>
        <table class="pq-tbl"><thead><tr><th>Week of</th><th>Expect about then</th></tr></thead><tbody>
          <tr><td>Jan 25</td><td>Homework 1</td></tr>
          <tr><td>Feb 1</td><td>Lab 1</td></tr>
          <tr><td>Feb 22</td><td>Homework 2</td></tr>
          <tr><td>Mar 1</td><td>Lab 2</td></tr>
          <tr><td>Mar 8</td><td>Homework 3, then the midterm (Fall's was on a Saturday)</td></tr>
          <tr><td>Mar 15</td><td>Lab 3</td></tr>
          <tr><td>Mar 22</td><td>Homework 4</td></tr>
          <tr><td>Mar 29</td><td>Lab 4</td></tr>
          <tr><td>Apr 5</td><td>Homework 5</td></tr>
        </tbody></table>
        <p><b>Ramadan is expected around Feb 8 to Mar 9</b> (moon sighting decides), so homework 2 and 3 and lab 2 would land in it, and the midterm would come right around Eid.</p>` },
    ],
    must: [
      ["Compare the Winter syllabus with this page", "First week: weights, topics, midterm date"],
      ["Add the real due dates to the planner", "Homework, labs and the midterm, from Canvas"],
      ["Check exam dates against Ramadan and Eid", "Apply for a religious accommodation right away if one clashes"],
      ["Get a non-programmable calculator", "Programmable ones are banned even with the memory cleared"],
      ["Do the Introductory SPSS lab", "Self-study, nothing to submit, but every lab assumes it"],
      ["Find a campus computer lab with SPSS", "The booked times for STAT 252 are posted on Canvas"],
      ["Refresh STAT 151 inference", "11 review lessons, a check-up quiz and 5 problems are in this planner. See the catch-up card"],
      ["Print the formula sheet and tables from Canvas", "Practise with the same sheet you get in the exam"],
    ],
    // Topic names are from the syllabus. The skills are the usual ones for each topic: adjust to the Winter notes.
    check: [
      ["Before week 1 (STAT 151)", [
        ["Basics", "Find a mean, median and SD by hand", "Read a probability from a two-way table", "Turn a value into a z-score and find the area"],
        ["Inference", "Explain SD and SE in my own words", "Build a 95% confidence interval and say what it means", "Do all five steps of a t test without notes", "Explain a p-value without saying \"the chance H₀ is true\"", "Pick the right method from a short description"],
      ]],
      ["Midterm (Topics 1–3)", [
        ["1. Design concepts", "Tell an observational study from an experiment", "Explain when you can claim cause and effect", "Explain what random sampling and random assignment each let you conclude"],
        ["2. One or two populations", "Choose between one-sample, paired and two-sample t procedures", "Run a t test from hypotheses to a conclusion in context", "Build a confidence interval and interpret it", "Decide between pooled and unpooled (Welch) from the data", "Check the assumptions behind a t procedure", "Read a t test from SPSS output"],
        ["3. Several populations", "State the one-way ANOVA hypotheses in context", "Fill in a missing ANOVA table (SS, df, MS, F)", "Check equal variance, normality and independence", "Explain why many t tests raise the error rate", "Do a multiple comparison and say which groups differ", "Test a contrast between group means"],
      ]],
      ["Final (adds Topics 4–6)", [
        ["4. Simple linear regression", "Interpret the slope and intercept in context", "Test the slope and build its confidence interval", "Tell a confidence interval for the mean from a prediction interval", "Interpret R squared", "Use residual plots to check the assumptions"],
        ["5. Multiple linear regression", "Interpret a coefficient holding the others fixed", "Tell the overall F test from the individual t tests", "Compare a full and a reduced model with an F test", "Use and interpret indicator (dummy) variables", "Interpret an interaction term", "Spot multicollinearity and say why it matters", "Choose between models with adjusted R² or backward elimination"],
        ["6. Two-factor ANOVA", "Fill in a two-factor ANOVA table", "Read an interaction plot", "Test the interaction before the main effects and say why", "Follow up a significant interaction correctly", "Analyze a randomized block design"],
      ]],
    ],
  },

  recapTitle: "Quick recap (closed-book exam: know this)",   // default is "Copy onto your cheat sheet"

  // Crash course. Topic names are from the Fall 2026 syllabus; the teaching is the standard material for
  // those topics, NOT copied from the course notes. Adjust wording and rules to the Winter notes.
  lessonGroups: [["r0", "STAT 151 review (start here)"],
    ["t1", "Topic 1: Design"], ["t2", "Topic 2: One or two populations"], ["t3", "Topic 3: Several populations"],
    ["t4", "Topic 4: Simple regression"], ["t5", "Topic 5: Multiple regression"], ["t6", "Topic 6: Two-factor ANOVA"],
    ["lab", "Labs: SPSS"]],
  lessons: [
    /* ---------- STAT 151 review: STAT 252 assumes all of this ---------- */
    {
      id: "r-data", ex: "r0", t: "Describing data: centre and spread",
      vids: [
        ["Simple Learning Pro: Mode, Median, Mean, Range, and Standard Deviation", "https://www.youtube.com/watch?v=mk8tOD0t8M0", "7 min"],
        ["StatQuest: Calculating the Mean, Variance and Standard Deviation", "https://www.youtube.com/watch?v=SzZ6GpcfoQY", "14 min"],
        ["jbstatistics: Measures of Variability (Variance, Standard Deviation, Range, Mean Absolute Deviation)", "https://www.youtube.com/watch?v=Cx2tGUze60s", "12 min"],
      ],
      plain: "Before any formula, two questions: <b>where is the middle</b>, and <b>how spread out are the values?</b> Two classes can both average 70, but in one everybody got 68 to 72 and in the other people got 40 to 100. The average alone hides that.",
      sym: [
        ["x̄ (x-bar)", "Sample mean: add them up, divide by how many", "Pulled by extreme values"],
        ["Median", "The middle value once they are in order", "Hardly moves"],
        ["s", "Standard deviation: a <b>typical distance from the mean</b>", "Pulled by extreme values"],
        ["s²", "Variance: s before the square root", "In squared units"],
        ["IQR", "Q3 − Q1: the width of the middle half", "Hardly moves"],
        ["n", "How many values you have", ""],
      ], symHead: ["Symbol", "What it means", "An outlier …"],
      formulas: [
        { f: "x̄ = Σx / n", say: "add them all, divide by n", name: "Mean", letters: "Σ means \"add up\"" },
        { f: "s = √( Σ(x − x̄)² / (n − 1) )", say: "average the squared distances, then square root", name: "Standard deviation", letters: "Divide by n − 1, not n" },
        { f: "below Q1 − 1.5·IQR or above Q3 + 1.5·IQR", name: "Outlier rule", use: "Finding possible outliers for a boxplot" },
      ],
      learn: ["<b>Symmetric data:</b> use the mean and s. <b>Skewed data or outliers:</b> use the median and IQR.", "The skew is on the side of the <b>long tail</b>. House prices have a long tail to the right, so they are right-skewed and mean &gt; median.", "s is never negative. s = 0 only when all the values are the same.", "Adding 5 to every value moves the mean by 5 and leaves s alone. Doubling every value doubles both."],
      shown: { title: "mean and SD by hand", body: `
        <p>Hours of sleep lost by 7 people: 2, 4, 4, 5, 7, 8, 12.</p>
        <p><b>1. Mean.</b> The sum is 42, so x̄ = 42/7 = 6.</p>
        <p><b>2. Distances from 6:</b> −4, −2, −2, −1, 1, 2, 6. They always add to 0, which is why we square them.</p>
        <p><b>3. Squares:</b> 16, 4, 4, 1, 1, 4, 36. The sum is 66.</p>
        <p><b>4. Variance:</b> s² = 66/(7 − 1) = 11.</p>
        <p><b>5. SD:</b> s = √11 = <b>3.32</b>. A typical value is about 3.3 away from 6.</p>` },
      more: [{ title: "quartiles and the outlier rule", body: `
        <p>Same data: 2, 4, 4, <b>5</b>, 7, 8, 12. The median is 5.</p>
        <p>The lower half is 2, 4, 4, so Q1 = 4. The upper half is 7, 8, 12, so Q3 = 8. IQR = 4.</p>
        <p>Fences: 4 − 6 = −2 and 8 + 6 = 14. Nothing is outside, so there are no outliers.</p>
        <p><b>Change the 12 to 40:</b> the mean jumps from 6 to 10, but the median is still 5. That is why the median is safer with outliers. (Software may use a slightly different rule for quartiles.)</p>` }],
      guided: { q: "<p>Find the mean and SD of 3, 5, 7, 9.</p>", steps: ["The sum is 24, so x̄ = 24/4 = 6.", "Distances: −3, −1, 1, 3. Squares: 9, 1, 1, 9.", "The sum of the squares is 20, divided by 3, is 6.67."], ans: "x̄ = 6 and s = √6.67 = 2.58." },
      checks: [
        { q: "Incomes are strongly right-skewed. Which pair describes them best?", opts: ["Mean and s", "Mean and IQR", "Median and IQR", "Median and s"], a: 2, why: "A few huge incomes pull the mean and s up. The median and IQR barely notice." },
        { q: "What does s = 0 tell you?", opts: ["All the values are equal", "The mean is 0", "There is no data", "The data are symmetric"], a: 0, why: "Every distance from the mean is 0." },
        { q: "You add 10 marks to everybody's grade. What happens to s?", opts: ["Goes up by 10", "Goes up by √10", "Doubles", "Stays the same"], a: 3, why: "Everyone moves together, so the distances don't change." },
      ],
      traps: ["Dividing by n instead of n − 1.", "Forgetting the last square root.", "Adding the distances without squaring them. You always get 0."],
      sheet: "s = typical distance from the mean = sqrt(sum of squared distances/(n-1)). Skewed or outliers: median and IQR. Fences: Q1-1.5IQR, Q3+1.5IQR.",
    },
    {
      id: "r-prob", ex: "r0", t: "Probability basics",
      vids: [
        ["jbstatistics: Basics of Probability: Unions, Intersections, and Complements", "https://www.youtube.com/watch?v=B1v9OeCTlu0", "15 min"],
        ["The Organic Chemistry Tutor: Multiplication & Addition Rule - Probability - Mutually Exclusive & Independent Events", "https://www.youtube.com/watch?v=94AmzeR9n2w", "10 min"],
        ["StatQuest: Conditional Probabilities", "https://www.youtube.com/watch?v=_IgyaD7vOOA", "11 min"],
        ["jbstatistics: An Introduction to Conditional Probability", "https://www.youtube.com/watch?v=bgCMjHzXTXs", "12 min"],
      ],
      plain: "A probability is a fraction: <b>how many of the group you care about, out of the group you are looking at</b>. Most mistakes come from the bottom number. So the first question is always \"out of whom?\"",
      sym: [
        ["P(A)", "The chance that A happens", "From 0 to 1"],
        ["not A", "A doesn't happen", "1 − P(A)"],
        ["A and B", "Both happen", "The overlap"],
        ["A or B", "At least one happens", "Includes both"],
        ["P(A | B)", "The chance of A <b>among only the B's</b>", "The line means \"given\""],
      ], symHead: ["Symbol", "Say it", "Note"],
      formulas: [
        { f: "P(A or B) = P(A) + P(B) − P(A and B)", say: "add, then remove the double count", name: "Addition rule" },
        { f: "P(A | B) = P(A and B) / P(B)", say: "the overlap, out of B", name: "Conditional probability" },
        { f: "P(A and B) = P(A) · P(B)", name: "Multiplication rule", use: "<b>Only</b> when A and B are independent" },
      ],
      learn: ["<b>Independent</b> means that knowing one tells you nothing about the other: P(A | B) = P(A).", "\"At least one\" is easiest backwards: 1 − P(none).", "When the question gives percentages, imagine 1000 people and fill in a table. It turns hard formulas into counting."],
      shown: { title: "reading a two-way table", body: `
        <p>200 students: do they live on campus, and do they bike?</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th></th><th>Bikes</th><th>Doesn't</th><th>Total</th></tr></thead><tbody><tr><td>On campus</td><td>20</td><td>60</td><td>80</td></tr><tr><td>Off campus</td><td>40</td><td>80</td><td>120</td></tr><tr><td>Total</td><td>60</td><td>140</td><td>200</td></tr></tbody></table></div>
        <p><b>P(bikes)</b> = 60/200 = 0.30. Out of everybody.</p>
        <p><b>P(bikes | on campus)</b> = 20/80 = 0.25. Out of the on-campus row only.</p>
        <p><b>P(on campus or bikes)</b> = (80 + 60 − 20)/200 = 0.60. The 20 who are both would be counted twice.</p>
        <p><b>Independent?</b> No, because 0.25 isn't 0.30. Living on campus changes the chance of biking.</p>` },
      more: [{ title: "a positive test (imagine 1000 people)", body: `
        <p>2% of people have a disease. The test catches 90% of them, but 5% of healthy people also test positive. You test positive. What is the chance that you have it?</p>
        <p><b>Sick:</b> 20 of 1000, and 18 of them test positive.</p>
        <p><b>Healthy:</b> 980, and 5% of them is 49 false alarms.</p>
        <p>In total 18 + 49 = 67 people test positive, and 18 of them are sick: 18/67 = <b>0.27</b>.</p>
        <p>So P(positive | sick) = 0.90, but P(sick | positive) = 0.27. <b>Turning the line around changes the answer.</b> The same idea explains p-values later.</p>` }],
      guided: { q: "<p>P(A) = 0.5, P(B) = 0.4 and P(A and B) = 0.2. Find P(A or B) and P(A | B). Are they independent?</p>", steps: ["Or: 0.5 + 0.4 − 0.2 = 0.7.", "Given B: 0.2/0.4 = 0.5.", "Compare P(A | B) with P(A)."], ans: "0.7 and 0.5. They are independent, because P(A | B) = P(A) = 0.5." },
      checks: [
        { q: "In the bike table, what is P(on campus | bikes)?", opts: ["20/80", "20/200", "60/200", "20/60"], a: 3, why: "\"Given bikes\" means you only look at the 60 bikers, and 20 of them live on campus. 20/80 is the other way round: P(bikes | on campus)." },
        { q: "You roll a fair die 3 times. What is P(at least one six)?", opts: ["3/6", "1 − (5/6)³", "(1/6)³", "1 − (1/6)³"], a: 1, why: "1 − P(no sixes) = 1 − 0.579 = 0.42." },
        { q: "When may you compute P(A and B) as P(A) × P(B)?", opts: ["Only if A and B are independent", "Always", "Only if they can't both happen", "Only if P(A) = P(B)"], a: 0, why: "If they are related, you need P(A) × P(B | A)." },
      ],
      traps: ["Mixing up P(A | B) and P(B | A).", "Adding for \"or\" and forgetting to subtract the overlap.", "Confusing \"independent\" with \"can't happen together\". If they can't both happen, knowing one tells you a lot about the other."],
      sheet: "Ask 'out of whom?'. Or: add, subtract overlap. A|B = overlap / B. Independent: P(A|B)=P(A). At least one = 1 - P(none).",
    },
    {
      id: "r-rv", ex: "r0", t: "Random variables and the binomial",
      vids: [
        ["jbstatistics: Expected Value and Variance of Discrete Random Variables", "https://www.youtube.com/watch?v=OvTEhNL96v0", "8 min"],
        ["jbstatistics: An Introduction to the Binomial Distribution", "https://www.youtube.com/watch?v=qIzC1-9PwQo", "14 min"],
      ],
      plain: "A random variable is a number you don't know yet, like how many of your 5 texts get answered. It has a list of possible values with a chance for each. Its <b>mean</b> is the long-run average, and its <b>SD</b> says how far from that you usually land.",
      formulas: [
        { f: "μ = Σ x·P(x)", say: "each value times its chance, added up", name: "Mean (expected value)" },
        { f: "σ² = Σ (x − μ)²·P(x)", name: "Variance", letters: "σ is the square root" },
        { f: "P(X = k) = C(n, k)·p<sup>k</sup>·(1 − p)<sup>n − k</sup>", say: "ways to choose, times successes, times failures", name: "Binomial", letters: "n tries, p = chance of success, k = number of successes" },
        { f: "μ = np, &nbsp; σ = √(np(1 − p))", name: "Binomial mean and SD" },
        { f: "Var(X + Y) = Var(X − Y) = Var(X) + Var(Y)", say: "variances add, even when you subtract", name: "Adding independent variables", use: "This is where the SE for two groups in STAT 252 comes from" },
      ],
      learn: ["<b>Binomial checklist:</b> a fixed number of tries, two outcomes, the same p every time, independent tries.", "SDs <b>never</b> add. Square them, add the variances, then take the root.", "All the probabilities in a table must add to 1."],
      shown: { title: "mean and SD from a table", body: `
        <p>X = number of coffees a student buys in a day.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>x</th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead><tbody><tr><td>P(x)</td><td>0.1</td><td>0.4</td><td>0.3</td><td>0.2</td></tr></tbody></table></div>
        <p><b>Mean:</b> 0(0.1) + 1(0.4) + 2(0.3) + 3(0.2) = <b>1.6</b> coffees a day, in the long run.</p>
        <p><b>Variance:</b> (−1.6)²(0.1) + (−0.6)²(0.4) + (0.4)²(0.3) + (1.4)²(0.2) = 0.256 + 0.144 + 0.048 + 0.392 = 0.84</p>
        <p><b>SD:</b> √0.84 = <b>0.92</b></p>` },
      more: [{ title: "binomial: 5 free throws", body: `
        <p>A player makes 30% of shots and takes 5. What is P(exactly 2)?</p>
        <p>C(5, 2) = 10 ways to choose which 2 go in. Each way has the chance 0.3² × 0.7³ = 0.09 × 0.343 = 0.03087.</p>
        <p>P(X = 2) = 10 × 0.03087 = <b>0.309</b></p>
        <p><b>At least one:</b> 1 − P(none) = 1 − 0.7⁵ = 1 − 0.168 = 0.832.</p>
        <p>Mean = 5(0.3) = 1.5 baskets, SD = √(5 × 0.3 × 0.7) = 1.02.</p>` }],
      guided: { q: "<p>Two independent delays have SDs of 3 and 4 minutes. What is the SD of the total delay? And of the difference?</p>", steps: ["Variances: 9 and 16.", "Both for a sum and a difference, add them: 25.", "Take the square root."], ans: "5 minutes for both. Not 7, and not 1." },
      checks: [
        { q: "Which one is binomial?", opts: ["Cards drawn until the first ace", "The height of 10 people", "The number of heads in 10 coin flips", "The time until a bus comes"], a: 2, why: "10 fixed tries, heads or tails, p = 0.5 each time, independent." },
        { q: "A binomial has n = 100 and p = 0.2. What is its SD?", opts: ["4", "16", "20", "0.04"], a: 0, why: "√(100 × 0.2 × 0.8) = √16 = 4." },
        { q: "SD(X) = 6 and SD(Y) = 8, independent. What is SD(X − Y)?", opts: ["2", "14", "−2", "10"], a: 3, why: "√(36 + 64) = 10. Subtracting still adds uncertainty." },
      ],
      traps: ["Forgetting C(n, k), the number of ways.", "Adding SDs.", "Rounding the mean to a whole number. 1.6 coffees is fine as an average."],
      sheet: "Mean = sum x P(x). Binomial: C(n,k) p^k (1-p)^(n-k), mean np, SD sqrt(np(1-p)). Variances add for X+Y AND X-Y (independent). SDs never add.",
    },
    {
      id: "r-normal", ex: "r0", t: "The normal curve and z-scores",
      vids: [
        ["Simple Learning Pro: The Normal Distribution and the 68-95-99.7 Rule", "https://www.youtube.com/watch?v=mtbJbDwqWLE", "9 min"],
        ["Simple Learning Pro: Z-Scores, Standardization, and the Standard Normal Distribution", "https://www.youtube.com/watch?v=2tuBREK_mgE", "7 min"],
        ["Joshua Emmanuel: Normal Distribution: Calculating Probabilities/Areas (z-table)", "https://www.youtube.com/watch?v=p_KApjpyBHE", "5 min"],
        ["jbstatistics: Finding Percentiles Using the Standard Normal Table (for tables that give the area to left of z)", "https://www.youtube.com/watch?v=9KOJtiHAavE", "8 min"],
      ],
      plain: "A z-score answers one question: <b>how many standard deviations from the mean is this value?</b> z = 2 is unusually high, z = 0 is exactly average, and z = −1 is a bit low. Every test statistic in STAT 252 is this same idea in different clothes.",
      figs: [{ title: "the 68–95–99.7 rule", svg: `<svg viewBox="0 0 640 216" role="img" aria-label="Normal curve with bands within 1, 2 and 3 standard deviations of the mean">
        <path d="M80 168.4L92 167.6L104 166.3L116 164.6L128 162.1L140 158.9L152 154.6L164 149.1L176 142.3L188 134.1L200 124.5L212 113.7L224 101.9L236 89.3L248 76.6L260 64.3L272 53.1L284 43.5L296 36.2L308 31.6L320 30.0L332 31.6L344 36.2L356 43.5L368 53.1L380 64.3L392 76.6L404 89.3L416 101.9L428 113.7L440 124.5L452 134.1L464 142.3L476 149.1L488 154.6L500 158.9L512 162.1L524 164.6L536 166.3L548 167.6L560 168.4L560 170L80 170Z" fill="var(--blue)" opacity="0.12"/><path d="M160 151.1L168 147.0L176 142.3L184 137.0L192 131.1L200 124.5L208 117.5L216 109.9L224 101.9L232 93.5L240 85.1L248 76.6L256 68.3L264 60.4L272 53.1L280 46.5L288 40.8L296 36.2L304 32.8L312 30.7L320 30.0L328 30.7L336 32.8L344 36.2L352 40.8L360 46.5L368 53.1L376 60.4L384 68.3L392 76.6L400 85.1L408 93.5L416 101.9L424 109.9L432 117.5L440 124.5L448 131.1L456 137.0L464 142.3L472 147.0L480 151.1L480 170L160 170Z" fill="var(--blue)" opacity="0.18"/><path d="M240 85.1L244 80.8L248 76.6L252 72.4L256 68.3L260 64.3L264 60.4L268 56.7L272 53.1L276 49.7L280 46.5L284 43.5L288 40.8L292 38.3L296 36.2L300 34.3L304 32.8L308 31.6L312 30.7L316 30.2L320 30.0L324 30.2L328 30.7L332 31.6L336 32.8L340 34.3L344 36.2L348 38.3L352 40.8L356 43.5L360 46.5L364 49.7L368 53.1L372 56.7L376 60.4L380 64.3L384 68.3L388 72.4L392 76.6L396 80.8L400 85.1L400 170L240 170Z" fill="var(--blue)" opacity="0.3"/><path d="M32 169.8L46 169.6L61 169.3L75 168.7L90 167.8L104 166.3L118 164.1L133 160.9L147 156.4L162 150.3L176 142.3L190 132.3L205 120.4L219 106.7L234 91.9L248 76.6L262 62.0L277 49.0L291 38.8L306 32.2L320 30.0L334 32.2L349 38.8L363 49.0L378 62.0L392 76.6L406 91.9L421 106.7L435 120.4L450 132.3L464 142.3L478 150.3L493 156.4L507 160.9L522 164.1L536 166.3L550 167.8L565 168.7L579 169.3L594 169.6L608 169.8" class="a"/><path d="M20 170H620" class="a"/><g text-anchor="middle"><text x="80" y="188" class="t">μ − 3σ</text><text x="80" y="206" class="m">z = −3</text><text x="160" y="188" class="t">μ − 2σ</text><text x="160" y="206" class="m">z = −2</text><text x="240" y="188" class="t">μ − σ</text><text x="240" y="206" class="m">z = −1</text><text x="320" y="188" class="t">μ</text><text x="320" y="206" class="m">z = 0</text><text x="400" y="188" class="t">μ + σ</text><text x="400" y="206" class="m">z = 1</text><text x="480" y="188" class="t">μ + 2σ</text><text x="480" y="206" class="m">z = 2</text><text x="560" y="188" class="t">μ + 3σ</text><text x="560" y="206" class="m">z = 3</text><text x="320" y="115" class="t b">68%</text><text x="202" y="158" class="m">95%</text></g></svg>`, cap: "About 68% of values are within 1 SD of the mean, 95% within 2, and 99.7% within 3. Beyond 2 is unusual." }],
      formulas: [
        { f: "z = (x − μ) / σ", say: "distance from the mean, counted in SDs", name: "z-score", letters: "μ = mean, σ = standard deviation" },
        { f: "x = μ + z·σ", say: "start at the mean and walk z SDs", name: "Going back", use: "You know the percent and need the value" },
      ],
      learn: ["<b>The area under the curve is the probability.</b> The total area is 1.", "Most z tables give the area to the <b>left</b>. For the right, do 1 − left. Between two values, subtract the two left areas.", "Always sketch the curve and shade what you want. It catches most mistakes.", "z has no units, so you can compare a mark in one course with a mark in another."],
      shown: { title: "three kinds of area", body: `
        <p>Heights are normal with μ = 170 cm and σ = 8 cm.</p>
        <p><b>Taller than 180?</b> z = (180 − 170)/8 = 1.25. The table gives 0.8944 to the left, so to the right it is 1 − 0.8944 = <b>0.106</b>.</p>
        <p><b>Shorter than 160?</b> z = −1.25. By symmetry it is the same area: <b>0.106</b>.</p>
        <p><b>Between 160 and 180?</b> 0.8944 − 0.1056 = <b>0.789</b>.</p>` },
      more: [{ title: "backwards: how tall is the top 10%?", body: `
        <p>Top 10% means 90% is to the left. Look for 0.90 <b>inside</b> the table: z = 1.28.</p>
        <p>x = 170 + 1.28 × 8 = <b>180.2 cm</b>.</p>
        <p>Check: a bit above 180, which had 10.6% above it. That makes sense.</p>` }],
      guided: { q: "<p>Test scores are normal with μ = 500 and σ = 100. What percent score below 620?</p>", steps: ["z = (620 − 500)/100 = 1.2.", "The table gives the area to the left of 1.2: 0.8849.", "\"Below\" is the left side, so you are done."], ans: "About 88.5%." },
      checks: [
        { q: "What does z = −1.5 mean?", opts: ["1.5 SDs below the mean", "A probability of −1.5", "1.5 units below the mean", "The value is negative"], a: 0, why: "The unit of z is standard deviations." },
        { q: "The area to the left of z is 0.97. What is the area to the right?", opts: ["0.97", "0.03", "0.47", "1.97"], a: 1, why: "The total is 1." },
        { q: "You got 75 in a class with mean 65 and SD 5, and 80 in a class with mean 75 and SD 10. Where did you do better, compared with the class?", opts: ["The 80", "The same in both", "The 75", "You can't compare them"], a: 2, why: "z = 2 against z = 0.5." },
      ],
      traps: ["Using the left area when the question says \"more than\".", "Looking up a percent on the edge of the table instead of inside it.", "Dividing by the variance instead of the SD."],
      sheet: "z = (x-mean)/SD = how many SDs away. Left area from the table; right = 1 - left; between = subtract. Backwards: x = mean + z SD. 68-95-99.7.",
    },
    {
      id: "r-samp", ex: "r0", t: "Sampling distributions (the key idea)",
      vids: [
        ["Simple Learning Pro: Sampling Distributions", "https://www.youtube.com/watch?v=7S7j75d3GM4", "11 min"],
        ["StatQuest: The Central Limit Theorem", "https://www.youtube.com/watch?v=YAlJCEDH2uY", "8 min"],
        ["StatQuest: Standard Deviation vs Standard Error", "https://www.youtube.com/watch?v=A82brFpdr9g", "3 min"],
        ["jbstatistics: The Sampling Distribution of the Sample Mean", "https://www.youtube.com/watch?v=q50GpTdFYyI", "12 min"],
      ],
      plain: "Take a sample and compute its mean. Someone else takes another sample and gets a slightly different mean. If thousands of people did this, their means would pile up around the true mean in a bell shape. <b>The spread of that pile is the standard error.</b> It tells you how far off your one sample mean could be.",
      figs: [{ title: "people vary a lot, averages vary a little", svg: `<svg viewBox="0 0 640 206" role="img" aria-label="A wide curve for single people and a narrow curve for means of 16 people, both centred at 170">
        <path d="M252 179.5L255 179.2L259 178.6L262 177.7L266 176.3L269 174.2L272 171.2L276 167.0L279 161.3L283 153.9L286 144.6L289 133.5L293 120.5L296 106.1L300 90.8L303 75.5L306 61.0L310 48.3L313 38.4L317 32.2L320 30.0L323 32.2L327 38.4L330 48.3L334 61.0L337 75.5L340 90.8L344 106.1L347 120.5L351 133.5L354 144.6L357 153.9L361 161.3L364 167.0L368 171.2L371 174.2L374 176.3L378 177.7L381 178.6L385 179.2L388 179.5L388 180L252 180Z" fill="var(--blue)" opacity=".22"/><path d="M252 179.5L255 179.2L259 178.6L262 177.7L266 176.3L269 174.2L272 171.2L276 167.0L279 161.3L283 153.9L286 144.6L289 133.5L293 120.5L296 106.1L300 90.8L303 75.5L306 61.0L310 48.3L313 38.4L317 32.2L320 30.0L323 32.2L327 38.4L330 48.3L334 61.0L337 75.5L340 90.8L344 106.1L347 120.5L351 133.5L354 144.6L357 153.9L361 161.3L364 167.0L368 171.2L371 174.2L374 176.3L378 177.7L381 178.6L385 179.2L388 179.5" fill="none" stroke="var(--blue)" stroke-width="2"/><path d="M40 179.9L54 179.8L68 179.6L82 179.3L96 178.8L110 178.1L124 177.0L138 175.5L152 173.4L166 170.6L180 167.0L194 162.6L208 157.5L222 151.7L236 145.4L250 139.1L264 133.0L278 127.7L292 123.6L306 120.9L320 120.0L334 120.9L348 123.6L362 127.7L376 133.0L390 139.1L404 145.4L418 151.7L432 157.5L446 162.6L460 167.0L474 170.6L488 173.4L502 175.5L516 177.0L530 178.1L544 178.8L558 179.3L572 179.6L586 179.8L600 179.9" class="a"/><path d="M20 180H620" class="a"/><g text-anchor="middle"><text x="320" y="198" class="t">170</text><text x="160" y="198" class="m">154</text><text x="480" y="198" class="m">186</text></g><text x="352" y="50" class="t b">means of 16 people, SE = 2</text><text x="425" y="128" class="t">single people, SD = 8</text></svg>`, cap: "Same centre, different spread. The mean of 16 people varies only a quarter as much as one person." }],
      sym: [
        ["σ or s", "How spread out the <b>people</b> are", "Doesn't shrink with more data"],
        ["SE = σ/√n", "How spread out the <b>sample means</b> are", "Shrinks as n grows"],
      ], symTitle: "SD or SE?", symHead: ["Symbol", "What it measures", "With a bigger sample"],
      formulas: [
        { f: "SE = σ / √n", say: "SD over root n", name: "Standard error of the mean", letters: "Use s when σ is unknown" },
        { f: "z = (x̄ − μ) / (σ/√n)", say: "how many standard errors from the mean", name: "z-score of a sample mean", use: "The question is about an <b>average</b>, not about one person" },
      ],
      learn: ["<b>Central limit theorem:</b> even if the data aren't normal, the sample mean is close to normal when n is large. 30 is a common rule of thumb.", "If the data are normal, the sample mean is normal for <b>any</b> n.", "To cut the SE in half you need <b>4 times</b> the data, because of the square root.", "Everything in STAT 252 has the form <b>(estimate − claim)/SE</b>. Only the SE formula changes."],
      shown: { title: "one person or the average of 16?", body: `
        <p>Heights again: μ = 170, σ = 8.</p>
        <p><b>One person taller than 173?</b> z = (173 − 170)/8 = 0.375, so the area to the right is <b>0.35</b>. Very common.</p>
        <p><b>The mean of 16 people above 173?</b> SE = 8/√16 = 2, so z = 3/2 = 1.5, and the area to the right is <b>0.067</b>. Fairly rare.</p>
        <p>The same 3 cm is nothing for one person and quite a lot for an average.</p>` },
      guided: { q: "<p>Phone batteries last 20 h on average with σ = 6 h, and the data are skewed. What is the chance that the mean of 36 phones is below 18 h?</p>", steps: ["n = 36 is large, so the sample mean is about normal even though the data are skewed.", "SE = 6/√36 = 1.", "z = (18 − 20)/1 = −2."], ans: "About 0.023." },
      checks: [
        { q: "s = 20 and n = 100. What is the SE of the mean?", opts: ["0.2", "20", "2", "200"], a: 2, why: "20/√100 = 2." },
        { q: "You collect 4 times as much data. What happens to the SE?", opts: ["It doubles", "It is cut in half", "It is divided by 4", "It doesn't change"], a: 1, why: "√4 = 2." },
        { q: "What does the central limit theorem say?", opts: ["Large data sets are normal", "The population becomes normal", "s gets smaller as n grows", "The mean of a large sample is about normal, even if the data aren't"], a: 3, why: "It is about the sample <b>mean</b>. A histogram of skewed data stays skewed, no matter how much you collect." },
        { q: "The question asks for the chance that the <b>average</b> of 25 bags is over 1 kg. What goes under the line in z?", opts: ["σ/√25", "σ", "σ/25", "σ²"], a: 0, why: "For an average, use the standard error." },
      ],
      traps: ["Using σ when the question is about an average.", "Dividing by n instead of √n.", "Saying \"the data become normal when n is large\"."],
      sheet: "SD = spread of people. SE = SD/sqrt(n) = spread of sample means. Average in the question -> use SE. CLT: mean is about normal for big n. 4x data = half the SE.",
    },
    {
      id: "r-ci", ex: "r0", t: "Confidence intervals",
      vids: [
        ["jbstatistics: Introduction to Confidence Intervals", "https://www.youtube.com/watch?v=27iSnzss2wM", "7 min"],
        ["jbstatistics: Confidence Intervals for One Mean: Sigma Not Known (t Method)", "https://www.youtube.com/watch?v=bFefxSE5bmo", "10 min"],
        ["jbstatistics: Confidence Intervals for One Mean: Interpreting the Interval", "https://www.youtube.com/watch?v=JYP6gc--sGQ", "6 min"],
        ["jbstatistics: Confidence Intervals for One Mean: Determining the Required Sample Size", "https://www.youtube.com/watch?v=7zcbVaVz_P8", "5 min"],
      ],
      plain: "Your sample mean is your best guess, but it is surely a bit off. A confidence interval is the guess <b>plus or minus a margin</b>, and it says how far off you could reasonably be. Think of it as a net: you can't see the fish (μ), but you throw a net that catches it 95% of the time.",
      figs: [{ title: "20 samples, 20 intervals", svg: `<svg viewBox="0 0 640 222" role="img" aria-label="Twenty horizontal intervals, nineteen of which cross the true mean">
        <path d="M221 16H393" stroke="var(--blue)" stroke-width="2"/><circle cx="307" cy="16" r="2.5" fill="var(--blue)"/><path d="M256 25H428" stroke="var(--blue)" stroke-width="2"/><circle cx="342" cy="25" r="2.5" fill="var(--blue)"/><path d="M199 34H371" stroke="var(--blue)" stroke-width="2"/><circle cx="285" cy="34" r="2.5" fill="var(--blue)"/><path d="M282 43H454" stroke="var(--blue)" stroke-width="2"/><circle cx="368" cy="43" r="2.5" fill="var(--blue)"/><path d="M242 52H414" stroke="var(--blue)" stroke-width="2"/><circle cx="328" cy="52" r="2.5" fill="var(--blue)"/><path d="M178 61H350" stroke="var(--blue)" stroke-width="2"/><circle cx="264" cy="61" r="2.5" fill="var(--blue)"/><path d="M263 70H435" stroke="var(--blue)" stroke-width="2"/><circle cx="349" cy="70" r="2.5" fill="var(--blue)"/><path d="M215 79H387" stroke="var(--blue)" stroke-width="2"/><circle cx="301" cy="79" r="2.5" fill="var(--blue)"/><path d="M298 88H470" stroke="var(--blue)" stroke-width="2"/><circle cx="384" cy="88" r="2.5" fill="var(--blue)"/><path d="M229 97H401" stroke="var(--blue)" stroke-width="2"/><circle cx="315" cy="97" r="2.5" fill="var(--blue)"/><path d="M274 106H446" stroke="var(--blue)" stroke-width="2"/><circle cx="360" cy="106" r="2.5" fill="var(--blue)"/><path d="M189 115H361" stroke="var(--blue)" stroke-width="2"/><circle cx="275" cy="115" r="2.5" fill="var(--blue)"/><path d="M250 124H422" stroke="var(--blue)" stroke-width="2"/><circle cx="336" cy="124" r="2.5" fill="var(--blue)"/><path d="M125 133H297" stroke="#e0705f" stroke-width="3"/><circle cx="211" cy="133" r="2.5" fill="#e0705f"/><path d="M287 142H459" stroke="var(--blue)" stroke-width="2"/><circle cx="373" cy="142" r="2.5" fill="var(--blue)"/><path d="M210 151H382" stroke="var(--blue)" stroke-width="2"/><circle cx="296" cy="151" r="2.5" fill="var(--blue)"/><path d="M237 160H409" stroke="var(--blue)" stroke-width="2"/><circle cx="323" cy="160" r="2.5" fill="var(--blue)"/><path d="M170 169H342" stroke="var(--blue)" stroke-width="2"/><circle cx="256" cy="169" r="2.5" fill="var(--blue)"/><path d="M268 178H440" stroke="var(--blue)" stroke-width="2"/><circle cx="354" cy="178" r="2.5" fill="var(--blue)"/><path d="M224 187H396" stroke="var(--blue)" stroke-width="2"/><circle cx="310" cy="187" r="2.5" fill="var(--blue)"/><path d="M320 6V200" stroke="var(--fg)" stroke-width="1.5" stroke-dasharray="4 4"/><g text-anchor="middle"><text x="320" y="216" class="t">true mean μ</text></g><text x="16" y="137" class="m">this one missed</text></svg>`, cap: "Each line is the interval from a different sample. Most of them cross the true mean. One missed, and in real life you would never know which kind you have." }],
      formulas: [
        { f: "estimate ± (table value) × SE", say: "guess, plus or minus a margin", name: "Every confidence interval" },
        { f: "x̄ ± t*·s/√n", name: "For a mean", letters: "t* from the t table, df = n − 1", use: "σ is unknown, which is almost always" },
        { f: "n = (z*·σ / E)²", say: "always round <b>up</b>", name: "Sample size you need", letters: "E = the margin you want" },
      ],
      learn: ["<b>Say this:</b> \"We are 95% confident that the mean [thing] of all [population] is between … and … [units].\"", "<b>95% describes the method.</b> In the long run, 95% of intervals made this way catch μ.", "More confidence makes it <b>wider</b>. More data makes it <b>narrower</b>. More spread in the data makes it wider.", "<b>Why t and not z?</b> You use s instead of the true σ, which adds uncertainty. t* is a bit larger than 1.96 to pay for it, and gets close to it when n is large."],
      shown: { title: "a 95% interval, step by step", body: `
        <p>25 exams were marked. x̄ = 72 and s = 10. Estimate the mean mark of all students.</p>
        <p><b>1. SE</b> = 10/√25 = 2</p>
        <p><b>2. t*</b>: df = 24. For 95% there is 2.5% in each tail, so t* = 2.064.</p>
        <p><b>3. Margin</b> = 2.064 × 2 = 4.13</p>
        <p><b>4. Interval:</b> 72 ± 4.13 = <b>(67.9, 76.1)</b></p>
        <p><b>5. Say it:</b> we are 95% confident that the mean mark of all students is between 67.9 and 76.1.</p>` },
      more: [{ title: "how many people do I need?", body: `
        <p>You want a 95% margin of at most 2, and σ is about 12.</p>
        <p>n = (1.96 × 12/2)² = 11.76² = 138.3, so <b>139</b> people. Round up, because 138 isn't quite enough.</p>` }],
      guided: { q: "<p>n = 9, x̄ = 50, s = 6. Find the 95% interval. The t* for df = 8 is 2.306.</p>", steps: ["SE = 6/√9 = 2.", "Margin = 2.306 × 2 = 4.61.", "Subtract it and add it."], ans: "(45.4, 54.6)" },
      checks: [
        { q: "A 95% interval for the mean height is (168, 174). Which statement is right?", opts: ["95% of people are between 168 and 174", "95% of sample means are between 168 and 174", "We are 95% confident that the mean of all people is between 168 and 174", "There is a 95% chance that x̄ is between 168 and 174"], a: 2, why: "The interval is about the population <b>mean</b>, not about people. And x̄ is always exactly in the middle." },
        { q: "You go from 95% to 99% confidence. The interval becomes:", opts: ["Wider", "Narrower", "The same", "Centred somewhere else"], a: 0, why: "To be more sure of catching μ you need a bigger net." },
        { q: "Which one makes an interval <b>narrower</b>?", opts: ["More spread in the data", "More confidence", "A smaller sample", "A larger sample"], a: 3, why: "The SE has √n on the bottom." },
      ],
      traps: ["Using s instead of s/√n.", "Saying that 95% of the <b>data</b> are in the interval.", "Taking the wrong tail: for 95%, use the 0.025 column, not 0.05."],
      sheet: "CI = estimate +- t* x SE. 95% -> 0.025 in each tail, df = n-1. Confident about the MEAN of ALL, not about people. More confidence = wider, more data = narrower.",
    },
    {
      id: "r-test", ex: "r0", t: "Hypothesis tests, step by step",
      vids: [
        ["jbstatistics: An Introduction to Hypothesis Testing", "https://www.youtube.com/watch?v=tTeMYuS87oU", "10 min"],
        ["StatQuest: Hypothesis Testing and The Null Hypothesis", "https://www.youtube.com/watch?v=0oc49DyA3hU", "15 min"],
        ["The Organic Chemistry Tutor: Hypothesis Testing Problems - Z Test & T Statistics - One & Two Tailed Tests 2", "https://www.youtube.com/watch?v=zJ8e_wAWUzE", "14 min"],
      ],
      plain: "A test works like a court. You start by assuming the boring claim is true (<b>innocent</b>). Then you ask whether the evidence would be very surprising if that were so. If it would, you reject the claim. If not, you let it stand, but you <b>haven't proved it</b>. \"Not guilty\" isn't the same as innocent.",
      sym: [
        ["H<sub>0</sub>", "The null hypothesis: nothing is going on. Always has <b>=</b>", "μ = 250"],
        ["H<sub>a</sub>", "The alternative: what you are looking for", "μ &lt; 250, &gt; 250 or ≠ 250"],
        ["α", "The cut-off for \"surprising\", chosen before you look", "Usually 0.05"],
        ["t", "How many SEs your estimate is from the claim", "Far from 0 is surprising"],
        ["p-value", "The chance of something at least this extreme if H<sub>0</sub> is true", "Small is surprising"],
      ], symHead: ["Symbol", "What it means", "Example"],
      deep: [{ title: "the same five steps every time", body: `
          <p><b>1. Hypotheses.</b> About μ or p, never about x̄. Say what μ is.</p>
          <p><b>2. Standard error.</b> For one mean, s/√n.</p>
          <p><b>3. Test statistic.</b> (estimate − claim)/SE.</p>
          <p><b>4. p-value.</b> From the table or the output, with the right df.</p>
          <p><b>5. Conclusion.</b> Compare with α, then answer the question in normal words.</p>
          <p>STAT 252 has many tests, and <b>all of them are these five steps</b>. Only the formula in step 2 and the table in step 4 change.</p>` }],
      learn: ["<b>p ≤ α:</b> reject H<sub>0</sub>. There is evidence for H<sub>a</sub>.", "<b>p &gt; α:</b> fail to reject H<sub>0</sub>. There is <b>not enough evidence</b> for H<sub>a</sub>. Never write \"accept H<sub>0</sub>\".", "\"Different\" or \"changed\" is two-sided (≠). \"More\", \"higher\", \"less\" or \"below\" is one-sided.", "The two-sided p-value is twice the one-sided one."],
      shown: { title: "is the coffee underfilled?", body: `
        <p>A machine should pour 250 mL. A customer thinks it pours less. In 16 cups, x̄ = 246 and s = 8. Use α = 0.05.</p>
        <p><b>1.</b> H<sub>0</sub>: μ = 250. H<sub>a</sub>: μ &lt; 250, where μ is the mean amount in all cups.</p>
        <p><b>2.</b> SE = 8/√16 = 2</p>
        <p><b>3.</b> t = (246 − 250)/2 = <b>−2.00</b>. The sample is 2 standard errors below the claim.</p>
        <p><b>4.</b> df = 15. In the t table, 1.753 has a tail of 0.05 and 2.131 has 0.025. 2.00 is between them, so 0.025 &lt; p &lt; 0.05. (Software gives 0.032.)</p>
        <p><b>5.</b> p is below 0.05, so reject H<sub>0</sub>. There is evidence that the machine pours less than 250 mL on average.</p>` },
      more: [{ title: "what if the question were two-sided?", body: `
        <p>Same data, but the question is \"is the mean <b>different</b> from 250?\" Now H<sub>a</sub>: μ ≠ 250, and the p-value doubles to 0.064.</p>
        <p>0.064 &gt; 0.05, so you fail to reject. The data didn't change, only the question did. That is why you choose H<sub>a</sub> <b>before</b> looking at the data.</p>` }],
      guided: { q: "<p>A school says that its students study 10 h a week. You think it is a different number. For n = 25, x̄ = 11 and s = 5. Test at α = 0.05. The t* for df = 24 is 2.064.</p>", steps: ["H<sub>0</sub>: μ = 10, H<sub>a</sub>: μ ≠ 10.", "SE = 5/√25 = 1.", "t = (11 − 10)/1 = 1.00.", "1.00 is less than 2.064, so p is more than 0.05."], ans: "Fail to reject H<sub>0</sub>. There isn't enough evidence that the mean differs from 10 h. This doesn't prove that it is 10." },
      checks: [
        { q: "Which pair of hypotheses is written correctly?", opts: ["H<sub>0</sub>: x̄ = 5, H<sub>a</sub>: x̄ ≠ 5", "H<sub>0</sub>: μ = 5, H<sub>a</sub>: μ &gt; 5", "H<sub>0</sub>: μ ≠ 5, H<sub>a</sub>: μ = 5", "H<sub>0</sub>: μ &gt; 5, H<sub>a</sub>: μ &lt; 5"], a: 1, why: "They are about μ, and the equals sign is in H<sub>0</sub>. You already know x̄, so there is nothing to test about it." },
        { q: "p = 0.20 and α = 0.05. What do you conclude?", opts: ["H<sub>0</sub> is true", "Reject H<sub>0</sub>", "H<sub>a</sub> is false", "There isn't enough evidence for H<sub>a</sub>"], a: 3, why: "Failing to reject isn't proof. Your sample may just be too small." },
        { q: "t = −3.1 tells you that the estimate is:", opts: ["3.1 standard errors below the claim", "3.1 units below the claim", "Wrong", "3.1% below the claim"], a: 0, why: "t counts standard errors, like z counts SDs." },
      ],
      traps: ["Putting x̄ in the hypotheses.", "Writing \"accept H<sub>0</sub>\".", "Stopping at \"reject H<sub>0</sub>\". You lose marks without a sentence in context."],
      sheet: "1 hypotheses (mu, = in H0) 2 SE 3 (est - claim)/SE 4 p-value 5 conclusion in words. p <= alpha reject. p > alpha: not enough evidence, never 'accept'.",
    },
    {
      id: "r-pval", ex: "r0", t: "What a p-value really says",
      vids: [
        ["jbstatistics: What is a p-value? (Updated and extended version)", "https://www.youtube.com/watch?v=UsU-O2Z1rAs", "11 min"],
        ["jbstatistics: Statistical Significance versus Practical Significance", "https://www.youtube.com/watch?v=_k1MQTUCXmU", "5 min"],
      ],
      plain: "Suppose the claim is true. How often would chance alone give a result as extreme as mine? That is the p-value. <b>p = 0.03 means \"3 times out of 100\"</b>. It is rare enough that you start to doubt the claim.",
      figs: [{ title: "the p-value is an area", svg: `<svg viewBox="0 0 640 206" role="img" aria-label="Bell curve centred at 0 with both tails beyond 2 shaded">
        <path d="M480 142.4L483 143.8L486 145.1L490 146.3L493 147.4L496 148.4L499 149.4L502 150.3L506 151.2L509 152.0L512 152.7L515 153.4L518 154.0L522 154.6L525 155.1L528 155.6L531 156.0L534 156.4L538 156.8L541 157.1L544 157.4L547 157.7L550 157.9L554 158.2L557 158.4L560 158.6L563 158.7L566 158.9L570 159.0L573 159.1L576 159.2L579 159.3L582 159.4L586 159.5L589 159.5L592 159.6L595 159.6L598 159.7L602 159.7L605 159.8L608 159.8L608 160L480 160ZM32 159.8L35 159.8L38 159.7L42 159.7L45 159.6L48 159.6L51 159.5L54 159.5L58 159.4L61 159.3L64 159.2L67 159.1L70 159.0L74 158.9L77 158.7L80 158.6L83 158.4L86 158.2L90 157.9L93 157.7L96 157.4L99 157.1L102 156.8L106 156.4L109 156.0L112 155.6L115 155.1L118 154.6L122 154.0L125 153.4L128 152.7L131 152.0L134 151.2L138 150.3L141 149.4L144 148.4L147 147.4L150 146.3L154 145.1L157 143.8L160 142.4L160 160L32 160Z" fill="#e0705f" opacity=".55"/><path d="M32 159.8L46 159.6L61 159.3L75 158.8L90 157.9L104 156.6L118 154.6L133 151.6L147 147.4L162 141.7L176 134.3L190 125.0L205 113.9L219 101.2L234 87.4L248 73.3L262 59.7L277 47.6L291 38.2L306 32.1L320 30.0L334 32.1L349 38.2L363 47.6L378 59.7L392 73.3L406 87.4L421 101.2L435 113.9L450 125.0L464 134.3L478 141.7L493 147.4L507 151.6L522 154.6L536 156.6L550 157.9L565 158.8L579 159.3L594 159.6L608 159.8" class="a"/><path d="M20 160H620" class="a"/><g text-anchor="middle"><text x="320" y="178" class="t">0</text><text x="480" y="178" class="t">t = 2</text><text x="160" y="178" class="t">t = −2</text><text x="320" y="196" class="m">what H₀ predicts</text><text x="528.0" y="126" class="m">and the other half</text><text x="112.0" y="126" class="m">half the p-value</text></g></svg>`, cap: "The curve shows the t values you would get if H₀ were true. Shaded: everything at least as far out as t = 2, on both sides. That area is the two-sided p-value." }],
      sym: [
        ["Type I error", "You reject H<sub>0</sub>, but it was true", "False alarm. Its chance is α"],
        ["Type II error", "You don't reject H<sub>0</sub>, but it was false", "A miss. Its chance is β"],
        ["Power", "The chance of catching a real effect", "1 − β"],
      ], symTitle: "The two ways to be wrong", symHead: ["Name", "What happened", "Think of it as"],
      learn: ["It is <b>not</b> the chance that H<sub>0</sub> is true. It is worked out by <b>assuming</b> that H<sub>0</sub> is true.", "A small p-value doesn't mean a <b>big</b> effect. With a huge sample, a tiny difference that nobody cares about can be significant.", "A large p-value doesn't mean there is <b>no</b> effect. A small sample can easily miss one.", "To see how big the effect is, look at the <b>confidence interval</b>.", "Power goes up with more data, a bigger true effect, less spread or a larger α."],
      shown: { title: "the test and the interval agree", body: `
        <p>The coffee machine again: x̄ = 246, SE = 2, df = 15.</p>
        <p><b>95% interval:</b> 246 ± 2.131 × 2 = (241.7, 250.3).</p>
        <p><b>Two-sided test of μ = 250:</b> p = 0.064, so don't reject at 0.05.</p>
        <p>250 is <b>inside</b> the interval, which says the same thing. The rule: a two-sided test at 0.05 rejects exactly the values that are <b>outside</b> the 95% interval.</p>
        <p>The interval tells you more, because it shows which values are still possible.</p>` },
      more: [{ title: "errors in context", body: `
        <p>H<sub>0</sub>: a new drug doesn't work.</p>
        <p><b>Type I:</b> you say that it works, but it doesn't. People take a useless drug.</p>
        <p><b>Type II:</b> you say there isn't enough evidence, but it does work. A good drug is dropped.</p>
        <p>Exams often ask for this in context. Write what was <b>decided</b>, then what was <b>true</b>.</p>` }],
      guided: { q: "<p>A study of 50,000 people finds that a diet lowers weight by 0.1 kg on average, p = 0.001. Is it significant? Does it matter?</p>", steps: ["0.001 is below 0.05, so it is statistically significant.", "Look at the size: 0.1 kg is less than half a glass of water.", "With 50,000 people the SE is tiny, so even tiny effects show up."], ans: "It is significant, so there probably is a real effect. But it is much too small to matter in practice." },
      checks: [
        { q: "p = 0.04 means:", opts: ["H<sub>0</sub> has a 4% chance of being true", "If H<sub>0</sub> were true, a result at least this extreme would happen about 4% of the time", "The effect is 4% big", "You made a mistake 4% of the time"], a: 1, why: "Always start with \"if H<sub>0</sub> were true\"." },
        { q: "H<sub>0</sub>: the patient is healthy. What is a Type I error?", opts: ["A sick patient is told that they are healthy", "A sick patient is told that they are sick", "A healthy patient is told that they are sick", "The test wasn't done"], a: 2, why: "H<sub>0</sub> was true (healthy) and it was rejected: a false alarm." },
        { q: "A 95% interval for μ is (3, 9). A two-sided test of H<sub>0</sub>: μ = 0 at 0.05 will:", opts: ["Reject H<sub>0</sub>", "Fail to reject H<sub>0</sub>", "Give p = 0.95", "You can't tell"], a: 0, why: "0 is outside the interval." },
        { q: "How can you get more power without more false alarms?", opts: ["Use a smaller α", "Use fewer people", "Run the test twice", "Collect more data"], a: 3, why: "A larger α also raises power, but it causes more Type I errors." },
      ],
      traps: ["Saying \"the probability that H<sub>0</sub> is true\".", "Calling a small p-value a large effect.", "Mixing up Type I and Type II. <b>Type I comes first: a false alarm.</b>"],
      sheet: "p = chance of a result this extreme IF H0 is true. Small p is not big effect. Type I = false alarm (alpha). Type II = miss (beta). Power = 1-beta. 95% CI excludes the claim <-> reject at 0.05.",
    },
    {
      id: "r-prop", ex: "r0", t: "Proportions",
      vids: [
        ["jbstatistics: An Introduction to Inference for a Proportion", "https://www.youtube.com/watch?v=owYtDtmrCoE", "10 min"],
        ["jbstatistics: Inference for One Proportion: An Example", "https://www.youtube.com/watch?v=fVrSVYbrRzc", "6 min"],
        ["jbstatistics: An Introduction to Inference for Two Proportions", "https://www.youtube.com/watch?v=g0at6LpYvHc", "15 min"],
      ],
      plain: "If each person gives you a <b>number</b> (height, marks), you work with means. If each person gives you a <b>yes or no</b>, you work with proportions. The steps are the same, but the SE is different, and you use <b>z</b> instead of t.",
      formulas: [
        { f: "p̂ = x / n", say: "yes answers out of everybody", name: "Sample proportion", letters: "p̂ is \"p-hat\". p is the true one" },
        { f: "z = (p̂ − p<sub>0</sub>) / √(p<sub>0</sub>(1 − p<sub>0</sub>)/n)", name: "Test for one proportion", letters: "Use the <b>claimed</b> p<sub>0</sub> in the SE" },
        { f: "p̂ ± z*·√(p̂(1 − p̂)/n)", name: "Interval for one proportion", letters: "Use <b>your</b> p̂ in the SE. z* = 1.96 for 95%" },
        { f: "z = (p̂<sub>1</sub> − p̂<sub>2</sub>) / √(p̂(1 − p̂)(1/n<sub>1</sub> + 1/n<sub>2</sub>))", name: "Compare two proportions", letters: "p̂ = all the yes answers together / everybody" },
      ],
      learn: ["Check that you expect at least about 10 yes and 10 no answers (some courses say 5 or 15). Otherwise the normal curve is a bad fit.", "In a test you assume H<sub>0</sub>, so the SE uses H<sub>0</sub>'s value. In an interval there is no claim, so it uses your data.", "STAT 252 is mostly about means. This matters because the thinking is the same."],
      shown: { title: "do more than half support it?", body: `
        <p>220 of 400 students support a new fee. Is the true proportion different from 0.5?</p>
        <p><b>1.</b> H<sub>0</sub>: p = 0.5. H<sub>a</sub>: p ≠ 0.5.</p>
        <p><b>2.</b> p̂ = 220/400 = 0.55. SE = √(0.5 × 0.5/400) = 0.025</p>
        <p><b>3.</b> z = (0.55 − 0.50)/0.025 = <b>2.00</b></p>
        <p><b>4.</b> p-value = 2 × 0.0228 = 0.046</p>
        <p><b>5.</b> 0.046 &lt; 0.05, so reject H<sub>0</sub>. There is evidence that the proportion of all students who support it isn't one half. The data point to more than half.</p>
        <p><b>95% interval:</b> 0.55 ± 1.96 × √(0.55 × 0.45/400) = 0.55 ± 0.049 = (0.501, 0.599).</p>` },
      more: [{ title: "comparing two groups", body: `
        <p>45 of 150 people quit smoking with a patch, and 30 of 150 quit without one.</p>
        <p>p̂<sub>1</sub> = 0.30 and p̂<sub>2</sub> = 0.20. Together: 75/300 = 0.25.</p>
        <p>SE = √(0.25 × 0.75 × (1/150 + 1/150)) = 0.05</p>
        <p>z = 0.10/0.05 = 2.00, p = 0.046. There is evidence that the quitting rates differ.</p>` }],
      guided: { q: "<p>A company says that 20% of its orders are late. In 100 orders, 28 were late. Is it more than 20%?</p>", steps: ["H<sub>0</sub>: p = 0.20, H<sub>a</sub>: p &gt; 0.20.", "SE = √(0.2 × 0.8/100) = 0.04.", "z = (0.28 − 0.20)/0.04 = 2.00.", "One-sided p = 0.023."], ans: "Reject H<sub>0</sub>. There is evidence that more than 20% of all orders are late." },
      checks: [
        { q: "Which question is about a proportion?", opts: ["How long do students sleep?", "How tall are nurses?", "Did each student pass, yes or no?", "How much does rent cost?"], a: 2, why: "Each person gives a yes or no, and you count the yes answers." },
        { q: "You test H<sub>0</sub>: p = 0.3 with p̂ = 0.4. Which value goes in the SE?", opts: ["0.4", "0.3", "0.35", "0.5"], a: 1, why: "In a test you work as if H<sub>0</sub> were true." },
        { q: "p̂ = 0.5 and n = 100. What is the SE for an interval?", opts: ["0.05", "0.5", "0.025", "0.25"], a: 0, why: "√(0.5 × 0.5/100) = √0.0025 = 0.05." },
      ],
      traps: ["Typing 55 instead of 0.55.", "Using t with proportions.", "Writing p̂ in the hypotheses. They are about p."],
      sheet: "Yes/no data -> proportion, use z. Test: SE with p0. Interval: SE with p-hat. Two groups: pool all the yes answers for the test.",
    },
    {
      id: "r-chi", ex: "r0", t: "Chi-square tests for counts",
      vids: [
        ["The Organic Chemistry Tutor: Chi Square Test", "https://www.youtube.com/watch?v=HKDqlYSLt68", "7 min"],
        ["jbstatistics: Chi-square Tests for One-way Tables", "https://www.youtube.com/watch?v=gkgyg-eR0TQ", "9 min"],
        ["jbstatistics: Chi-square Tests of Independence (Chi-square Tests for Two-Way Tables)", "https://www.youtube.com/watch?v=L1QPBGoDmT0", "10 min"],
      ],
      plain: "Chi-square compares <b>what you counted</b> with <b>what you would expect if nothing were going on</b>. If the two are close, the statistic is small. If they are far apart, it is large and you reject H<sub>0</sub>.",
      sym: [
        ["Goodness of fit", "<b>One</b> variable: do the counts match a claimed pattern?", "Categories − 1"],
        ["Independence", "<b>Two</b> variables in a table: are they related?", "(rows − 1)(columns − 1)"],
      ], symTitle: "The two tests", symHead: ["Test", "Question", "df"],
      formulas: [
        { f: "χ² = Σ (O − E)² / E", say: "observed minus expected, squared, over expected", name: "Chi-square", letters: "O = the count you saw, E = the count you expected. One term per cell" },
        { f: "E = row total × column total / grand total", name: "Expected count in a table", use: "Test of independence" },
      ],
      learn: ["Use <b>counts</b>, never percentages.", "χ² is never negative, and only <b>large</b> values are evidence against H<sub>0</sub>.", "Every <b>expected</b> count should be about 5 or more.", "For a 2 × 2 table, χ² = z² from the test of two proportions. It is the same test."],
      shown: { title: "are quitting and the patch related?", body: `
        <p>The same data as in the last lesson, now as a table.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th></th><th>Quit</th><th>Didn't</th><th>Total</th></tr></thead><tbody><tr><td>Patch</td><td>45</td><td>105</td><td>150</td></tr><tr><td>No patch</td><td>30</td><td>120</td><td>150</td></tr><tr><td>Total</td><td>75</td><td>225</td><td>300</td></tr></tbody></table></div>
        <p><b>1.</b> H<sub>0</sub>: quitting and the patch are independent. H<sub>a</sub>: they are related.</p>
        <p><b>2. Expected:</b> patch and quit = 150 × 75/300 = 37.5. The others: 112.5, 37.5 and 112.5.</p>
        <p><b>3.</b> χ² = 7.5²/37.5 + 7.5²/112.5 + 7.5²/37.5 + 7.5²/112.5 = 1.5 + 0.5 + 1.5 + 0.5 = <b>4.0</b></p>
        <p><b>4.</b> df = (2 − 1)(2 − 1) = 1. The table value for 0.05 is 3.84, so p &lt; 0.05 (exactly 0.046).</p>
        <p><b>5.</b> Reject H<sub>0</sub>: quitting is related to using the patch. Before, z = 2.00 and p = 0.046. The same answer, since 2² = 4.</p>` },
      more: [{ title: "is this die fair?", body: `
        <p>60 rolls give 5, 8, 9, 8, 10 and 20. A fair die would give about 10 of each.</p>
        <p>χ² = (25 + 4 + 1 + 4 + 0 + 100)/10 = <b>13.4</b>, df = 6 − 1 = 5. The table value for 0.05 is 11.07.</p>
        <p>13.4 &gt; 11.07 (p = 0.020), so reject H<sub>0</sub>: the die doesn't look fair. The sixes add 10 of the 13.4, so they are the reason.</p>` }],
      guided: { q: "<p>A table has 3 rows and 4 columns. One cell has a row total of 60, a column total of 50 and a grand total of 200, and the count is 21. Find the df, the expected count and what this cell adds to χ².</p>", steps: ["df = (3 − 1)(4 − 1) = 6.", "E = 60 × 50/200 = 15.", "(21 − 15)²/15 = 36/15."], ans: "df = 6, E = 15, and the cell adds 2.4." },
      checks: [
        { q: "You ask 200 people for their favourite of 5 colours and test whether all 5 are equally popular. What are the test and the df?", opts: ["Goodness of fit, 4", "Independence, 4", "Goodness of fit, 199", "t test, 199"], a: 0, why: "One variable with 5 categories: 5 − 1 = 4." },
        { q: "Which χ² gives the strongest evidence against H<sub>0</sub> (same df)?", opts: ["0", "1.2", "4.5", "15.8"], a: 3, why: "The larger it is, the further the counts are from what you expected." },
        { q: "What does H<sub>0</sub> say in a test of independence?", opts: ["The variables are related", "The variables are not related", "All the counts are equal", "The means are equal"], a: 1, why: "H<sub>0</sub> always says that nothing is going on." },
      ],
      traps: ["Dividing by O instead of E.", "Using percentages instead of counts.", "Saying \"the patch causes quitting\" when nobody was randomly assigned."],
      sheet: "chi-sq = sum (O-E)^2/E, counts only. Table: E = row x col / total, df (r-1)(c-1). One variable: df = categories - 1. Big = reject. 2x2: chi-sq = z^2.",
    },
    {
      id: "r-which", ex: "r0", t: "Which method, and how to read the tables",
      vids: [
        ["Dr Nic's Maths and Stats: Statistical Tests: Choosing which statistical test to use", "https://www.youtube.com/watch?v=rulIUAN0U3w", "10 min"],
        ["Learn2Stats: How to Read a T-Table and Z-Table", "https://www.youtube.com/watch?v=zcJpiN3EtzM", "7 min"],
        ["Business Lab at Home: Introductory Statistics - How to Read a T-Table to find a P-Value", "https://www.youtube.com/watch?v=0WA1WJDGwqQ", "5 min"],
      ],
      plain: "Most lost marks aren't arithmetic. They come from picking the wrong method. Ask three questions in order: <b>What did each person give me? How many groups are there? Is it a test or an estimate?</b>",
      sym: [
        ["A number", "1 group", "One-sample t"],
        ["A number, twice per person", "1 group of differences", "Paired t"],
        ["A number", "2 separate groups", "Two-sample t"],
        ["A number", "3 or more groups", "ANOVA (new in STAT 252)"],
        ["Yes or no", "1 or 2 groups", "z for proportions"],
        ["A category", "1 variable, or a table of 2", "Chi-square"],
        ["Two numbers", "Does one predict the other?", "Regression (big in STAT 252)"],
      ], symTitle: "Pick the method", symHead: ["Each person gives", "Groups", "Use"],
      deep: [
        { title: "how to use the t table", body: `
          <p>The <b>rows</b> are df (n − 1 for one mean). The <b>columns</b> are the area in <b>one</b> tail. The numbers inside are t values.</p>
          <p><b>For a 95% interval:</b> 5% is left over, so 2.5% in each tail. Use the 0.025 column. With df = 24 you get 2.064.</p>
          <p><b>For a p-value:</b> go to your row and find the two numbers around your |t|. With df = 24 and t = 2.50, your t is between 2.492 (tail 0.01) and 2.797 (tail 0.005). So the one-sided p is between 0.005 and 0.01. For a two-sided test, double both: between 0.01 and 0.02.</p>
          <p>If your df isn't in the table, use the next <b>smaller</b> one.</p>` },
        { title: "correlation and regression in one minute", body: `
          <p><b>r</b> says how closely points follow a straight line: from −1 (perfect, going down) through 0 (no straight-line pattern) to 1 (perfect, going up).</p>
          <p>The line <b>ŷ = b<sub>0</sub> + b<sub>1</sub>x</b> predicts y. b<sub>1</sub> is how much the predicted y changes when x goes up by 1.</p>
          <p>Example: ŷ = 40 + 5x, where x is hours of study. For 4 hours, the prediction is 40 + 20 = 60. Each extra hour goes with 5 more marks.</p>
          <p>r close to 1 doesn't prove cause. Topic 4 teaches all of this again from the beginning, so don't worry if it is rusty.</p>` },
      ],
      learn: ["<b>Paired or two groups?</b> Can you match each value in group 1 with <b>one particular</b> value in group 2 (same person, twins, same field)? If yes, it is paired.", "\"Is there evidence\", \"does it differ\": a test. \"Estimate\", \"how much\": an interval.", "<b>z</b> for proportions, or when σ is known. <b>t</b> for means with s.", "Do the square root and the division with brackets on your calculator: (246 − 250) ÷ (8 ÷ √16)."],
      shown: { title: "choosing in practice", body: `
        <p><b>a)</b> \"30 runners are timed before and after a training plan.\" A number, twice for the same people: <b>paired t</b>.</p>
        <p><b>b)</b> \"Do nurses in Edmonton and Calgary earn the same?\" A number, two separate groups: <b>two-sample t</b>.</p>
        <p><b>c)</b> \"Is favourite season related to age group?\" Two categories: <b>chi-square for independence</b>.</p>
        <p><b>d)</b> \"Estimate the percentage of students who vote.\" Yes or no, one group, estimate: <b>interval for a proportion</b>.</p>
        <p><b>e)</b> \"Do four fertilizers give the same mean yield?\" A number, four groups: <b>ANOVA</b>, which is where STAT 252 begins to be new.</p>` },
      guided: { q: "<p>t = 2.20 with df = 29, two-sided. In that row, 2.045 has a tail of 0.025 and 2.462 has 0.01. What can you say about p, and what do you decide at α = 0.05?</p>", steps: ["2.20 is between 2.045 and 2.462.", "So the one-sided p is between 0.01 and 0.025.", "Double both numbers."], ans: "0.02 &lt; p &lt; 0.05 (exactly 0.036). Reject H<sub>0</sub>." },
      checks: [
        { q: "20 twins: one twin gets coffee and the other gets tea, then their reaction time is measured. Which method?", opts: ["Two-sample t", "Chi-square", "Paired t", "z for proportions"], a: 2, why: "Each coffee value belongs with one particular tea value." },
        { q: "You compare the mean marks of 5 classes. Which method?", opts: ["ANOVA", "Ten t tests", "Chi-square", "Paired t"], a: 0, why: "A number and more than two groups. Many t tests give too many false alarms." },
        { q: "You need a 95% interval with df = 15. Which column of the t table?", opts: ["0.95", "0.05", "0.10", "0.025"], a: 3, why: "5% is left over, half in each tail." },
        { q: "ŷ = 12 − 3x. What happens to the predicted y when x goes up by 2?", opts: ["Goes up by 6", "Goes down by 6", "Goes down by 3", "Becomes 6"], a: 1, why: "−3 for each 1, so −6 for 2." },
      ],
      traps: ["Using a two-sample t test on paired data.", "Forgetting to double for a two-sided test.", "Using a t test when each person only said yes or no."],
      sheet: "Number + 1 group: one-sample t. Same people twice: paired. 2 groups: two-sample. 3+: ANOVA. Yes/no: z. Categories: chi-square. Two numbers: regression. t table columns = ONE tail.",
    },

    /* ---------- Topic 1 ---------- */
    {
      id: "s-design", ex: "t1", t: "Studies, cause and scope",
      vids: [
        ["Khan Academy: Types of studies", "https://www.youtube.com/watch?v=zmXBbHDUgY4", "5 min"],
        ["Khan Academy: Introduction to experiment design", "https://www.youtube.com/watch?v=DaBq0naj0YY", "10 min"],
        ["Khan Academy: Can causality be established from this study?", "https://www.youtube.com/watch?v=yWva9DtV0Rk", "4 min"],
      ],
      plain: "How the data were collected decides what you are allowed to say. <b>Randomly assigning</b> treatments lets you claim cause. <b>Randomly sampling</b> from a population lets you generalize to it. They are two separate questions.",
      sym: [
        ["Experiment", "The researcher decides who gets which treatment", "Can show cause, if assignment is random"],
        ["Observational study", "The researcher only records what already happened", "Can show association only"],
        ["Confounding variable", "Something tied to both the groups and the response, so its effect gets mixed in", "Why observational studies can't prove cause"],
        ["Experimental unit", "The thing that gets a treatment on its own", "Tells you the real sample size"],
      ], symTitle: "The words you need", symHead: ["Word", "What it means", "Why it matters"],
      deep: [{ title: "the two kinds of randomness", body: `
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th></th><th>Random assignment</th><th>No random assignment</th></tr></thead><tbody>
        <tr><td><b>Random sample</b></td><td>Cause, for the whole population</td><td>Association, for the whole population</td></tr>
        <tr><td><b>Not a random sample</b></td><td>Cause, only for units like these</td><td>Association, only for units like these</td></tr>
        </tbody></table></div>
        <p>Assignment works because it spreads every other difference (age, health, motivation) across the groups by chance. No group is favoured, even on things nobody measured.</p>` }],
      shown: { title: "coffee and exam marks", body: `
        <p>A researcher surveys a random sample of 200 students at one university. Coffee drinkers average 4 marks higher (p = 0.01). What can you conclude?</p>
        <p><b>Assigned?</b> No. Students chose to drink coffee, so this is observational: <b>no cause claim</b>.</p>
        <p><b>Sampled?</b> Yes, at random from that university: <b>the association applies to all its students</b>.</p>
        <p><b>Possible confounder:</b> hours studied. Students who study longer may drink more coffee and also score higher.</p>` },
      qtypes: [{ title: "Can we conclude cause? To whom does it apply?", spot: "A study is described, then it asks about \"scope of inference\", \"cause\" or \"generalize\".",
        steps: ["Ask who decided the groups. Random assignment means cause is allowed.", "Ask how units were chosen. A random sample means you can generalize to that population.", "If there was no random assignment, name one confounder and link it to <b>both</b> the group and the response."],
        ex: { q: "60 volunteers are randomly split between a new app and a paper planner. The app group finishes more tasks (p = 0.02).", work: ["Groups were randomly assigned, so the app <b>caused</b> the improvement.", "Volunteers are not a random sample, so it applies only to people like these volunteers."], ans: "Cause: yes. Generalize to everyone: no." } }],
      guided: { q: "<p>Hospital records show that patients treated at Hospital A recover more slowly than at Hospital B. Does Hospital A give worse care?</p>", steps: ["Nobody assigned patients at random, so this is an observational study.", "Look for something linked to both the hospital and recovery. Hospital A might take the most severe cases.", "Severity affects recovery time too, so it is a confounder."], ans: "We can't say. The difference could come from how sick the patients were, not from the care." },
      checks: [
        { q: "What does random <b>assignment</b> let you do?", opts: ["Generalize to the population", "Make the sample larger", "Claim cause and effect", "Skip checking assumptions"], a: 2, why: "Assignment balances other variables across groups. Generalizing needs random sampling." },
        { q: "A confounding variable must be related to:", opts: ["Both the groups and the response", "Only the response", "Only the groups", "Neither"], a: 0, why: "If it is not tied to both, it can't explain the difference between groups." },
        { q: "Volunteers are randomly given a drug or a placebo and the drug works better. The best conclusion is:", opts: ["The drug works for everyone", "The drug is only associated with improvement", "Nothing, because they were volunteers", "The drug caused improvement in people like these volunteers"], a: 3, why: "Random assignment gives cause. No random sample means a limited population." },
      ],
      traps: ["Mixing up random sampling and random assignment. This is the most common mistake here.", "Naming a confounder without saying how it links to <b>both</b> variables.", "Thinking a small p-value or a big sample fixes an observational study. It doesn't."],
      sheet: "Random ASSIGNMENT -> cause. Random SAMPLE -> generalize. Confounder: linked to both group and response.",
    },
    {
      id: "s-blocks", ex: "t1", t: "Building a good experiment",
      vids: [
        ["Simple Learning Pro: Types of Experimental Designs (3.3)", "https://www.youtube.com/watch?v=10ikXret7Lk", "7 min"],
        ["Khan Academy: Matched pairs experiment design", "https://www.youtube.com/watch?v=UEFBGewP2ik", "6 min"],
        ["CrashCourse: Controlled Experiments: Crash Course Statistics #9", "https://www.youtube.com/watch?v=kkBDa-ICvyY", "12 min"],
      ],
      plain: "A good experiment makes the treatment effect easy to see. You <b>control</b> what you can, <b>block</b> on what you can't control but can measure, <b>randomize</b> the rest, and <b>replicate</b> so you can judge the noise.",
      sym: [
        ["Factor", "The variable you change on purpose", "Fertilizer"],
        ["Level", "One setting of the factor", "None, low, high"],
        ["Treatment", "What a unit actually gets", "Low fertilizer"],
        ["Block", "A group of similar units", "One field"],
        ["Replication", "Several units per treatment", "5 plots each"],
      ], symTitle: "The words you need", symHead: ["Word", "What it means", "Example"],
      learn: ["<b>Completely randomized design:</b> all units are assigned to treatments purely at random.", "<b>Randomized block design:</b> sort units into similar groups first, then randomize <b>inside</b> each block.", "<b>Matched pairs:</b> a block design with blocks of size 2, or the same person measured twice.", "Blocking removes the differences between blocks from the noise, so real effects are easier to detect."],
      shown: { title: "which design is it?", body: `
        <p>Three running shoes are tested. Each of 12 runners tries all three, in a random order.</p>
        <p>Runners differ a lot in speed, so each <b>runner is a block</b>. Every treatment appears once in each block: a <b>randomized block design</b>. The random order stops tiredness from favouring one shoe.</p>` },
      guided: { q: "<p>You want to compare 2 teaching methods using 40 students, 20 in first year and 20 in fourth year. How would you block, and why?</p>", steps: ["Year of study probably affects marks, and you can see it before you start. That makes it a good block.", "Within first year, randomly put 10 students in each method.", "Do the same within fourth year."], ans: "Block by year, then randomize within each year. Year differences can't then be mistaken for a method effect." },
      checks: [
        { q: "Why use blocks?", opts: ["To avoid randomizing", "To remove a known source of variation", "To use fewer treatments", "To make the study observational"], a: 1, why: "You still randomize, but inside each block." },
        { q: "Each of 20 people rates two phones, in random order. This is:", opts: ["Two independent samples", "An observational study", "A completely randomized design", "Matched pairs"], a: 3, why: "The same person gives both ratings, so the ratings come in pairs." },
        { q: "One tank of 50 fish gets food A and another tank of 50 gets food B. How many experimental units per treatment?", opts: ["1", "50", "100", "2"], a: 0, why: "The food was given to a whole tank, so the tank is the unit. There is no real replication." },
      ],
      traps: ["Counting measurements instead of experimental units (the fish tank problem).", "Randomizing first and blocking after. Form the blocks first."],
      sheet: "Control, block, randomize, replicate. Randomize INSIDE blocks. Unit = what gets the treatment on its own.",
    },

    /* ---------- Topic 2 ---------- */
    {
      id: "s-onet", ex: "t2", t: "One mean: tests and intervals",
      vids: [
        ["jbstatistics: t Tests for One Mean: Introduction", "https://www.youtube.com/watch?v=T9nI6vhTU1Y", "14 min"],
        ["jbstatistics: t Tests for One Mean: An Example", "https://www.youtube.com/watch?v=kQ4xcx6N0o4", "10 min"],
        ["StatQuest: p-values: What they are and how to interpret them", "https://www.youtube.com/watch?v=vemZtEM63GY", "11 min"],
        ["jbstatistics: Type I Errors, Type II Errors, and the Power of the Test", "https://www.youtube.com/watch?v=7mE-K_w1v90", "8 min"],
      ],
      plain: "Every t procedure asks the same thing: <b>how many standard errors is my estimate from the claimed value?</b> Far away means the claim looks wrong. Learn this one well, because the rest of the course reuses it.",
      sym: [
        ["μ", "The true population mean, which you never see", "Goes in the hypotheses"],
        ["x̄", "The sample mean", "Your estimate"],
        ["s", "The sample standard deviation: how spread out the <b>data</b> are", "In the SE"],
        ["SE", "The standard error: how much the <b>estimate</b> varies from sample to sample", "Bottom of t"],
        ["df", "Degrees of freedom", "Picks the row of the t table"],
      ], symHead: ["Symbol", "What it means", "Where it goes"],
      formulas: [
        { f: "t = (x̄ − μ<sub>0</sub>) / (s/√n)", say: "estimate minus claim, over standard error", name: "One-sample t", letters: "μ<sub>0</sub> is the claimed value; df = n − 1", use: "One group compared with a fixed number" },
        { f: "x̄ ± t* · s/√n", say: "estimate plus or minus a margin", name: "Confidence interval for μ", letters: "t* comes from the t table with df = n − 1", use: "Asked to estimate, or \"how big\"" },
      ],
      deep: [
        { title: "what a p-value is", body: "<p>The p-value is the chance of getting a result <b>at least this extreme if H<sub>0</sub> were true</b>. Small means the data would be surprising under H<sub>0</sub>, so you doubt H<sub>0</sub>.</p><p>It is <b>not</b> the chance that H<sub>0</sub> is true.</p>" },
        { title: "the two mistakes", body: "<p><b>Type I error:</b> you reject H<sub>0</sub> but it was true (false alarm). Its chance is α.</p><p><b>Type II error:</b> you fail to reject H<sub>0</sub> but it was false (missed it). Its chance is β.</p><p><b>Power</b> = 1 − β, the chance of catching a real effect. A bigger sample, a bigger true effect, less noise or a larger α all raise it.</p>" },
      ],
      shown: { title: "do students sleep 7 hours?", body: `
        <p>n = 25 students, x̄ = 6.6 h, s = 1.2 h. Test whether the mean differs from 7, at α = 0.05.</p>
        <p><b>1. Hypotheses.</b> H<sub>0</sub>: μ = 7. H<sub>a</sub>: μ ≠ 7, where μ is the mean sleep of all students.</p>
        <p><b>2. SE</b> = 1.2/√25 = 0.24</p>
        <p><b>3. t</b> = (6.6 − 7)/0.24 = <b>−1.67</b>, df = 24</p>
        <p><b>4. p-value</b> (two-sided) = 0.109</p>
        <p><b>5. Conclusion.</b> 0.109 &gt; 0.05, so we fail to reject H<sub>0</sub>. There is not enough evidence that mean sleep differs from 7 hours.</p>
        <p><b>95% CI:</b> 6.6 ± 2.064(0.24) = <b>(6.10, 7.10)</b>. It contains 7, which agrees with the test.</p>` },
      qtypes: [{ title: "Get a p-value range from the t table", spot: "No software output is given, just a t table.",
        steps: ["Go to the row for your df.", "Find the two table values that your |t| falls between.", "Read their tail areas. That is the one-sided p-value range.", "Double both numbers for a two-sided test."],
        ex: { q: "t = −1.67, df = 24, two-sided.", work: ["In row 24, 1.318 has tail 0.10 and 1.711 has tail 0.05.", "1.67 is between them, so the one-sided p is between 0.05 and 0.10.", "Double it: between 0.10 and 0.20."], ans: "0.10 &lt; p &lt; 0.20, so do not reject at 0.05." } }],
      guided: { q: "<p>A battery claims a 48-hour life. For n = 16, x̄ = 52 and s = 8. Is the true mean <b>greater</b> than 48? Use α = 0.05.</p>", steps: ["H<sub>0</sub>: μ = 48, H<sub>a</sub>: μ &gt; 48.", "SE = 8/√16 = 2.", "t = (52 − 48)/2 = 2.00, with df = 15.", "The one-sided p-value is 0.032."], ans: "0.032 &lt; 0.05, so reject H<sub>0</sub>. There is evidence the mean life is greater than 48 hours." },
      checks: [
        { q: "A p-value of 0.03 means:", opts: ["There is a 3% chance H<sub>0</sub> is true", "If H<sub>0</sub> were true, results this extreme would happen about 3% of the time", "There is a 97% chance H<sub>a</sub> is true", "The effect is large"], a: 1, why: "A p-value is worked out assuming H<sub>0</sub> is true. It says nothing about the size of the effect." },
        { q: "A 95% CI for μ is (12, 18). What happens when you test H<sub>0</sub>: μ = 11 (two-sided, α = 0.05)?", opts: ["Fail to reject H<sub>0</sub>", "You can't tell", "Accept H<sub>0</sub>", "Reject H<sub>0</sub>"], a: 3, why: "11 is outside the 95% interval, so the matching two-sided test rejects it." },
        { q: "s = 10 and n = 100. What is the SE of x̄?", opts: ["1", "10", "0.1", "100"], a: 0, why: "10/√100 = 1." },
        { q: "Which one raises power?", opts: ["A smaller sample", "A smaller α", "A larger sample", "More spread in the data"], a: 2, why: "A larger n shrinks the SE, so real effects stand out." },
      ],
      traps: ["Writing \"accept H<sub>0</sub>\". Say \"fail to reject\" or \"not enough evidence\".", "Using x̄ in the hypotheses. Hypotheses are about μ.", "Using s where you need SE. Divide by √n.", "Ending with \"reject H<sub>0</sub>\" and no sentence about the actual problem.", "Saying \"95% chance μ is in this interval\". Say \"we are 95% confident\"."],
      sheet: "t = (estimate - claim)/SE. CI = estimate +/- t* SE. One mean: SE = s/sqrt(n), df = n-1. p small -> reject.",
    },
    {
      id: "s-paired", ex: "t2", t: "Paired data",
      vids: [
        ["jbstatistics: An Introduction to Paired-Difference Procedures", "https://www.youtube.com/watch?v=tZZt8f8URKg", "9 min"],
        ["jbstatistics: An Example of a Paired-Difference t Test and Confidence Interval", "https://www.youtube.com/watch?v=upc4zN_-YFM", "12 min"],
      ],
      plain: "If two measurements belong together (before and after, twins, left and right), <b>subtract first</b>. You then have one column of differences, and it is just a one-sample t test.",
      formulas: [
        { f: "t = d̄ / (s<sub>d</sub>/√n)", say: "mean difference over its standard error", name: "Paired t", letters: "n is the number of <b>pairs</b>; df = n − 1", use: "Each value in one group has a natural partner in the other" },
        { f: "d̄ ± t* · s<sub>d</sub>/√n", name: "Confidence interval for μ<sub>d</sub>", letters: "s<sub>d</sub> is the SD of the differences", use: "Estimating the mean change" },
      ],
      shown: { title: "a study-skills workshop", body: `
        <p>8 students write a quiz before and after a workshop. The differences (after − before) are 3, 5, −1, 4, 2, 6, 0, 5.</p>
        <p><b>1.</b> H<sub>0</sub>: μ<sub>d</sub> = 0, H<sub>a</sub>: μ<sub>d</sub> ≠ 0, where d = after − before.</p>
        <p><b>2.</b> d̄ = 24/8 = 3 and s<sub>d</sub> = √(44/7) = 2.507</p>
        <p><b>3.</b> SE = 2.507/√8 = 0.886</p>
        <p><b>4.</b> t = 3/0.886 = <b>3.38</b>, df = 7, p = 0.012</p>
        <p><b>5.</b> Reject H<sub>0</sub> at 0.05: there is evidence that mean scores changed, and the sample shows an increase.</p>
        <p><b>95% CI:</b> 3 ± 2.365(0.886) = <b>(0.90, 5.10)</b> marks.</p>
        <p>This is only a before/after study with no control group. Something else, like quiz practice, could explain the gain.</p>` },
      qtypes: [{ title: "Paired or two independent samples?", spot: "There are two columns of numbers and you must pick a test.",
        steps: ["Ask: if I shuffled one column, would I lose information?", "Yes: the rows belong together, so it is <b>paired</b>.", "No: the groups are separate, so it is <b>two-sample</b>. Different group sizes always mean two-sample."],
        ex: { q: "Tire wear is measured on 10 cars, each with brand A on one side and brand B on the other.", work: ["Both values in a row come from the same car.", "Shuffling a column would mix up the cars."], ans: "Paired, with n = 10 and df = 9." } }],
      guided: { q: "<p>Six people time a task with two keyboards. The differences (old − new) are 4, 1, 3, 0, 2, 2. Is there a mean difference? Use α = 0.05.</p>", steps: ["d̄ = 12/6 = 2.", "The squared deviations add to 10, so s<sub>d</sub> = √(10/5) = 1.414.", "SE = 1.414/√6 = 0.577.", "t = 2/0.577 = 3.46, df = 5, p = 0.018."], ans: "Reject H<sub>0</sub>. There is evidence of a difference, with the new keyboard faster by about 2 on average. 95% CI: (0.52, 3.48)." },
      checks: [
        { q: "20 patients are measured before and after treatment. What is df?", opts: ["38", "39", "19", "20"], a: 2, why: "There are 20 pairs, so df = 20 − 1 = 19." },
        { q: "What must be roughly normal for a paired t test?", opts: ["The differences", "Each group separately", "The population of subjects", "Nothing, ever"], a: 0, why: "The test runs on the differences, so only they need checking." },
        { q: "Why does pairing usually help?", opts: ["It doubles the sample size", "It removes the need for randomness", "It gives more degrees of freedom", "It removes person-to-person variation"], a: 3, why: "Each person is their own comparison. You actually have fewer df, but much less noise." },
      ],
      traps: ["Using 2n instead of the number of pairs.", "Not saying which way you subtracted. The sign means nothing without it.", "Checking normality of the two columns instead of the differences."],
      sheet: "Paired: subtract first, then one-sample t on differences. n = PAIRS, df = n-1.",
    },
    {
      id: "s-twot", ex: "t2", t: "Two independent groups",
      vids: [
        ["jbstatistics: Pooled-Variance t Tests and Confidence Intervals: Introduction", "https://www.youtube.com/watch?v=NaZBdj0nCzQ", "11 min"],
        ["jbstatistics: Pooled-Variance t Tests and Confidence Intervals: An Example", "https://www.youtube.com/watch?v=Q526z1mz4Sc", "13 min"],
        ["jbstatistics: Welch (Unpooled Variance) t Tests and Confidence Intervals: Introduction", "https://www.youtube.com/watch?v=2-ecXltt2vI", "10 min"],
        ["jbstatistics: Pooled or Unpooled Variance t Tests and Confidence Intervals? (To Pool or not to Pool?)", "https://www.youtube.com/watch?v=7GXnzQ2CX58", "12 min"],
      ],
      plain: "Two separate groups, one question: do the population means differ? The only real choice is how you get the standard error. <b>Pool</b> the two spreads if they look alike, or use <b>Welch</b> if they don't.",
      formulas: [
        { f: "s<sub>p</sub>² = [(n<sub>1</sub>−1)s<sub>1</sub>² + (n<sub>2</sub>−1)s<sub>2</sub>²] / (n<sub>1</sub>+n<sub>2</sub>−2)", say: "weighted average of the two variances", name: "Pooled variance", use: "The two spreads are similar" },
        { f: "t = (x̄<sub>1</sub> − x̄<sub>2</sub>) / (s<sub>p</sub>√(1/n<sub>1</sub> + 1/n<sub>2</sub>))", name: "Pooled t", letters: "df = n<sub>1</sub> + n<sub>2</sub> − 2", use: "Equal variances are reasonable" },
        { f: "t = (x̄<sub>1</sub> − x̄<sub>2</sub>) / √(s<sub>1</sub>²/n<sub>1</sub> + s<sub>2</sub>²/n<sub>2</sub>)", name: "Welch (unpooled) t", letters: "df comes from software, or by hand use the smaller of n<sub>1</sub>−1 and n<sub>2</sub>−1", use: "The spreads are clearly different" },
      ],
      deep: [
        { title: "when to pool", body: "<p>A common rule: pooling is fine if the <b>larger SD is less than twice the smaller SD</b>. Courses differ on the exact rule, so use the one in your notes.</p><p>SPSS prints both versions, plus Levene's test. A <b>small</b> Levene p-value means the variances look unequal, so read the \"Equal variances not assumed\" row.</p>" },
        { title: "why the choice matters", body: "<p>Say n<sub>1</sub> = 15, s<sub>1</sub> = 12 and n<sub>2</sub> = 30, s<sub>2</sub> = 4, with a mean difference of 7. The SD ratio is 3, so don't pool.</p><p><b>Welch:</b> SE = √(144/15 + 16/30) = 3.18, t = 2.20, p = 0.043.<br><b>Pooled (wrong here):</b> SE = 2.40, t = 2.91, p = 0.006.</p><p>Pooling made the evidence look far stronger than it is, because the small group is the noisy one.</p>" },
      ],
      shown: { title: "two study methods", body: `
        <p>Method 1: n = 12, x̄ = 78, s = 8. Method 2: n = 10, x̄ = 71, s = 7.</p>
        <p><b>1.</b> SD ratio = 8/7 = 1.14, less than 2, so pool. H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub>, H<sub>a</sub>: μ<sub>1</sub> ≠ μ<sub>2</sub>.</p>
        <p><b>2.</b> s<sub>p</sub>² = [11(64) + 9(49)]/20 = 57.25, so s<sub>p</sub> = 7.57</p>
        <p><b>3.</b> SE = 7.57√(1/12 + 1/10) = 3.24</p>
        <p><b>4.</b> t = 7/3.24 = <b>2.16</b>, df = 20, p = 0.043</p>
        <p><b>5.</b> Reject H<sub>0</sub> at 0.05: there is evidence the mean marks differ.</p>
        <p><b>95% CI:</b> 7 ± 2.086(3.24) = <b>(0.24, 13.76)</b>. Method 1 is higher by somewhere between 0.2 and 13.8 marks.</p>` },
      qtypes: [{ title: "Read the SPSS two-sample table", spot: "An \"Independent Samples Test\" table with two rows.",
        steps: ["Look at Levene's test first (the first \"Sig.\" column).", "Levene p above 0.05: use the \"Equal variances assumed\" row. Otherwise use the \"not assumed\" row.", "Read t, df and the two-sided p from that row.", "For a one-sided test, halve p if the difference is in the direction of H<sub>a</sub>."],
        ex: { q: "Levene Sig. = 0.002. Assumed row: p = 0.006. Not assumed row: p = 0.043. H<sub>a</sub> is two-sided.", work: ["0.002 is small, so the variances look unequal.", "Use the \"not assumed\" row."], ans: "p = 0.043" } }],
      guided: { q: "<p>Group 1: n = 10, x̄ = 24, s = 4. Group 2: n = 10, x̄ = 20, s = 5. Test for a difference at α = 0.05.</p>", steps: ["SD ratio = 5/4 = 1.25, so pool.", "s<sub>p</sub>² = [9(16) + 9(25)]/18 = 20.5, so s<sub>p</sub> = 4.53.", "SE = 4.53√(1/10 + 1/10) = 2.02.", "t = 4/2.02 = 1.98, df = 18, p = 0.064."], ans: "Fail to reject H<sub>0</sub>. There is not enough evidence of a difference. The 95% CI (−0.25, 8.25) includes 0, which agrees." },
      checks: [
        { q: "Two independent groups with n<sub>1</sub> = 14 and n<sub>2</sub> = 11. What is df for the pooled test?", opts: ["25", "23", "24", "10"], a: 1, why: "14 + 11 − 2 = 23." },
        { q: "A 95% CI for μ<sub>1</sub> − μ<sub>2</sub> is (−3, −1). This suggests:", opts: ["μ<sub>1</sub> is smaller than μ<sub>2</sub>", "No difference", "μ<sub>1</sub> is larger than μ<sub>2</sub>", "The interval is wrong because it is negative"], a: 0, why: "Every plausible difference is negative, so group 1's mean is lower." },
        { q: "s<sub>1</sub> = 15 and s<sub>2</sub> = 5 with unequal group sizes. Best choice:", opts: ["Paired t", "Pooled t", "One-sample t", "Welch t"], a: 3, why: "The SD ratio is 3, so equal variances are not reasonable." },
      ],
      traps: ["Averaging the two SDs to get s<sub>p</sub>. You average <b>variances</b>, weighted by df.", "Reading the wrong SPSS row.", "Using Levene's p-value as the answer to the question about means."],
      sheet: "Pooled: sp^2 = [(n1-1)s1^2+(n2-1)s2^2]/(n1+n2-2), SE = sp*sqrt(1/n1+1/n2), df = n1+n2-2. Welch: SE = sqrt(s1^2/n1+s2^2/n2).",
    },
    {
      id: "s-assume", ex: "t2", t: "Checking assumptions and fixing problems",
      vids: [
        ["jbstatistics: t Tests for One Mean: Investigating the Normality Assumption", "https://www.youtube.com/watch?v=U1O4ZFKKD1k", "8 min"],
        ["StatQuest: Quantile-Quantile Plots (QQ plots), Clearly Explained", "https://www.youtube.com/watch?v=okjYjClSjOg", "7 min"],
        ["Quantitative Analysis Institute: Why Log Transformations for Parametric", "https://www.youtube.com/watch?v=LCDiQxB5S84", "10 min"],
      ],
      plain: "A t test is only as good as its assumptions. Some hardly matter with enough data (normality). One matters a great deal and no formula can repair it afterwards (<b>independence</b>).",
      sym: [
        ["Independence", "One value tells you nothing about another", "Think about how the data were collected"],
        ["Normality", "The populations (or differences) are roughly normal", "Histogram, Q–Q plot. Matters less as n grows"],
        ["Equal variance", "Pooled methods only", "SD ratio, side-by-side boxplots, Levene"],
        ["No big outliers", "Means and SDs get dragged by them", "Boxplot"],
      ], symTitle: "What to check", symHead: ["Assumption", "What it means", "How to check"],
      deep: [
        { title: "log transformations", body: "<p><i>Check whether your notes cover this.</i></p><p>If the data are right-skewed and the group with the bigger mean also has the bigger spread, taking logs often fixes both problems. Run the t test on the logs, then convert back:</p><p><b>e<sup>(difference of log means)</sup> = the ratio of the medians.</b></p><p>Example: the difference in natural logs is 0.405, with 95% CI (0.10, 0.71). Then e<sup>0.405</sup> = 1.50. The median of group 1 is about 1.5 times the median of group 2, with a 95% CI from 1.11 to 2.03 times.</p>" },
        { title: "outliers, step by step", body: "<p><b>1.</b> Check for a typing or measurement error, and fix it if so. <b>2.</b> Otherwise run the analysis with and without the point. <b>3.</b> If the conclusion is the same, keep it. If it changes, report both.</p><p>Never drop a point just because it is inconvenient.</p>" },
      ],
      learn: ["In a normal Q–Q plot, points close to a straight line mean roughly normal. A steady curve means skew.", "With large samples, the central limit theorem protects the t test from non-normal data.", "With small samples, strong skew or outliers are a real problem. Transform, or use a rank-based (nonparametric) test if your course covers one."],
      shown: { title: "judging a data set", body: `
        <p>Incomes in two cities, n = 15 each. Both boxplots have a long upper tail. SDs are $9,000 and $31,000, and the higher-income city has the larger SD.</p>
        <p><b>Normality:</b> doubtful, skewed with small samples. <b>Equal variance:</b> no, the ratio is 3.4. <b>Pattern:</b> spread grows with the mean.</p>
        <p><b>Best move:</b> take logs, recheck the plots, then run the t test on the logs and report a ratio of medians.</p>` },
      guided: { q: "<p>On the natural-log scale, treatment minus control is 0.693. Interpret it on the original scale.</p>", steps: ["Undo the log: e<sup>0.693</sup> ≈ 2.00.", "A difference of logs becomes a <b>ratio</b>, not a difference."], ans: "The median under treatment is about 2 times the median under control." },
      checks: [
        { q: "Which violation is the most serious?", opts: ["Slight skew with n = 80", "SDs of 5 and 6", "A Q–Q plot that isn't perfectly straight", "Measurements that depend on each other"], a: 3, why: "Dependence makes the SE wrong, and more data doesn't fix it." },
        { q: "The difference of means on the natural-log scale is 0. The ratio of medians is:", opts: ["0", "1", "e", "You can't tell"], a: 1, why: "e<sup>0</sup> = 1, meaning no difference." },
        { q: "You find an outlier that is not an error. You should:", opts: ["Delete it", "Replace it with the mean", "Analyze with and without it", "Ignore it silently"], a: 2, why: "This shows whether the conclusion depends on that single point." },
      ],
      traps: ["Saying \"the data are normal\". Say the plot shows no strong evidence against normality.", "Reading a back-transformed difference as a difference. It is a ratio.", "Forgetting independence because it has no plot. Discuss how the data were collected."],
      sheet: "Check: independence (design), normality (Q-Q), equal var (SD ratio < 2), outliers. Logs: e^(diff) = ratio of medians.",
    },

    /* ---------- Topic 3 ---------- */
    {
      id: "s-anova", ex: "t3", t: "One-way ANOVA",
      vids: [
        ["jbstatistics: Introduction to One-Way ANOVA", "https://www.youtube.com/watch?v=QUQ6YppWCeg", "6 min"],
        ["jbstatistics: One-Way ANOVA: The Formulas", "https://www.youtube.com/watch?v=fFnOD7KBSbw", "9 min"],
        ["jbstatistics: A One-Way ANOVA Example", "https://www.youtube.com/watch?v=WUoVftXvjiQ", "5 min"],
      ],
      plain: "ANOVA compares three or more means in one test. It asks: <b>are the group means further apart than you'd expect from the noise inside the groups?</b>",
      sym: [
        ["I", "The number of groups", "df between"],
        ["N", "The total number of observations", "df within"],
        ["SSB", "Between-group variation: group means vs the overall mean", "The signal"],
        ["SSW", "Within-group variation, also called error or residual (SSE)", "The noise"],
        ["MS", "Mean square: SS divided by its df", "Makes the two comparable"],
      ], symHead: ["Symbol", "What it means", "Role"],
      formulas: [
        { f: "F = MSB / MSW", say: "signal over noise", name: "F statistic", letters: "df = (I − 1, N − I)", use: "H<sub>0</sub>: all the means are equal" },
        { f: "SSB = Σ n<sub>i</sub>(x̄<sub>i</sub> − x̄)²", name: "Between sum of squares", letters: "x̄ is the overall mean", use: "Given group means and sizes" },
        { f: "SSW = Σ (n<sub>i</sub> − 1)s<sub>i</sub>²", name: "Within sum of squares", use: "Given group SDs" },
        { f: "s<sub>p</sub> = √MSW", name: "Pooled SD", use: "Every follow-up comparison after ANOVA" },
      ],
      figs: [{ title: "same means, different noise", svg: `<svg viewBox="0 0 640 170" role="img" aria-label="Left: three tight groups with clearly different means give a large F. Right: the same means with wide overlapping spread give a small F.">
        <text x="150" y="16" text-anchor="middle" class="t">Little noise inside: large F</text><text x="490" y="16" text-anchor="middle" class="t">Lots of noise inside: small F</text>
        <g stroke-width="10" stroke-linecap="round" opacity=".55"><path d="M60 118v14" stroke="var(--blue)"/><path d="M150 78v14" stroke="var(--green)"/><path d="M240 43v14" stroke="var(--amber)"/>
        <path d="M400 75v82" stroke="var(--blue)"/><path d="M490 44v82" stroke="var(--green)"/><path d="M580 32v82" stroke="var(--amber)"/></g>
        <g fill="var(--fg)"><circle cx="60" cy="125" r="4"/><circle cx="150" cy="85" r="4"/><circle cx="240" cy="50" r="4"/><circle cx="400" cy="125" r="4"/><circle cx="490" cy="85" r="4"/><circle cx="580" cy="50" r="4"/></g>
        <path d="M320 26v136" stroke="var(--line)"/></svg>`, cap: "Dots are group means and bars are the spread of the data. The means are identical on both sides. Only the noise changed." }],
      shown: { title: "three fertilizers, from raw data", body: `
        <p>A: 10, 12, 11, 13, 14 (mean 12). B: 15, 17, 16, 14, 18 (mean 16). C: 11, 13, 12, 14, 10 (mean 12). Overall mean 13.33.</p>
        <p><b>1.</b> H<sub>0</sub>: μ<sub>A</sub> = μ<sub>B</sub> = μ<sub>C</sub>. H<sub>a</sub>: at least one mean is different.</p>
        <p><b>2.</b> SSB = 5(12 − 13.33)² + 5(16 − 13.33)² + 5(12 − 13.33)² = 53.33</p>
        <p><b>3.</b> SSW = 10 + 10 + 10 = 30</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Source</th><th>SS</th><th>df</th><th>MS</th><th>F</th><th>p</th></tr></thead><tbody>
        <tr><td>Between</td><td>53.33</td><td>2</td><td>26.67</td><td><b>10.67</b></td><td>0.002</td></tr>
        <tr><td>Within</td><td>30.00</td><td>12</td><td>2.50</td><td></td><td></td></tr>
        <tr><td>Total</td><td>83.33</td><td>14</td><td></td><td></td><td></td></tr></tbody></table></div>
        <p><b>4.</b> p = 0.002, so reject H<sub>0</sub>: there is strong evidence that at least one mean yield differs. ANOVA alone doesn't say <b>which</b> one.</p>` },
      qtypes: [{ title: "Fill in a missing ANOVA table", spot: "A table with blanks. This is a very common question.",
        steps: ["df: between = I − 1, within = N − I, total = N − 1.", "SS: between + within = total.", "MS = SS/df on each row.", "F = MSB/MSW, then the p-value from the F table with (I − 1, N − I)."],
        ex: { q: "I = 4 groups, N = 24, SS total = 250, SS between = 90.", work: ["df = 3, 20 and 23.", "SSW = 250 − 90 = 160.", "MSB = 90/3 = 30 and MSW = 160/20 = 8.", "F = 30/8 = 3.75."], ans: "F = 3.75 with df (3, 20), p = 0.028. Reject H<sub>0</sub> at 0.05." } }],
      guided: { q: "<p>Five groups with 6 in each. MSB = 45 and SSW = 375. Find F and its df.</p>", steps: ["N = 5 × 6 = 30.", "df between = 5 − 1 = 4, df within = 30 − 5 = 25.", "MSW = 375/25 = 15."], ans: "F = 45/15 = 3.0 with df (4, 25)." },
      checks: [
        { q: "The alternative hypothesis in one-way ANOVA is:", opts: ["All the means are different", "At least one mean is different", "All the means are equal", "The variances are different"], a: 1, why: "Rejecting H<sub>0</sub> only says they are not all the same." },
        { q: "3 groups with 10 in each. What are the df for F?", opts: ["(3, 30)", "(2, 29)", "(3, 27)", "(2, 27)"], a: 3, why: "I − 1 = 2 and N − I = 30 − 3 = 27." },
        { q: "If H<sub>0</sub> is true, F should be close to:", opts: ["1", "0", "The number of groups", "−1"], a: 0, why: "Then both mean squares estimate the same noise." },
        { q: "MSW = 16. What is the pooled SD?", opts: ["256", "8", "4", "16"], a: 2, why: "√16 = 4." },
      ],
      traps: ["Writing H<sub>a</sub> as μ<sub>1</sub> ≠ μ<sub>2</sub> ≠ μ<sub>3</sub>. Write \"at least one mean differs\".", "Swapping the two df. Between goes first.", "Saying which group is best straight from the F test. You need a follow-up."],
      sheet: "F = MSB/MSW, df (I-1, N-I). SSB+SSW = SST. MS = SS/df. sp = sqrt(MSW). Ha: at least one mean differs.",
    },
    {
      id: "s-anova-check", ex: "t3", t: "Checking an ANOVA",
      vids: [
        ["numiqo: Levene's test [Test for variance equality]", "https://www.youtube.com/watch?v=x51GDTiPIfI", "4 min"],
        ["Blue Lion Training Academy: ANOVA residual analysis", "https://www.youtube.com/watch?v=XB0JTO5JhWY", "4 min"],
      ],
      plain: "ANOVA needs the same things as the pooled t test: independent observations, roughly normal groups and equal spread. You check them mostly with the <b>residuals</b>, which are what's left after removing each group's mean.",
      formulas: [{ f: "residual = x − x̄<sub>i</sub>", say: "observation minus its own group mean", name: "Residual", use: "Building the plots that check the model" }],
      sym: [
        ["Residuals vs group means", "Equal height everywhere", "A funnel: spread grows with the mean"],
        ["Q–Q plot of residuals", "Points near the line", "A curve (skew) or stray ends (outliers)"],
        ["SDs by group", "Largest less than about 2 × smallest", "Ratio well above 2"],
        ["Levene's test", "Large p-value", "Small p-value: spreads differ"],
      ], symTitle: "What each check should look like", symHead: ["Check", "Good", "Bad"],
      learn: ["Unequal spread hurts most when group sizes are also unequal.", "A funnel shape is the classic sign to try a log transformation.", "If assumptions fail badly, a rank-based test (Kruskal–Wallis) is the usual backup, if your course covers it."],
      shown: { title: "is the equal-spread assumption fine?", body: `
        <p>Four groups with SDs of 3.1, 4.0, 3.6 and 5.2, each with n = 12.</p>
        <p>Largest/smallest = 5.2/3.1 = 1.68, which is less than 2, and the groups are equal in size. <b>Equal variance is reasonable.</b></p>` },
      guided: { q: "<p>Group means are 10, 20 and 40, with SDs 2, 4 and 8. What do you notice, and what would you do?</p>", steps: ["SD ratio = 8/2 = 4, so equal variance fails.", "The SD is always 20% of the mean, so spread grows in step with the mean."], ans: "Take logs. When the SD is proportional to the mean, logs even out the spread. Then recheck the plots and run the ANOVA on the logs." },
      checks: [
        { q: "An observation is 17 and its group mean is 14. The residual is:", opts: ["−3", "31", "3", "14"], a: 2, why: "Residual = observed − group mean = 3." },
        { q: "Levene's test gives p = 0.40. This means:", opts: ["The means are equal", "There is no strong evidence that the variances differ", "The variances are proven equal", "ANOVA is not allowed"], a: 1, why: "Levene is about variances, and a large p-value never proves equality." },
        { q: "The residual plot is a funnel that opens to the right. What is violated?", opts: ["Equal variance", "Independence", "Random sampling", "Nothing"], a: 0, why: "Spread is increasing with the mean." },
      ],
      traps: ["Using Levene's p-value to talk about means.", "Checking normality on all the raw data at once. Different group means can make good data look odd, so use residuals."],
      sheet: "Residual = x - group mean. Funnel -> unequal variance -> try logs. SD ratio < 2 OK.",
    },
    {
      id: "s-multi", ex: "t3", t: "Which means differ? Multiple comparisons",
      vids: [
        ["jbstatistics: One-Way ANOVA: LSD confidence intervals", "https://www.youtube.com/watch?v=kO8t_q-AXHE", "9 min"],
        ["TileStats: Post hoc test | Bonferroni - explained", "https://www.youtube.com/watch?v=4_V2m41vpZw", "9 min"],
        ["Pat Obi: Tukey Method - One-Way ANOVA", "https://www.youtube.com/watch?v=zQr190cacC0", "8 min"],
      ],
      plain: "After a significant F you want to know which groups differ. But if you run many tests at 5% each, false alarms pile up. Multiple-comparison methods <b>widen every interval</b> to keep the overall error rate at 5%.",
      sym: [
        ["3 groups", "3 comparisons", "14%"],
        ["4 groups", "6 comparisons", "26%"],
        ["5 groups", "10 comparisons", "40%"],
      ], symTitle: "Chance of at least one false alarm at 5% each (treating tests as independent)", symHead: ["Groups", "Pairs", "Chance"],
      formulas: [
        { f: "c = I(I − 1)/2", name: "Number of pairs", use: "First step of any all-pairs question" },
        { f: "SE = s<sub>p</sub>√(1/n<sub>i</sub> + 1/n<sub>j</sub>)", name: "SE of a difference after ANOVA", letters: "s<sub>p</sub> = √MSW, df = N − I", use: "Always use MSW from <b>all</b> the groups" },
        { f: "(x̄<sub>i</sub> − x̄<sub>j</sub>) ± t<sub>α/(2c)</sub> · SE", say: "split alpha across all the comparisons", name: "Bonferroni interval", use: "A few planned comparisons" },
      ],
      deep: [{ title: "choosing a method", body: `<div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Method</th><th>Protects overall error?</th><th>Use it when</th></tr></thead><tbody>
        <tr><td><b>LSD</b> (plain t)</td><td>No</td><td>A single comparison planned in advance</td></tr>
        <tr><td><b>Bonferroni</b></td><td>Yes, a bit too cautious</td><td>A small number of planned comparisons</td></tr>
        <tr><td><b>Tukey</b></td><td>Yes</td><td>All pairs. Narrower than Bonferroni there</td></tr></tbody></table></div>
        <p>In SPSS these are in the \"Multiple Comparisons\" table. Its Bonferroni p-values are <b>already adjusted</b>, so compare them straight to 0.05.</p>` }],
      shown: { title: "the fertilizers again", body: `
        <p>Means: A = 12, B = 16, C = 12. n = 5 each, MSW = 2.5, df = 12. Use Bonferroni at 95% overall.</p>
        <p><b>1.</b> c = 3(2)/2 = 3 pairs</p>
        <p><b>2.</b> SE = √2.5 · √(1/5 + 1/5) = 1.00</p>
        <p><b>3.</b> t with tail 0.05/6 = 0.0083 and df = 12 is 2.78 (plain LSD would use 2.18)</p>
        <p><b>4.</b> B − A: 4 ± 2.78 = <b>(1.22, 6.78)</b>. B − C is the same. A − C: 0 ± 2.78 = (−2.78, 2.78).</p>
        <p><b>5.</b> B has a higher mean yield than A and C. A and C don't differ significantly.</p>` },
      qtypes: [{ title: "Group the means with one margin", spot: "Equal group sizes, and you need to say which pairs differ.",
        steps: ["Work out the margin once: critical value × SE.", "Put the means in order.", "Any two means further apart than the margin are significantly different.", "Describe the groups in a sentence."],
        ex: { q: "Means 20, 22, 25, 27, 30 with n = 6 each, MSW = 12, df = 25. Bonferroni t* = 3.078.", work: ["SE = √12 · √(2/6) = 2.", "Margin = 3.078 × 2 = 6.16.", "Differences above 6.16: 30 − 20 = 10, 30 − 22 = 8 and 27 − 20 = 7."], ans: "3 pairs differ: 30 vs 20, 30 vs 22 and 27 vs 20." } }],
      guided: { q: "<p>Same five groups, but with plain LSD (t* = 2.060). How many pairs are significant now, and why is that a worry?</p>", steps: ["Margin = 2.060 × 2 = 4.12.", "The pairs that are 5 apart now count too: 25 vs 20, 27 vs 22 and 30 vs 25.", "That makes 3 + 3 = 6 pairs."], ans: "6 pairs instead of 3. With 10 unprotected comparisons, some of those could easily be false alarms." },
      checks: [
        { q: "How many pairwise comparisons are there with 6 groups?", opts: ["6", "12", "30", "15"], a: 3, why: "6 × 5/2 = 15." },
        { q: "Compared with LSD, Bonferroni intervals are:", opts: ["Narrower", "Wider", "The same", "Centred somewhere else"], a: 1, why: "Same centre, larger critical value." },
        { q: "You compare only groups 1 and 2 after an ANOVA with 4 groups. Which SD do you use?", opts: ["√MSW from all 4 groups", "s from group 1", "The pooled SD of groups 1 and 2", "√MSB"], a: 0, why: "All the groups help estimate the common noise, which gives more df." },
        { q: "SPSS shows a Bonferroni p-value of 0.03 for one pair, with 6 pairs in total. At overall α = 0.05:", opts: ["Not significant, since 0.03 > 0.05/6", "You can't tell", "Significant, since SPSS already adjusted it", "Multiply it by 6 first"], a: 2, why: "SPSS has already multiplied it by the number of comparisons. Don't adjust twice." },
      ],
      traps: ["Dividing by c but forgetting the 2. Each interval is two-sided, so the tail is α/(2c).", "Adjusting SPSS's Bonferroni p-values a second time.", "Saying two means \"are equal\" because they aren't significantly different."],
      sheet: "Pairs c = I(I-1)/2. SE = sqrt(MSW(1/ni+1/nj)), df = N-I. Bonferroni tail = a/(2c). All pairs -> Tukey.",
    },
    {
      id: "s-contrast", ex: "t3", t: "Contrasts",
      vids: [
        ["The University of Georgia Online Learning: Contrast Tests in ANOVA", "https://www.youtube.com/watch?v=VC29q7pQOtw", "10 min"],
        ["statguy69: ANOVA 6 Linear Contrasts", "https://www.youtube.com/watch?v=gYM2Cp1QipE", "9 min"],
      ],
      plain: "Sometimes the question isn't about two groups but about <b>sets</b> of groups, like \"is the control different from the average of the two drugs?\" A contrast turns that into one number you can test with an ordinary t.",
      formulas: [
        { f: "L = Σ c<sub>i</sub> x̄<sub>i</sub>, with Σ c<sub>i</sub> = 0", say: "weighted sum of the means, weights adding to zero", name: "Estimated contrast", use: "Comparing averages of groups" },
        { f: "SE = s<sub>p</sub> √(Σ c<sub>i</sub>²/n<sub>i</sub>)", name: "SE of a contrast", letters: "s<sub>p</sub> = √MSW, df = N − I", use: "Then t = L/SE" },
      ],
      learn: ["Groups on one side of the comparison get positive weights, the other side gets negative weights.", "Averaging 2 groups gives each a weight of ½. Averaging 3 gives ⅓.", "Groups that aren't in the question get weight 0.", "A plain pairwise difference is just the contrast 1, −1."],
      shown: { title: "B against the average of A and C", body: `
        <p>Fertilizer means: A = 12, B = 16, C = 12. n = 5 each, MSW = 2.5, df = 12.</p>
        <p><b>1.</b> H<sub>0</sub>: μ<sub>B</sub> − ½(μ<sub>A</sub> + μ<sub>C</sub>) = 0. The weights are −½, 1, −½ and they add to 0.</p>
        <p><b>2.</b> L = 16 − ½(12 + 12) = 4</p>
        <p><b>3.</b> SE = √2.5 · √[(¼ + 1 + ¼)/5] = 0.866</p>
        <p><b>4.</b> t = 4/0.866 = <b>4.62</b>, df = 12, p = 0.0006</p>
        <p><b>5.</b> Strong evidence that B's mean differs from the average of the other two. <b>95% CI:</b> 4 ± 2.179(0.866) = (2.11, 5.89).</p>` },
      qtypes: [{ title: "Turn a sentence into weights", spot: "\"Compare the average of … with the average of …\"",
        steps: ["Split the groups into side 1, side 2 and not used.", "Weight = 1/(number of groups on that side), positive for side 1 and negative for side 2.", "Unused groups get 0.", "Check that the weights add to 0."],
        ex: { q: "Groups: placebo, drug A, drug B, drug C. Compare the placebo with the average of the drugs.", work: ["Side 1 is the placebo: weight 1.", "Side 2 is three drugs: −⅓ each.", "1 − ⅓ − ⅓ − ⅓ = 0."], ans: "(1, −⅓, −⅓, −⅓)" } }],
      guided: { q: "<p>Four methods with n = 6 each, MSW = 8 and df = 20. The old methods average 10 and 12, the new ones 15 and 17. Is new better than old, on average?</p>", steps: ["Weights: −½, −½, ½, ½.", "L = ½(15 + 17) − ½(10 + 12) = 16 − 11 = 5.", "Σc²/n = (4 × ¼)/6 = 1/6, so SE = √(8/6) = 1.155.", "t = 5/1.155 = 4.33, df = 20, and the one-sided p is about 0.0002."], ans: "Strong evidence that the new methods have a higher mean, by about 5. 95% CI: (2.59, 7.41)." },
      checks: [
        { q: "Which set of weights is a contrast?", opts: ["½, ½, 1", "1, 1, 1", "½, ½, −1", "1, 0, 0"], a: 2, why: "The weights must add to 0." },
        { q: "What df do you use for a contrast after a one-way ANOVA?", opts: ["N − I", "I − 1", "N − 1", "n<sub>i</sub> − 1"], a: 0, why: "The noise estimate is MSW, which has N − I df." },
        { q: "Groups 1–4. Compare group 1 with the average of groups 3 and 4. The weights are:", opts: ["1, −⅓, −⅓, −⅓", "1, 0, −½, −½", "1, 0, −1, −1", "½, 0, −½, −½"], a: 1, why: "Group 2 isn't involved, so it gets 0, and 1 − ½ − ½ = 0." },
      ],
      traps: ["Forgetting to <b>square</b> the weights in the SE.", "Leaving out an unused group instead of giving it 0.", "Choosing the contrast after seeing the data and then testing it as if it was planned."],
      sheet: "Contrast L = sum(ci*xbar_i), sum ci = 0. SE = sqrt(MSW * sum(ci^2/ni)). t = L/SE, df = N-I.",
    },
    {
      id: "s-rank", ex: "t3", t: "Rank-based tests (when normality fails)",
      vids: [
        ["numiqo: Mann-Whitney U Test [Simply explained]", "https://www.youtube.com/watch?v=LcxB56PzylA", "8 min"],
        ["Eugene O'Loughlin: How To... Perform the Mann-Whitney U Test (By Hand)", "https://www.youtube.com/watch?v=BT1FKd1Qzjw", "9 min"],
        ["numiqo: Kruskal-Wallis-Test (Simply explained)", "https://www.youtube.com/watch?v=l86wEhUzkY4", "10 min"],
      ],
      plain: "When the data are badly skewed or have outliers and a transformation doesn't help, replace the values with their <b>ranks</b> (1st, 2nd, 3rd …) and test those. The largest value gets the same rank whether it is 60 or 6000, so one wild point can't take over.",
      sym: [
        ["Paired t test", "Wilcoxon <b>signed-rank</b>", "Ranks the sizes of the differences"],
        ["Two-sample t test", "Wilcoxon <b>rank-sum</b> = Mann–Whitney", "Ranks all the values together"],
        ["One-way ANOVA", "<b>Kruskal–Wallis</b>", "Ranks all the values together"],
      ], symTitle: "Which test replaces which", symHead: ["Usual test", "Rank-based version", "What it ranks"],
      formulas: [
        { f: "U = W<sub>1</sub> − n<sub>1</sub>(n<sub>1</sub> + 1)/2", name: "Mann–Whitney U", letters: "W<sub>1</sub> = sum of the ranks in group 1", use: "Two independent groups. SPSS reports U and a p-value" },
        { f: "H = 12/(N(N + 1)) · Σ(R<sub>i</sub>²/n<sub>i</sub>) − 3(N + 1)", name: "Kruskal–Wallis", letters: "R<sub>i</sub> = rank sum of group i, N = all values together", use: "3 or more groups. Compare with χ², df = I − 1" },
      ],
      learn: ["<b>To rank:</b> put all the values in order from smallest to largest, ignoring the groups. Tied values share the average of their ranks.", "H<sub>0</sub>: the groups have the same distribution. If their shapes are similar, you can talk about <b>medians</b>.", "You still need <b>independent</b> observations. Ranks only relax the normality condition.", "If the data really are normal, rank tests have a bit less power than t and F tests.", "The syllabus lists only \"Inferences for Several Populations\", so check whether your notes include these."],
      shown: { title: "three groups, one outlier", body: `
        <p>Waiting times in minutes at three clinics. The 60 makes ANOVA doubtful.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Clinic</th><th>Times</th><th>Ranks</th><th>Rank sum</th></tr></thead><tbody><tr><td>A</td><td>12, 15, 18, 21</td><td>1, 2, 4, 5</td><td>12</td></tr><tr><td>B</td><td>17, 24, 26, 29</td><td>3, 6, 8, 9</td><td>26</td></tr><tr><td>C</td><td>25, 31, 33, 60</td><td>7, 10, 11, 12</td><td>40</td></tr></tbody></table></div>
        <p><b>1.</b> H<sub>0</sub>: waiting times have the same distribution at all three clinics. H<sub>a</sub>: at least one differs.</p>
        <p><b>2.</b> Check the ranks: 12 + 26 + 40 = 78 = 12(13)/2.</p>
        <p><b>3.</b> H = 12/(12 × 13) × (12²/4 + 26²/4 + 40²/4) − 3(13) = 46.54 − 39 = <b>7.54</b></p>
        <p><b>4.</b> df = 2, p = 0.023. Reject H<sub>0</sub>: the clinics don't all have the same waiting times. (χ² is an approximation, and rough with groups this small.)</p>
        <p>If the 60 were 600, every rank and the answer would stay the same.</p>` },
      qtypes: [{ title: "Pick the test from a description", spot: "Small samples with strong skew or outliers, or ratings like 1 to 5.",
        steps: ["Are the observations paired? Then use signed-rank.", "Two independent groups? Rank-sum (Mann–Whitney).", "Three or more groups? Kruskal–Wallis.", "Write the conclusion about distributions or medians, not means."],
        ex: { q: "8 runners rate their pain from 0 to 10 before and after a treatment. Which test?", work: ["The same runners were measured twice, so the data are paired.", "Ratings with n = 8 make normality hard to trust."], ans: "Wilcoxon signed-rank test on the 8 differences." } }],
      guided: { q: "<p>Group 1: 3, 5, 8, 12. Group 2: 9, 15, 21, 30, 44. Find the rank sum of group 1 and U.</p>", steps: ["Put all 9 in order: 3, 5, 8, 9, 12, 15, 21, 30, 44.", "Group 1 has ranks 1, 2, 3 and 5.", "W<sub>1</sub> = 11, and U = 11 − 4(5)/2."], ans: "W<sub>1</sub> = 11 and U = 1. The exact two-sided p-value is 0.032, so the groups differ at the 0.05 level: group 1 tends to have smaller values." },
      checks: [
        { q: "The values are 4, 7, 7, 10. What are their ranks?", opts: ["1, 2, 3, 4", "1, 2, 2, 3", "1, 3, 3, 4", "1, 2.5, 2.5, 4"], a: 3, why: "The two 7s take places 2 and 3, so each gets the average, 2.5." },
        { q: "Which rank-based test goes with 4 independent groups?", opts: ["Mann–Whitney", "Kruskal–Wallis", "Wilcoxon signed-rank", "Levene's"], a: 1, why: "Kruskal–Wallis is the rank version of one-way ANOVA." },
        { q: "The observations are <b>not independent</b>. Does a rank-based test fix that?", opts: ["No, it needs independence too", "Yes, always", "Only if n is large", "Only with no ties"], a: 0, why: "Ranks help with skew and outliers. Dependence comes from the design." },
      ],
      traps: ["Ranking inside each group. Rank all the values <b>together</b> (except for signed-rank).", "Writing a conclusion about means.", "Switching to ranks for any small wobble. With decent sample sizes, t and F handle mild skew well."],
      sheet: "Paired -> signed-rank. 2 groups -> rank-sum / Mann-Whitney. 3+ -> Kruskal-Wallis (chi-sq, df I-1). Rank all together, ties get the average. Conclude about distributions/medians.",
    },
    /* ---------- Topic 4 ---------- */
    {
      id: "s-slr", ex: "t4", t: "Fitting a line",
      vids: [
        ["jbstatistics: Introduction to Simple Linear Regression", "https://www.youtube.com/watch?v=KsVBBJRb9TE", "8 min"],
        ["jbstatistics: Simple Linear Regression: The Least Squares Regression Line", "https://www.youtube.com/watch?v=coQAAN4eY5s", "7 min"],
      ],
      plain: "Simple linear regression draws the best straight line through a cloud of points, so you can say <b>how much y changes when x goes up by 1</b>. \"Best\" means the squared vertical misses are as small as possible.",
      sym: [
        ["y", "The response: what you want to explain", "Vertical axis"],
        ["x", "The explanatory variable, or predictor", "Horizontal axis"],
        ["β<sub>0</sub>, β<sub>1</sub>", "The true intercept and slope, which you never see", "Hypotheses"],
        ["b<sub>0</sub>, b<sub>1</sub>", "Your estimates of them", "The fitted line"],
        ["ŷ", "The predicted (fitted) y", "On the line"],
        ["s", "The typical size of a miss around the line", "s = √MSE"],
      ], symHead: ["Symbol", "What it means", "Where it goes"],
      formulas: [
        { f: "ŷ = b<sub>0</sub> + b<sub>1</sub>x", name: "Fitted line", use: "Predicting y from x" },
        { f: "b<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub>", name: "Slope", letters: "S<sub>xy</sub> = Σ(x − x̄)(y − ȳ), S<sub>xx</sub> = Σ(x − x̄)²", use: "Computing by hand" },
        { f: "b<sub>0</sub> = ȳ − b<sub>1</sub>x̄", say: "the line always passes through the point of averages", name: "Intercept", use: "After you have the slope" },
        { f: "s = √(SSE / (n − 2))", name: "Residual standard deviation", letters: "SSE = Σ(y − ŷ)²; two df are lost to b<sub>0</sub> and b<sub>1</sub>", use: "Every SE in regression" },
      ],
      shown: { title: "study hours and marks", body: `
        <p>Hours x: 1, 2, 3, 4, 5, 6. Marks y: 55, 58, 66, 67, 74, 76. So x̄ = 3.5 and ȳ = 66.</p>
        <p><b>1.</b> S<sub>xx</sub> = 17.5 and S<sub>xy</sub> = 77</p>
        <p><b>2.</b> b<sub>1</sub> = 77/17.5 = <b>4.4</b></p>
        <p><b>3.</b> b<sub>0</sub> = 66 − 4.4(3.5) = <b>50.6</b></p>
        <p><b>4.</b> ŷ = 50.6 + 4.4x</p>
        <p><b>5.</b> Residuals: 0, −1.4, 2.2, −1.2, 1.4, −1.0. SSE = 11.2, so s = √(11.2/4) = 1.67 marks.</p>
        <p><b>Slope in words:</b> each extra hour of study is associated with an average increase of 4.4 marks.</p>` },
      qtypes: [{ title: "Interpret the slope or intercept", spot: "\"Interpret … in the context of the problem.\"",
        steps: ["Slope: \"For each extra [1 unit of x], the <b>mean</b> [y] changes by about [b<sub>1</sub> units of y].\"", "Say \"is associated with\" unless x was randomly assigned.", "Intercept: \"the mean [y] when [x] is 0\". Add that it isn't meaningful if x = 0 is far from the data."],
        ex: { q: "Price ($1000) = 32 − 2.5(age of a car in years), from cars 1 to 9 years old.", work: ["Slope: −2.5 thousand dollars per year.", "Intercept: a car of age 0, which is just outside the data."], ans: "Each extra year of age is associated with a mean price about $2,500 lower. The intercept, $32,000, would be the mean price of a new car, but there were none in the data, so be careful." } }],
      guided: { q: "<p>S<sub>xx</sub> = 50, S<sub>xy</sub> = −30, x̄ = 10 and ȳ = 24. Find the line and predict y at x = 12.</p>", steps: ["b<sub>1</sub> = −30/50 = −0.6.", "b<sub>0</sub> = 24 − (−0.6)(10) = 30.", "ŷ = 30 − 0.6(12)."], ans: "ŷ = 30 − 0.6x, and the prediction at x = 12 is 22.8." },
      checks: [
        { q: "ŷ = 50.6 + 4.4x. A student studied 5 hours and got 74. The residual is:", opts: ["72.6", "−1.4", "4.4", "1.4"], a: 3, why: "ŷ = 50.6 + 22 = 72.6, and 74 − 72.6 = 1.4. Residual = observed − predicted." },
        { q: "How many df does s have in simple linear regression?", opts: ["n − 1", "n − 2", "n", "2"], a: 1, why: "You estimate two things, the intercept and the slope." },
        { q: "\"Least squares\" makes what as small as possible?", opts: ["The sum of squared vertical distances to the line", "The sum of horizontal distances", "The slope", "The number of points off the line"], a: 0, why: "The vertical distances are the residuals." },
      ],
      traps: ["Leaving out \"mean\" or \"on average\". The line predicts averages, not exact values.", "Claiming cause from observational data.", "Writing b<sub>1</sub> in a hypothesis. Hypotheses use β<sub>1</sub>."],
      sheet: "b1 = Sxy/Sxx, b0 = ybar - b1*xbar, s = sqrt(SSE/(n-2)). Slope: per 1 unit of x, MEAN y changes by b1.",
    },
    {
      id: "s-slr-inf", ex: "t4", t: "Is the slope real?",
      vids: [
        ["jbstatistics: Inference on the Slope (The Formulas)", "https://www.youtube.com/watch?v=THzckPB7E8Q", "7 min"],
        ["jbstatistics: Inference on the Slope (An Example)", "https://www.youtube.com/watch?v=nk_0RcHI-vo", "7 min"],
      ],
      plain: "If x really had no linear link with y, the true slope would be <b>0</b>. So testing for a relationship means asking how many standard errors your slope is from 0. It is the same t recipe as before.",
      formulas: [
        { f: "SE(b<sub>1</sub>) = s / √S<sub>xx</sub>", name: "SE of the slope", use: "By hand. SPSS prints it as \"Std. Error\"" },
        { f: "t = b<sub>1</sub> / SE(b<sub>1</sub>)", name: "Slope test", letters: "df = n − 2", use: "H<sub>0</sub>: β<sub>1</sub> = 0" },
        { f: "b<sub>1</sub> ± t* · SE(b<sub>1</sub>)", name: "Confidence interval for β<sub>1</sub>", use: "How strong is the effect?" },
        { f: "R² = 1 − SSE/SST", say: "share of the variation in y that the line explains", name: "R squared", use: "How well does the line fit?" },
      ],
      deep: [{ title: "the regression ANOVA table", body: `
        <p>Total variation splits into what the line explains and what is left over: <b>SST = SSR + SSE</b>.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Source</th><th>SS</th><th>df</th><th>MS</th><th>F</th></tr></thead><tbody><tr><td>Regression</td><td>338.8</td><td>1</td><td>338.8</td><td><b>121</b></td></tr><tr><td>Residual (error)</td><td>11.2</td><td>4</td><td>2.8</td><td></td></tr><tr><td>Total</td><td>350.0</td><td>5</td><td></td><td></td></tr></tbody></table></div>
        <p>With one predictor, <b>F = t²</b> (here 11² = 121), and both tests have the same two-sided p-value.</p>` }],
      shown: { title: "study hours again", body: `
        <p>b<sub>1</sub> = 4.4, s = 1.673, S<sub>xx</sub> = 17.5, n = 6.</p>
        <p><b>1.</b> H<sub>0</sub>: β<sub>1</sub> = 0, H<sub>a</sub>: β<sub>1</sub> ≠ 0</p>
        <p><b>2.</b> SE = 1.673/√17.5 = 0.40</p>
        <p><b>3.</b> t = 4.4/0.40 = <b>11.0</b>, df = 4, p = 0.0004</p>
        <p><b>4.</b> Reject H<sub>0</sub>: strong evidence of a linear relationship between study hours and mean mark.</p>
        <p><b>95% CI:</b> 4.4 ± 2.776(0.40) = <b>(3.29, 5.51)</b> marks per extra hour.</p>
        <p><b>R²</b> = 1 − 11.2/350 = 0.968: study hours explain about 97% of the variation in marks.</p>` },
      qtypes: [{ title: "Read the SPSS Coefficients table", spot: "A table with columns B, Std. Error, t and Sig.",
        steps: ["The row \"(Constant)\" is the intercept. The row with the variable's name is the slope.", "B is the estimate, and t = B/Std. Error.", "Sig. is the <b>two-sided</b> p-value for H<sub>0</sub>: β = 0.", "For a one-sided H<sub>a</sub>, halve it if B has the right sign."],
        ex: { q: "Row \"Temperature\": B = −0.60, Std. Error = 0.25, n = 25. Test for a <b>negative</b> relationship.", work: ["t = −0.60/0.25 = −2.40, df = 23.", "The two-sided p is 0.025.", "B is negative, which matches H<sub>a</sub>, so halve it."], ans: "p = 0.012. Reject H<sub>0</sub>: evidence of a negative relationship." } }],
      guided: { q: "<p>For the same output (B = −0.60, SE = 0.25, df = 23, t* = 2.069), find a 95% CI for the slope. Does it agree with the two-sided test?</p>", steps: ["Margin = 2.069 × 0.25 = 0.517.", "−0.60 ± 0.517."], ans: "(−1.12, −0.08). It doesn't contain 0, which agrees with p = 0.025." },
      checks: [
        { q: "R² = 0.81 and the slope is negative. What is the correlation r?", opts: ["0.81", "0.90", "−0.90", "−0.81"], a: 2, why: "r = ±√R², and it takes the sign of the slope." },
        { q: "A simple regression has t = 3 for the slope. What is F in the ANOVA table?", opts: ["9", "3", "6", "1.73"], a: 0, why: "F = t² with one predictor." },
        { q: "The slope's p-value is 0.60. The best conclusion is:", opts: ["x and y are unrelated", "The slope is exactly 0", "x and y have a curved relationship", "There is not enough evidence of a linear relationship"], a: 3, why: "A curve can still give a slope near 0, so always look at the plot." },
        { q: "What makes SE(b<sub>1</sub>) smaller?", opts: ["Bunching the x values together", "Spreading out the x values", "A smaller sample", "More scatter around the line"], a: 1, why: "Spread-out x values make S<sub>xx</sub> bigger, which pins the line down." },
      ],
      traps: ["Calling R² \"the percent of points on the line\". It is the percent of <b>variation in y</b> explained.", "Using n − 1 for df. It is n − 2.", "Thinking a high R² proves the line is the right shape. Check the residual plot."],
      sheet: "SE(b1) = s/sqrt(Sxx). t = b1/SE, df = n-2. F = t^2 (one predictor). R^2 = 1 - SSE/SST.",
    },
    {
      id: "s-slr-pred", ex: "t4", t: "Predicting: mean or one person?",
      vids: [
        ["jbstatistics: Intervals (for the Mean Response and a Single Response) in Simple Linear Regression", "https://www.youtube.com/watch?v=V-sReSM887I", "12 min"],
        ["MarinStatsLectures: Confidence Intervals vs Prediction Intervals for Linear Regression", "https://www.youtube.com/watch?v=_QiyyOd6MyU", "12 min"],
      ],
      plain: "\"What is the <b>average</b> mark for everyone who studies 4 hours?\" and \"what will <b>one</b> such student get?\" have the same best guess but very different uncertainty. One person is much harder to predict than an average.",
      formulas: [
        { f: "SE<sub>mean</sub> = s√(1/n + (x₀ − x̄)²/S<sub>xx</sub>)", name: "For a confidence interval of the mean", use: "\"mean\", \"average\", \"all … with x = x₀\"" },
        { f: "SE<sub>pred</sub> = s√(1 + 1/n + (x₀ − x̄)²/S<sub>xx</sub>)", say: "the same, plus 1 for the individual's own scatter", name: "For a prediction interval", use: "\"a single\", \"one new\", \"a particular\"" },
      ],
      learn: ["Both intervals are ŷ ± t* · SE with df = n − 2.", "Both are narrowest at x̄ and widen as you move away from it.", "The prediction interval is always wider, and collecting more data never shrinks it to zero.", "<b>Extrapolation</b> means predicting outside the range of your x values. Don't trust it: the pattern may change there."],
      shown: { title: "a student who studies 4 hours", body: `
        <p>ŷ = 50.6 + 4.4(4) = 68.2, with s = 1.673, n = 6, x̄ = 3.5, S<sub>xx</sub> = 17.5, t* = 2.776 (df = 4).</p>
        <p><b>Mean mark of all such students:</b> SE = 1.673√(1/6 + 0.25/17.5) = 0.712, so 68.2 ± 1.98 = <b>(66.2, 70.2)</b>.</p>
        <p><b>One such student:</b> SE = 1.673√(1 + 1/6 + 0.25/17.5) = 1.818, so 68.2 ± 5.05 = <b>(63.2, 73.2)</b>.</p>` },
      guided: { q: "<p>SPSS gives two 95% intervals for house prices at 1500 sq ft: ($310k, $330k) and ($265k, $375k). A buyer asks what <b>one particular</b> 1500 sq ft house will sell for. Which one do you use?</p>", steps: ["Both are centred at $320k.", "The question is about one house, not the average house.", "Single values need the wider interval."], ans: "The prediction interval, ($265k, $375k). The narrow one is for the mean price of all 1500 sq ft houses." },
      checks: [
        { q: "At the same x, the prediction interval is always:", opts: ["Narrower than the confidence interval", "Wider than the confidence interval", "The same width", "Centred somewhere else"], a: 1, why: "It adds the scatter of a single observation." },
        { q: "The data cover x from 10 to 50. Predicting at x = 90 is:", opts: ["Fine if R² is high", "Fine with a prediction interval", "Interpolation", "Extrapolation, and risky"], a: 3, why: "You have no evidence that the line continues that far." },
        { q: "Where is the confidence interval for the mean narrowest?", opts: ["At x̄", "At x = 0", "At the largest x", "It is the same everywhere"], a: 0, why: "The (x₀ − x̄)² term is 0 there." },
      ],
      traps: ["Using the confidence interval for a single person. Look for \"mean\" or \"individual\" in the question.", "Forgetting the extra 1 under the root."],
      sheet: "Mean at x0: s*sqrt(1/n+(x0-xbar)^2/Sxx). One new value: add 1 inside the root. PI always wider. No extrapolation.",
    },
    {
      id: "s-slr-check", ex: "t4", t: "Checking a regression",
      vids: [
        ["jbstatistics: Simple Linear Regression: Checking Assumptions with Residual Plots", "https://www.youtube.com/watch?v=iMdtTCX2Q70", "8 min"],
        ["jbstatistics: Simple Linear Regression: Transformations", "https://www.youtube.com/watch?v=HIcqQhn3vSM", "7 min"],
      ],
      plain: "A line can be fitted to anything, even data it doesn't suit. The <b>residual plot</b> tells you whether it was a good idea. You want to see nothing: a shapeless band around 0.",
      sym: [
        ["Linear", "The mean of y follows a straight line in x", "Residual plot has no curve"],
        ["Independent", "One residual tells you nothing about the next", "How were the data collected? Any time order?"],
        ["Normal", "Residuals are roughly normal at each x", "Q–Q plot of residuals"],
        ["Equal variance", "The same scatter at every x", "Residual plot has no funnel"],
      ], symTitle: "The four conditions (remember LINE)", symHead: ["Condition", "What it means", "How to check"],
      figs: [{ title: "three residual plots", svg: `<svg viewBox="0 0 640 165" role="img" aria-label="Three residual plots: random band, U-shaped curve, and a widening funnel"><text x="107" y="14" text-anchor="middle" class="t">No pattern: good</text><path d="M15 90h184" stroke="var(--muted)" stroke-dasharray="4 4"/><path d="M15 25v130h184" stroke="var(--line)" fill="none"/><g fill="var(--green)"><circle cx="27" cy="107" r="3"/><circle cx="34" cy="66" r="3"/><circle cx="41" cy="97" r="3"/><circle cx="48" cy="80" r="3"/><circle cx="55" cy="121" r="3"/><circle cx="62" cy="59" r="3"/><circle cx="69" cy="93" r="3"/><circle cx="76" cy="110" r="3"/><circle cx="83" cy="73" r="3"/><circle cx="90" cy="87" r="3"/><circle cx="97" cy="117" r="3"/><circle cx="104" cy="63" r="3"/><circle cx="112" cy="100" r="3"/><circle cx="119" cy="76" r="3"/><circle cx="126" cy="124" r="3"/><circle cx="133" cy="58" r="3"/><circle cx="140" cy="92" r="3"/><circle cx="147" cy="114" r="3"/><circle cx="154" cy="70" r="3"/><circle cx="161" cy="83" r="3"/><circle cx="168" cy="122" r="3"/><circle cx="175" cy="56" r="3"/><circle cx="182" cy="104" r="3"/><circle cx="189" cy="64" r="3"/></g><text x="320" y="14" text-anchor="middle" class="t">Curve: not linear</text><path d="M228 90h184" stroke="var(--muted)" stroke-dasharray="4 4"/><path d="M228 25v130h184" stroke="var(--line)" fill="none"/><g fill="var(--amber)"><circle cx="240" cy="70" r="3"/><circle cx="247" cy="65" r="3"/><circle cx="254" cy="83" r="3"/><circle cx="261" cy="92" r="3"/><circle cx="268" cy="96" r="3"/><circle cx="275" cy="96" r="3"/><circle cx="282" cy="107" r="3"/><circle cx="289" cy="104" r="3"/><circle cx="296" cy="123" r="3"/><circle cx="303" cy="124" r="3"/><circle cx="310" cy="120" r="3"/><circle cx="317" cy="116" r="3"/><circle cx="325" cy="127" r="3"/><circle cx="332" cy="120" r="3"/><circle cx="339" cy="124" r="3"/><circle cx="346" cy="121" r="3"/><circle cx="353" cy="111" r="3"/><circle cx="360" cy="105" r="3"/><circle cx="367" cy="104" r="3"/><circle cx="374" cy="95" r="3"/><circle cx="381" cy="83" r="3"/><circle cx="388" cy="78" r="3"/><circle cx="395" cy="78" r="3"/><circle cx="402" cy="55" r="3"/></g><text x="533" y="14" text-anchor="middle" class="t">Funnel: unequal variance</text><path d="M441 90h184" stroke="var(--muted)" stroke-dasharray="4 4"/><path d="M441 25v130h184" stroke="var(--line)" fill="none"/><g fill="var(--amber)"><circle cx="453" cy="93" r="3"/><circle cx="460" cy="85" r="3"/><circle cx="467" cy="92" r="3"/><circle cx="474" cy="87" r="3"/><circle cx="481" cy="102" r="3"/><circle cx="488" cy="76" r="3"/><circle cx="495" cy="92" r="3"/><circle cx="502" cy="102" r="3"/><circle cx="509" cy="79" r="3"/><circle cx="516" cy="88" r="3"/><circle cx="523" cy="111" r="3"/><circle cx="530" cy="68" r="3"/><circle cx="538" cy="99" r="3"/><circle cx="545" cy="77" r="3"/><circle cx="552" cy="124" r="3"/><circle cx="559" cy="56" r="3"/><circle cx="566" cy="92" r="3"/><circle cx="573" cy="118" r="3"/><circle cx="580" cy="64" r="3"/><circle cx="587" cy="81" r="3"/><circle cx="594" cy="134" r="3"/><circle cx="601" cy="41" r="3"/><circle cx="608" cy="110" r="3"/><circle cx="615" cy="50" r="3"/></g></svg>`, cap: "Residuals against fitted values. Left: no pattern, so the model is fine. Middle: a curve, so a straight line is the wrong shape. Right: a funnel, so the variance is not equal." }],
      deep: [
        { title: "unusual points", body: "<p><b>Outlier:</b> far from the line (a big residual).<br><b>High leverage:</b> an x value far from the other x values.<br><b>Influential:</b> removing it changes the line a lot. A point with high leverage <b>and</b> an unusual y is usually influential.</p><p>Fit the line with and without the point, and report both if the conclusion changes.</p>" },
        { title: "fixing it with a transformation", body: "<p>A curve in the residuals: try transforming x, for example log(x). A funnel, with or without a curve: try log(y).</p><p>With ln(y) as the response, a slope of b means each extra unit of x <b>multiplies</b> the median of y by e<sup>b</sup>. For example, b = 0.05 gives e<sup>0.05</sup> = 1.051, about 5% higher per unit. <i>Check whether your notes cover this.</i></p>" },
      ],
      shown: { title: "reading a plot", body: `
        <p>A regression of fuel use on speed has R² = 0.88 and a tiny p-value. The residuals are positive at low speeds, negative in the middle and positive at high speeds.</p>
        <p>That U shape means the <b>linearity</b> condition fails, despite the high R². The true relationship is curved, so the line would mislead you, especially at the ends.</p>` },
      guided: { q: "<p>In a regression of income on age, one 95-year-old billionaire is included, and everyone else is 20 to 60. What kind of point is this?</p>", steps: ["Age 95 is far from the other x values: high leverage.", "The income is far from the pattern too.", "Together, that means it can pull the line towards itself."], ans: "A high-leverage and probably influential point. Fit the model with and without it." },
      checks: [
        { q: "The residual plot shows a clear U shape. Which condition fails?", opts: ["Normality", "Independence", "Linearity", "Equal variance"], a: 2, why: "A curve left in the residuals is something the straight line missed." },
        { q: "A point with an extreme x that sits right on the line's pattern is:", opts: ["High leverage but probably not influential", "An outlier", "Influential", "An error"], a: 0, why: "It has the power to move the line but isn't pulling it anywhere new." },
        { q: "What does a good residual plot look like?", opts: ["Points along an upward line", "A funnel", "A smooth curve", "A random band around 0"], a: 3, why: "No pattern means the model captured the pattern." },
      ],
      traps: ["Judging the model by R² alone.", "Checking that y itself is normal. The condition is about the <b>residuals</b>.", "Saying \"the plot looks good\" without naming the condition it checks."],
      sheet: "LINE: Linear, Independent, Normal residuals, Equal variance. Curve -> not linear. Funnel -> unequal variance -> try log(y).",
    },

    /* ---------- Topic 5 ---------- */
    {
      id: "s-mlr", ex: "t5", t: "Several predictors at once",
      vids: [
        ["StatQuest: Multiple Regression, Clearly Explained", "https://www.youtube.com/watch?v=zITIFTsivN8", "5 min"],
        ["zedstatistics: Regression Output Explained", "https://www.youtube.com/watch?v=VvlqA-iO2HA", "33 min"],
      ],
      plain: "Real outcomes depend on many things. Multiple regression puts them in one equation, so each slope tells you the effect of one variable <b>while the others stay fixed</b>. That phrase is the key to the whole topic.",
      sym: [
        ["p", "The number of predictors (slopes)", "Regression df"],
        ["n − p − 1", "What's left after estimating the slopes and the intercept", "Error df, used for every t"],
        ["Overall F test", "Is <b>at least one</b> predictor useful?", "ANOVA table"],
        ["Individual t test", "Is <b>this</b> predictor useful, given the others?", "Coefficients table"],
      ], symHead: ["Term", "What it means", "Where you see it"],
      formulas: [
        { f: "ŷ = b<sub>0</sub> + b<sub>1</sub>x<sub>1</sub> + b<sub>2</sub>x<sub>2</sub> + …", name: "Fitted model", use: "Predictions" },
        { f: "t = b<sub>j</sub> / SE(b<sub>j</sub>)", name: "Test of one slope", letters: "df = n − p − 1", use: "H<sub>0</sub>: β<sub>j</sub> = 0, with the other predictors in the model" },
        { f: "F = (SSR/p) / (SSE/(n − p − 1))", name: "Overall F", letters: "df = (p, n − p − 1)", use: "H<sub>0</sub>: every slope is 0" },
        { f: "R²<sub>adj</sub> = 1 − MSE / (SST/(n − 1))", name: "Adjusted R²", use: "Comparing models with different numbers of predictors" },
      ],
      shown: { title: "house prices", body: `
        <p>30 houses. Price ($1000) = 50 + 12(size in 100 sq ft) − 2(age in years). SE(size) = 2.0 and SE(age) = 0.8. SSR = 3500 and SSE = 1350.</p>
        <p><b>Overall:</b> df = (2, 27). F = (3500/2)/(1350/27) = 1750/50 = <b>35</b>, p &lt; 0.001. At least one predictor is useful.</p>
        <p><b>Size:</b> t = 12/2 = 6.0, p &lt; 0.001. <b>Age:</b> t = −2/0.8 = −2.5, p = 0.019.</p>
        <p><b>Interpret size:</b> for houses of the <b>same age</b>, each extra 100 sq ft is associated with a mean price $12,000 higher. 95% CI: 12 ± 2.052(2) = ($7,900, $16,100).</p>
        <p><b>Fit:</b> R² = 3500/4850 = 0.722, and adjusted R² = 1 − 50/(4850/29) = 0.701.</p>` },
      qtypes: [{ title: "Interpret one coefficient", spot: "\"Interpret the coefficient of …\" in a model with several predictors.",
        steps: ["Say what 1 extra unit of this predictor is.", "Say how much the <b>mean</b> response changes, with units.", "Add \"holding [name the other predictors] fixed\". Without this you lose marks."],
        ex: { q: "In the house model, interpret −2 for age.", work: ["One extra unit is one more year.", "The change is −2 thousand dollars."], ans: "For houses of the same size, each extra year of age is associated with a mean price about $2,000 lower." } }],
      guided: { q: "<p>A model with 4 predictors and n = 45 has SSR = 240 and SSE = 400. Find F and its df.</p>", steps: ["Error df = 45 − 4 − 1 = 40.", "MSR = 240/4 = 60.", "MSE = 400/40 = 10."], ans: "F = 60/10 = 6.0 with df (4, 40)." },
      checks: [
        { q: "n = 50 with 3 predictors. What are the error df?", opts: ["47", "49", "46", "3"], a: 2, why: "50 − 3 − 1 = 46." },
        { q: "You add a useless predictor to a model. What happens to R²?", opts: ["It stays the same or goes up", "It goes down", "It becomes 0", "It becomes negative"], a: 0, why: "R² never falls when you add a variable. That is why adjusted R² exists." },
        { q: "The overall F test is significant. That means:", opts: ["Every predictor matters", "The model has no problems", "R² is above 0.5", "At least one slope is not 0"], a: 3, why: "Like one-way ANOVA, it only says \"not all zero\"." },
        { q: "The slope for x<sub>1</sub> changes from 5 to 2 when x<sub>2</sub> is added. Why can this happen?", opts: ["A calculation error", "x<sub>1</sub> and x<sub>2</sub> are related, so they shared the credit", "n got smaller", "x<sub>2</sub> is useless"], a: 1, why: "Before, x<sub>1</sub>'s slope included some of x<sub>2</sub>'s effect." },
      ],
      traps: ["Leaving out \"holding the other variables fixed\".", "Using n − 2 for df out of habit. It is n − p − 1.", "Dropping several predictors at once because each has a large p-value. Together they may matter."],
      sheet: "df error = n-p-1. t = b/SE. F = MSR/MSE, df (p, n-p-1). Interpret: 1 more unit, MEAN y changes by b, OTHERS FIXED.",
    },
    {
      id: "s-dummy", ex: "t5", t: "Categories and interactions",
      vids: [
        ["Ben Lambert: Dummy variables - an introduction", "https://www.youtube.com/watch?v=s7EyQwJahgw", "5 min"],
        ["Ben Lambert: Dummy variables - interaction terms explanation", "https://www.youtube.com/watch?v=ScKL40dp8M4", "5 min"],
        ["zedstatistics: Advanced Regression - Categorical X variables and Interaction terms", "https://www.youtube.com/watch?v=HSHcIHMxhbE", "23 min"],
      ],
      plain: "Regression needs numbers, so a category becomes a 0/1 <b>indicator (dummy) variable</b>. It shifts the line up or down. An <b>interaction</b> goes further and lets the groups have different slopes.",
      formulas: [
        { f: "D = 1 if in the group, 0 if not", name: "Indicator variable", letters: "The group with D = 0 is the <b>reference</b> group", use: "A category with 2 groups. For k groups, use k − 1 indicators" },
        { f: "ŷ = b<sub>0</sub> + b<sub>1</sub>x + b<sub>2</sub>D", say: "two parallel lines", name: "Different intercepts", use: "The gap between the groups is the same at every x" },
        { f: "ŷ = b<sub>0</sub> + b<sub>1</sub>x + b<sub>2</sub>D + b<sub>3</sub>xD", say: "two lines with different slopes", name: "With interaction", use: "The effect of x depends on the group" },
      ],
      shown: { title: "co-op students and salary", body: `
        <p>Salary ($1000) = 40 + 3x + 5D + 1xD, where x = years of experience and D = 1 for former co-op students.</p>
        <p><b>No co-op (D = 0):</b> 40 + 3x. <b>Co-op (D = 1):</b> (40 + 5) + (3 + 1)x = 45 + 4x.</p>
        <p><b>5</b> is the gap when x = 0: co-op students start $5,000 higher on average.</p>
        <p><b>1</b> is the difference in slopes: each year adds $1,000 more for co-op students than for the others.</p>
        <p><b>Is the interaction real?</b> SE = 0.4 and n = 44, so t = 1/0.4 = 2.5 with df = 44 − 3 − 1 = 40, p = 0.017. There is evidence that the slopes differ.</p>` },
      qtypes: [{ title: "Write the equation for each group", spot: "A model with indicators, and \"write the regression line for …\"",
        steps: ["Write out which group has which 0s and 1s.", "Substitute them into the equation.", "Collect the plain numbers (intercept) and the x terms (slope)."],
        ex: { q: "ŷ = 20 + 4D<sub>B</sub> + 7D<sub>C</sub> for groups A (reference), B and C. Find each mean and compare C with B.", work: ["A: both are 0, so the mean is 20.", "B: 20 + 4 = 24.", "C: 20 + 7 = 27."], ans: "Means 20, 24 and 27. C is 7 − 4 = 3 higher than B." } }],
      guided: { q: "<p>ŷ = 10 + 2x + 6D − 0.5xD. Write both lines and find where they cross.</p>", steps: ["D = 0: ŷ = 10 + 2x.", "D = 1: ŷ = 16 + 1.5x.", "They cross when 6 − 0.5x = 0."], ans: "They cross at x = 12. Before that group 1 is higher, and after that group 0 is." },
      checks: [
        { q: "How many indicator variables do you need for a category with 4 groups?", opts: ["4", "3", "2", "1"], a: 1, why: "The fourth group is the reference, where all three are 0." },
        { q: "In ŷ = 40 + 3x + 5D, what does 5 mean?", opts: ["The slope for group 1", "The mean of group 1", "The intercept of group 0", "The gap between the groups at any fixed x"], a: 3, why: "No interaction term means parallel lines, so the gap is the same everywhere." },
        { q: "How do you test whether two groups have the same <b>slope</b>?", opts: ["Test the interaction coefficient", "Test the coefficient of D", "Test the coefficient of x", "Test the intercept"], a: 0, why: "The interaction coefficient is the difference between the slopes." },
      ],
      traps: ["Using k indicators for k groups. One is always redundant.", "Interpreting b<sub>2</sub> as \"the group effect\" when there is an interaction. It is only the gap at x = 0.", "Forgetting which group is the reference."],
      sheet: "k groups -> k-1 dummies. D coef = gap from reference. xD coef = difference in slopes. Plug in 0/1 to get each line.",
    },
    {
      id: "s-nested", ex: "t5", t: "Full model or reduced model?",
      vids: [
        ["Pat Obi: Partial F-test in Regression Analysis", "https://www.youtube.com/watch?v=OwXHkoLOse8", "9 min"],
        ["Stats4Everyone: Extra Sum of Squares Regression and Reduced Sum of Squares Residual", "https://www.youtube.com/watch?v=ZgFlhH2yY_E", "16 min"],
      ],
      plain: "Do several predictors help <b>as a group</b>? Fit the model with them (full) and without them (reduced). If leaving them out makes the error jump by a lot, you need them.",
      formulas: [
        { f: "F = [(SSE<sub>red</sub> − SSE<sub>full</sub>)/(df<sub>red</sub> − df<sub>full</sub>)] / MSE<sub>full</sub>", say: "extra error per variable dropped, over the usual noise", name: "Extra sum of squares F test", letters: "The df are error df. The top df is the number of slopes tested", use: "H<sub>0</sub>: all the dropped slopes are 0" },
      ],
      learn: ["A model with groups and a numeric x is also called <b>analysis of covariance</b> (ANCOVA). It compares the groups <b>at the same x</b>. The calendar description names it.", "The reduced model must be a <b>special case</b> of the full one: the same model with some slopes set to 0.", "The reduced model always has the larger SSE.", "Dropping one variable gives F = t² for that variable.", "Dropping every variable gives the overall F test."],
      shown: { title: "do distance and bedrooms help?", body: `
        <p>30 houses. <b>Reduced:</b> size and age, SSE = 1350, error df = 27. <b>Full:</b> adds distance to campus and bedrooms, SSE = 1000, error df = 25.</p>
        <p><b>1.</b> H<sub>0</sub>: the slopes of distance and bedrooms are both 0. H<sub>a</sub>: at least one is not.</p>
        <p><b>2.</b> Extra SS = 1350 − 1000 = 350, on 27 − 25 = 2 df.</p>
        <p><b>3.</b> F = (350/2)/(1000/25) = 175/40 = <b>4.375</b>, df = (2, 25), p = 0.023</p>
        <p><b>4.</b> Reject H<sub>0</sub>: at least one of the two improves the model, given size and age.</p>` },
      qtypes: [{ title: "Set up a full vs reduced test", spot: "\"Test whether these variables together …\", or two SSEs are given.",
        steps: ["Write H<sub>0</sub> by naming the slopes set to 0.", "Reduced model = full model with those terms crossed out.", "Subtract the SSEs, and subtract the error df.", "Divide by the MSE of the <b>full</b> model."],
        ex: { q: "Full: x, D and xD. How do you test whether the two groups share one identical line?", work: ["The same line means the same intercept and the same slope.", "So H<sub>0</sub>: β<sub>D</sub> = 0 and β<sub>xD</sub> = 0."], ans: "Reduced model: x only. The F test has 2 df on top." } }],
      guided: { q: "<p>n = 50. The full model has 5 predictors and SSE = 880. The reduced model has 2 predictors and SSE = 1060. Test the 3 dropped predictors.</p>", steps: ["Error df: full 50 − 5 − 1 = 44, reduced 50 − 2 − 1 = 47.", "MSE of the full model = 880/44 = 20.", "F = (180/3)/20 = 3.0 with df (3, 44)."], ans: "F = 3.0, p = 0.041. Reject H<sub>0</sub> at 0.05: at least one of the three is useful, given the other two predictors." },
      checks: [
        { q: "Which MSE goes on the bottom of the F ratio?", opts: ["The reduced model's", "The average of the two", "The full model's", "The total mean square"], a: 2, why: "The full model gives the fairest estimate of the noise." },
        { q: "Can the reduced model have a smaller SSE than the full model?", opts: ["No, never", "Yes, if the variables are useless", "Yes, if n is small", "Only with interactions"], a: 0, why: "Extra variables can only reduce the SSE or leave it the same." },
        { q: "The full model has error df = 30 and the reduced has 34. The F test has df:", opts: ["(34, 30)", "(4, 30)", "(4, 34)", "(30, 4)"], a: 1, why: "Top: 34 − 30 = 4 slopes tested. Bottom: the full model's 30." },
      ],
      traps: ["Subtracting the wrong way round. The extra SS must be positive.", "Using individual t tests to drop a whole group of variables.", "Concluding \"all of them matter\" when F is significant. It means at least one."],
      sheet: "F = [(SSEred-SSEfull)/(#slopes dropped)] / MSEfull, df (#dropped, dfE full). H0: dropped slopes all 0.",
    },
    {
      id: "s-collinear", ex: "t5", t: "When predictors overlap",
      vids: [
        ["numiqo: Multicollinearity (in Regression Analysis)", "https://www.youtube.com/watch?v=G1WX5GiFSWQ", "6 min"],
        ["Ben Lambert: Variance Inflation Factors: testing for multicollinearity", "https://www.youtube.com/watch?v=0SBIXgPVex8", "5 min"],
      ],
      plain: "If two predictors carry nearly the same information (height in cm and height in inches), the model can't tell which one deserves the credit. That is <b>multicollinearity</b>. Predictions stay fine, but the individual slopes become unreliable.",
      sym: [
        ["Overall F significant, but no t test is", "They matter together, but can't be separated", "The classic sign"],
        ["Large standard errors", "The slopes are poorly pinned down", "Wide confidence intervals"],
        ["A slope with the \"wrong\" sign", "It is compensating for its twin", "Contradicts common sense"],
        ["High VIF", "Above about 10 is a common warning level", "SPSS collinearity statistics"],
      ], symTitle: "Warning signs", symHead: ["Sign", "Why it happens", "What it looks like"],
      formulas: [{ f: "VIF<sub>j</sub> = 1 / (1 − R<sub>j</sub>²)", name: "Variance inflation factor", letters: "R<sub>j</sub>² comes from predicting x<sub>j</sub> with the <b>other predictors</b>", use: "Measuring the overlap. Check whether your notes use it" }],
      learn: ["The usual fix is to drop one of the overlapping predictors, or combine them.", "It harms <b>interpretation</b> of the slopes much more than prediction.", "When choosing between models, prefer the simpler one unless the extra variables clearly help (extra SS F test, adjusted R²)."],
      shown: { title: "two measures of size", body: `
        <p>House price is regressed on floor area and number of rooms. Overall F = 42 (p &lt; 0.001), but area has p = 0.21 and rooms has p = 0.34.</p>
        <p>It looks like a contradiction, but it isn't. Each t test asks \"is this one useful <b>if the other is already there</b>?\" Area and rooms overlap, so each one looks unnecessary next to the other.</p>
        <p><b>Fix:</b> keep area, drop rooms and refit. <b>Don't</b> drop both.</p>` },
      guided: { q: "<p>Predicting x<sub>1</sub> from the other predictors gives R² = 0.90. Find the VIF and say what it does to the SE of b<sub>1</sub>.</p>", steps: ["VIF = 1/(1 − 0.90) = 10.", "VIF multiplies the <b>variance</b> of b<sub>1</sub>, so the SE grows by √10."], ans: "VIF = 10. The SE is about 3.2 times larger than it would be with no overlap." },
      checks: [
        { q: "Multicollinearity is a strong relationship between:", opts: ["A predictor and y", "The residuals and y", "Two samples", "The predictors themselves"], a: 3, why: "Predictors related to y are what you want. Trouble comes when they overlap with each other." },
        { q: "The overall F is very significant, but no individual t test is. The likely reason is:", opts: ["An error in SPSS", "Multicollinearity", "Non-normal residuals", "Too few predictors"], a: 1, why: "Together they explain y, but the credit can't be split." },
        { q: "What does multicollinearity damage most?", opts: ["Interpreting the individual slopes", "The value of R²", "Predictions within the data's range", "The sample size"], a: 0, why: "The SEs of the slopes blow up, while the overall fit is fine." },
      ],
      traps: ["Dropping every predictor with a large p-value in one go. Remove one, refit and look again.", "Saying a variable \"has no effect\" when the truth is \"no extra effect given the others\"."],
      sheet: "Collinearity: big F but small t's, large SEs, odd signs, VIF = 1/(1-Rj^2) > 10. Drop ONE overlapping predictor and refit.",
    },
    {
      id: "s-select", ex: "t5", t: "Choosing which predictors to keep",
      vids: [
        ["zedstatistics: Regression II - Degrees of Freedom EXPLAINED | Adjusted R-Squared", "https://www.youtube.com/watch?v=4otEcA3gjLk", "14 min"],
        ["R Programming 101: Multiple regression: how to select variables for your model", "https://www.youtube.com/watch?v=ZGlzh57o3T8", "11 min"],
      ],
      plain: "Adding a predictor <b>always</b> raises R² (or leaves it the same), even if the predictor is random noise. So R² can't tell you when to stop. The tools here charge a price for every extra variable, and you look for the simplest model that still explains y well.",
      formulas: [
        { f: "R²<sub>adj</sub> = 1 − [SSE/(n − p − 1)] / [SST/(n − 1)]", say: "1 minus the MSE over the variance of y", name: "Adjusted R²", letters: "p = number of predictors (slopes)", use: "Comparing models with different numbers of predictors. Larger is better" },
        { f: "AIC = n·ln(SSE/n) + 2(p + 1)", say: "badness of fit plus a price per coefficient", name: "AIC", letters: "Software may add a constant, so only compare values from the same program", use: "Smaller is better. Check whether your notes use it" },
      ],
      sym: [
        ["Backward elimination", "Start with every predictor. Remove the one with the <b>largest p-value</b>, refit, repeat", "Every p-value left is below the cut-off"],
        ["Forward selection", "Start with none. Add the one that helps most, refit, repeat", "Nothing left to add is significant"],
        ["Stepwise", "Forward, but earlier variables can be removed again", "Nothing to add or remove"],
      ], symTitle: "Automatic methods", symHead: ["Method", "How it works", "Stops when"],
      learn: ["The highest R²<sub>adj</sub> is always the model with the <b>smallest MSE</b>.", "To compare two models where one sits inside the other, the extra sum of squares F test is the formal way.", "If you keep an interaction xD, keep x and D too, even if their own p-values are large.", "If you keep some dummies of a category, keep <b>all</b> of them. Test them together with an F test.", "After searching through many models, the final p-values look better than they should. Treat the result as a suggestion."],
      shown: { title: "five models for house prices", body: `
        <p>30 houses, SST = 2000. Predictors are added one at a time.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Predictors</th><th>p</th><th>SSE</th><th>R²</th><th>R²<sub>adj</sub></th><th>MSE</th></tr></thead><tbody><tr><td>size</td><td>1</td><td>900</td><td>0.550</td><td>0.534</td><td>32.14</td></tr><tr><td>+ age</td><td>2</td><td>700</td><td>0.650</td><td>0.624</td><td>25.93</td></tr><tr><td><b>+ distance</b></td><td>3</td><td>620</td><td>0.690</td><td><b>0.654</b></td><td><b>23.85</b></td></tr><tr><td>+ rooms</td><td>4</td><td>615</td><td>0.6925</td><td>0.643</td><td>24.60</td></tr><tr><td>+ colour</td><td>5</td><td>614</td><td>0.693</td><td>0.629</td><td>25.58</td></tr></tbody></table></div>
        <p>R² rises in every row. R²<sub>adj</sub> peaks at <b>three predictors</b>: rooms and colour reduce the SSE by less than they cost.</p>
        <p>Row 3: 1 − (620/26)/(2000/29) = 1 − 23.85/68.97 = 0.654.</p>` },
      more: [{ title: "backward elimination on the same houses", body: `
        <p><b>Step 1.</b> All five. The largest p-value is colour, p = 0.84. Remove it and refit.</p>
        <p><b>Step 2.</b> Four left. The largest is rooms, p = 0.66. Remove it and refit.</p>
        <p><b>Step 3.</b> Three left. The largest is distance, p = 0.078.</p>
        <p>With a cut-off of 0.10 you stop here and keep size, age and distance, the same as R²<sub>adj</sub>. With 0.05 you would drop distance too. <b>Different rules can give different models</b>, so always say which rule you used.</p>` }],
      guided: { q: "<p>n = 25, SST = 480. Model 1: 2 predictors, SSE = 220. Model 2: 5 predictors, SSE = 209. Which has the higher R²<sub>adj</sub>?</p>", steps: ["SST/(n − 1) = 480/24 = 20 for both.", "Model 1: MSE = 220/22 = 10, so R²<sub>adj</sub> = 1 − 10/20.", "Model 2: MSE = 209/19 = 11, so R²<sub>adj</sub> = 1 − 11/20."], ans: "Model 1: 0.50 against 0.45. Model 2 has the higher R² (0.565 against 0.542), but its three extra variables don't earn their place." },
      checks: [
        { q: "You add a column of random numbers as a predictor. R² will:", opts: ["Go down", "Go up or stay the same", "Become 0", "Always go up by a lot"], a: 1, why: "Least squares can always ignore the new column, so the fit never gets worse." },
        { q: "In backward elimination, two predictors have p = 0.40 and p = 0.62. What do you do?", opts: ["Remove both", "Remove the one with 0.40", "Remove the one with 0.62, then refit", "Keep both"], a: 2, why: "Remove one at a time. The other's p-value can change a lot after refitting." },
        { q: "The interaction xD is significant, but D has p = 0.45. What should you do?", opts: ["Keep D", "Remove D only", "Remove xD only", "Remove both"], a: 0, why: "The interaction needs its main terms. Without D, both lines are forced through the same intercept." },
      ],
      traps: ["Choosing the model with the highest R². That is always the biggest model.", "Removing several variables in one step.", "Reporting AIC as \"larger is better\". It is the opposite of adjusted R²."],
      sheet: "R^2 never falls when you add a variable. Compare with adj R^2 (big) = smallest MSE, or AIC (small). Backward: drop largest p, refit, repeat. Keep x and D if xD stays.",
    },

    /* ---------- Topic 6 ---------- */
    {
      id: "s-twoway", ex: "t6", t: "Two factors and their interaction",
      vids: [
        ["statisticsfun: Introduction to Two Way ANOVA (Factorial Analysis)", "https://www.youtube.com/watch?v=lZFmFuZGQTk", "8 min"],
        ["TileStats: Two-way ANOVA - the basics | interaction | two-way vs one-way", "https://www.youtube.com/watch?v=9yIobRrZAyg", "16 min"],
      ],
      plain: "Two-factor ANOVA studies two categories at once, like light and water for plants. The new question is the <b>interaction</b>: does the effect of one factor <b>depend on</b> the level of the other?",
      sym: [
        ["Main effect", "The effect of one factor, averaged over the other", "Compare row or column averages"],
        ["Interaction", "The effect of one factor changes with the other", "Lines that aren't parallel"],
        ["Cell", "One combination of levels", "Low light and medium water"],
        ["a, b, r", "Levels of A, levels of B, units per cell", "N = a·b·r"],
      ], symTitle: "The words you need", symHead: ["Word", "What it means", "How you see it"],
      formulas: [
        { f: "df: A = a − 1, B = b − 1", name: "Main effect df", use: "ANOVA table" },
        { f: "df: AB = (a − 1)(b − 1)", say: "multiply the two", name: "Interaction df", use: "ANOVA table" },
        { f: "df: Error = ab(r − 1)", name: "Error df", letters: "Equal cell sizes. N − ab in general", use: "Bottom of every F" },
        { f: "F = MS<sub>effect</sub> / MSE", name: "Each of the three tests", use: "A, B and AB all share the same MSE" },
      ],
      figs: [{ title: "interaction plots", svg: `<svg viewBox="0 0 640 190" role="img" aria-label="Left: two parallel lines, no interaction. Right: the high light line rises faster than the low light line, showing interaction"><text x="130" y="14" text-anchor="middle" class="t">No interaction: parallel</text><path d="M20 25v140h225" stroke="var(--line)" fill="none"/><text x="50" y="182" text-anchor="middle" class="m">Dry</text><text x="130" y="182" text-anchor="middle" class="m">Medium</text><text x="210" y="182" text-anchor="middle" class="m">Wet</text><path d="M50 112L130 88L210 82" stroke="var(--amber)" stroke-width="2.5" fill="none"/><circle cx="50" cy="112" r="4" fill="var(--amber)"/><circle cx="130" cy="88" r="4" fill="var(--amber)"/><circle cx="210" cy="82" r="4" fill="var(--amber)"/><text x="219" y="86" class="m">High light</text><path d="M50 148L130 124L210 118" stroke="var(--blue)" stroke-width="2.5" fill="none"/><circle cx="50" cy="148" r="4" fill="var(--blue)"/><circle cx="130" cy="124" r="4" fill="var(--blue)"/><circle cx="210" cy="118" r="4" fill="var(--blue)"/><text x="219" y="122" class="m">Low light</text><text x="455" y="14" text-anchor="middle" class="t">Interaction: gap changes</text><path d="M345 25v140h225" stroke="var(--line)" fill="none"/><text x="375" y="182" text-anchor="middle" class="m">Dry</text><text x="455" y="182" text-anchor="middle" class="m">Medium</text><text x="535" y="182" text-anchor="middle" class="m">Wet</text><path d="M375 136L455 88L535 40" stroke="var(--amber)" stroke-width="2.5" fill="none"/><circle cx="375" cy="136" r="4" fill="var(--amber)"/><circle cx="455" cy="88" r="4" fill="var(--amber)"/><circle cx="535" cy="40" r="4" fill="var(--amber)"/><text x="544" y="44" class="m">High light</text><path d="M375 148L455 124L535 118" stroke="var(--blue)" stroke-width="2.5" fill="none"/><circle cx="375" cy="148" r="4" fill="var(--blue)"/><circle cx="455" cy="124" r="4" fill="var(--blue)"/><circle cx="535" cy="118" r="4" fill="var(--blue)"/><text x="544" y="122" class="m">Low light</text></svg>`, cap: "Lines connect cell means. Left: parallel lines, so light adds the same amount at every water level. Right: the gap grows with water, which suggests an interaction." }],
      shown: { title: "light and water", body: `
        <p>2 light levels × 3 water levels, with 4 plants per cell (N = 24). Mean growth:</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th></th><th>Dry</th><th>Medium</th><th>Wet</th><th>Mean</th></tr></thead><tbody><tr><td>Low light</td><td>10</td><td>14</td><td>15</td><td>13</td></tr><tr><td>High light</td><td>12</td><td>20</td><td>28</td><td>20</td></tr><tr><td>Mean</td><td>11</td><td>17</td><td>21.5</td><td>16.5</td></tr></tbody></table></div>
        <p>SPSS gives this ANOVA table:</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Source</th><th>SS</th><th>df</th><th>MS</th><th>F</th><th>p</th></tr></thead><tbody><tr><td>Light</td><td>294</td><td>1</td><td>294</td><td>36.75</td><td>&lt;0.001</td></tr><tr><td>Water</td><td>444</td><td>2</td><td>222</td><td>27.75</td><td>&lt;0.001</td></tr><tr><td>Light × Water</td><td>124</td><td>2</td><td>62</td><td><b>7.75</b></td><td>0.004</td></tr><tr><td>Error</td><td>144</td><td>18</td><td>8</td><td></td><td></td></tr><tr><td>Total</td><td>1006</td><td>23</td><td></td><td></td><td></td></tr></tbody></table></div>
        <p>The gap between high and low light is 2 when dry, 6 at medium and 13 when wet. The interaction is significant (p = 0.004): <b>the effect of light depends on the water level</b>.</p>` },
      qtypes: [{ title: "Fill in a two-factor table", spot: "A table with blanks and the design described in words.",
        steps: ["Find a, b and r, then all the df. They must add to N − 1.", "The SS add to the total. Fill in the missing one.", "MS = SS/df on each row.", "Every F divides by MSE."],
        ex: { q: "A has 3 levels, B has 4, r = 2. SSA = 60, SSB = 90, SSAB = 36, SST = 246.", work: ["df: 2, 3, 6, and error = 12(2 − 1) = 12. Total 23.", "SSE = 246 − 60 − 90 − 36 = 60, so MSE = 5.", "MS: 30, 30 and 6."], ans: "F<sub>A</sub> = 6 (p = 0.016), F<sub>B</sub> = 6 (p = 0.010), F<sub>AB</sub> = 1.2 (p = 0.37)." } }],
      guided: { q: "<p>Mean pain relief: drug A gives 5 for men and 9 for women. Drug B gives 7 for men and 11 for women. Is there a sign of interaction?</p>", steps: ["B − A for men: 7 − 5 = 2.", "B − A for women: 11 − 9 = 2.", "The difference is the same for both."], ans: "No sign of interaction. The lines would be parallel: drug B is 2 higher for everyone." },
      checks: [
        { q: "A has 3 levels and B has 5. What are the interaction df?", opts: ["15", "8", "14", "2"], a: 1, why: "(3 − 1)(5 − 1) = 8." },
        { q: "The lines in an interaction plot are nearly parallel. This suggests:", opts: ["No main effects", "A strong interaction", "Little or no interaction", "Unequal variances"], a: 2, why: "Parallel means one factor's effect is the same at every level of the other." },
        { q: "2 × 3 design with 5 units per cell. What are the error df?", opts: ["24", "29", "25", "30"], a: 0, why: "ab(r − 1) = 6 × 4 = 24." },
      ],
      traps: ["Thinking \"interaction\" means the two factors are related to each other. It means one factor's <b>effect on y</b> depends on the other.", "Judging from the plot alone. Lines are never perfectly parallel, so use the F test.", "With only 1 unit per cell there are no error df left to test the interaction."],
      sheet: "df: a-1, b-1, (a-1)(b-1), ab(r-1). All F's use MSE. Interaction = effect of A depends on B = lines not parallel.",
    },
    {
      id: "s-twoway-follow", ex: "t6", t: "What to test first, and what next",
      vids: [
        ["Jim Grange: Main effects & interactions", "https://www.youtube.com/watch?v=OE46w0RqmQA", "11 min"],
        ["S. Wesley Beckwith: Factorial Designs: Main Effects & Interactions", "https://www.youtube.com/watch?v=GGvuacZb-AQ", "12 min"],
      ],
      plain: "Always test the <b>interaction first</b>. If it is there, \"the effect of light\" isn't one number, so averages over water can mislead you. The interaction result decides everything you do afterwards.",
      deep: [{ title: "the decision path", body: `
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Interaction F test</th><th>What to do next</th><th>How to report it</th></tr></thead><tbody>
        <tr><td><b>Significant</b></td><td>Compare the <b>cell means</b>: the levels of A separately at each level of B</td><td>\"The effect of A depends on B\"</td></tr>
        <tr><td><b>Not significant</b></td><td>Test the main effects, then compare the <b>row or column averages</b></td><td>\"Averaged over B, A has an effect of …\"</td></tr></tbody></table></div>
        <p>Either way, adjust for multiple comparisons (Bonferroni or Tukey) just like in one-way ANOVA.</p>` }],
      formulas: [
        { f: "SE = √(MSE · 2/r)", name: "Comparing two cell means", letters: "r = units per cell", use: "The interaction is significant" },
        { f: "SE = √(MSE · 2/(br))", name: "Comparing two levels of A overall", letters: "Each average uses b·r units", use: "No interaction" },
      ],
      shown: { title: "light and water, followed up", body: `
        <p>The interaction was significant, so compare high and low light <b>at each water level</b>. MSE = 8, r = 4, error df = 18.</p>
        <p><b>1.</b> SE = √(8 × 2/4) = 2</p>
        <p><b>2.</b> 3 comparisons, so the Bonferroni tail is 0.05/6 and t* = 2.639. Margin = 5.28.</p>
        <p><b>3.</b> Dry: 12 − 10 = 2, not significant. Medium: 20 − 14 = 6, <b>significant</b>. Wet: 28 − 15 = 13, <b>significant</b>.</p>
        <p><b>Conclusion:</b> more light increases mean growth when plants get medium or high water, but there's no evidence that it helps dry plants.</p>` },
      qtypes: [{ title: "Write the full conclusion", spot: "You're given SPSS output with three p-values and asked what it means.",
        steps: ["Read the interaction row first (A * B in SPSS).", "If significant, describe how the effect <b>changes</b>, using the cell means or the plot.", "If not, interpret each main effect using its own p-value.", "Check the conditions: residual plot, Q–Q plot, independence."],
        ex: { q: "Sig. values: method 0.016, class size 0.010, method * class size 0.37.", work: ["0.37 is large, so there's no evidence of interaction.", "Both main effects are significant at 0.05."], ans: "Mean scores differ by method and by class size, and there's no evidence that the effect of method depends on class size. Next, compare the averages for each factor." } }],
      guided: { q: "<p>Factor A has 3 levels, B has 4 levels, r = 2, MSE = 5, error df = 12, and there is no interaction. Find the Bonferroni margin for comparing the levels of A (t* = 2.779).</p>", steps: ["Each A average uses b·r = 4 × 2 = 8 units.", "SE = √(5 × 2/8) = 1.118.", "Margin = 2.779 × 1.118."], ans: "3.11. Any two A averages further apart than 3.11 differ significantly." },
      checks: [
        { q: "In a two-factor ANOVA, which test do you look at first?", opts: ["Factor A", "Whichever is most significant", "Factor B", "The interaction"], a: 3, why: "It decides whether the main effects make sense on their own." },
        { q: "The interaction is significant. You should next:", opts: ["Compare levels of A separately at each level of B", "Report only the main effects", "Stop, the analysis is done", "Remove factor B"], a: 0, why: "The effect of A isn't the same everywhere, so look at it one level of B at a time." },
        { q: "A drug lowers pressure by 10 in men and <b>raises</b> it by 10 in women. The main effect of the drug would look like:", opts: ["A decrease of 10", "About 0, which hides what is happening", "An increase of 10", "An increase of 20"], a: 1, why: "With equal groups the averages cancel out. This is why the interaction comes first." },
      ],
      traps: ["Interpreting main effects without checking the interaction.", "Using r instead of b·r when comparing overall averages of A.", "Forgetting to adjust when you make several follow-up comparisons."],
      sheet: "Interaction FIRST. Significant -> compare cells, SE = sqrt(2*MSE/r). Not -> main effects, SE(A) = sqrt(2*MSE/(b*r)). Adjust for multiple comparisons.",
    },
    {
      id: "s-rcbd", ex: "t6", t: "ANOVA for a blocked experiment",
      vids: [
        ["LearnChemE: Randomized Complete Block Design", "https://www.youtube.com/watch?v=zqZ9iuk5Ngk", "7 min"],
        ["Dane McGuckian (STATSprofessor): ANOVA RBD, Example 159", "https://www.youtube.com/watch?v=SM7pGSq-cjU", "18 min"],
      ],
      plain: "If you ran the experiment in blocks, the analysis has to know about them. Differences between blocks get their own row in the ANOVA table instead of sitting in the error. Less noise on the bottom of F means a real treatment effect is easier to see.",
      formulas: [
        { f: "SST = SS<sub>Trt</sub> + SS<sub>Blk</sub> + SSE", name: "Three pieces, not two", use: "One value per treatment in each block" },
        { f: "SS<sub>Trt</sub> = b·Σ(ȳ<sub>treatment</sub> − ȳ)²", name: "Treatments", letters: "b = number of blocks, k = number of treatments. df = k − 1" },
        { f: "SS<sub>Blk</sub> = k·Σ(ȳ<sub>block</sub> − ȳ)²", name: "Blocks", letters: "df = b − 1" },
        { f: "F = MS<sub>Trt</sub> / MSE, &nbsp; df<sub>E</sub> = (k − 1)(b − 1)", name: "Treatment test", use: "H<sub>0</sub>: all treatment means are equal" },
        { f: "SE = √(MSE · 2/b)", name: "Comparing two treatments", letters: "df = (k − 1)(b − 1)", use: "Follow-up, with Bonferroni or Tukey" },
      ],
      learn: ["It is a two-factor ANOVA with one value per cell, so there are no df left for an interaction. You <b>assume</b> treatments work the same way in every block.", "The block F test isn't the question. You chose the blocks because you already expected them to differ.", "Don't drop the blocks if their F is small. The analysis follows the design.", "With 2 treatments, this gives the same answer as the <b>paired t test</b>: F = t².", "The price of blocking is b − 1 error df. It pays off when blocks really differ."],
      shown: { title: "three fertilizers in four fields", body: `
        <p>Each field is a block and gets every fertilizer once. Yields:</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th></th><th>Field 1</th><th>Field 2</th><th>Field 3</th><th>Field 4</th><th>Mean</th></tr></thead><tbody><tr><td>A</td><td>20</td><td>26</td><td>31</td><td>35</td><td>28</td></tr><tr><td>B</td><td>24</td><td>28</td><td>35</td><td>41</td><td>32</td></tr><tr><td>C</td><td>19</td><td>24</td><td>30</td><td>31</td><td>26</td></tr><tr><td>Mean</td><td>21</td><td>26</td><td>32</td><td>35.67</td><td>28.67</td></tr></tbody></table></div>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Source</th><th>SS</th><th>df</th><th>MS</th><th>F</th></tr></thead><tbody><tr><td>Fertilizer</td><td>74.67</td><td>2</td><td>37.33</td><td><b>18.67</b></td></tr><tr><td>Field (block)</td><td>378</td><td>3</td><td>126</td><td>63</td></tr><tr><td>Error</td><td>12</td><td>6</td><td>2</td><td></td></tr><tr><td>Total</td><td>464.67</td><td>11</td><td></td><td></td></tr></tbody></table></div>
        <p>F = 18.67 with df (2, 6), p = 0.003. Reject H<sub>0</sub>: the mean yields are not all equal.</p>
        <p><b>What if you forget the blocks?</b> One-way ANOVA puts the field differences into the error: SSE = 378 + 12 = 390 on 9 df, MSE = 43.33, F = 0.86, p = 0.45. The same data now show nothing.</p>` },
      more: [{ title: "which fertilizers differ?", body: `
        <p>3 comparisons with 95% overall confidence. SE = √(2 × 2/4) = 1. Bonferroni t (df = 6, tail 0.05/6) = 3.287, so the margin is 3.29.</p>
        <p>B − A = 4, B − C = 6, A − C = 2. B beats both of the others. A and C are not significantly different.</p>` }],
      guided: { q: "<p>5 drugs are each tested once on 7 litters of mice (litter = block). SST = 900, SS<sub>Trt</sub> = 240, SS<sub>Blk</sub> = 420. Find F and its df.</p>", steps: ["SSE = 900 − 240 − 420 = 240.", "df: treatments 4, blocks 6, error 4 × 6 = 24. Total 34 = 35 − 1.", "MS<sub>Trt</sub> = 60 and MSE = 10."], ans: "F = 60/10 = 6 with df (4, 24)." },
      checks: [
        { q: "4 treatments, 6 blocks, one value per combination. What are the error df?", opts: ["15", "20", "18", "23"], a: 0, why: "(4 − 1)(6 − 1) = 15." },
        { q: "What usually happens if you ignore the blocks and run a one-way ANOVA?", opts: ["Nothing changes", "The treatment SS shrinks", "The total SS shrinks", "The error grows, so F gets smaller"], a: 3, why: "The block differences move into the error row." },
        { q: "Why can't you test a treatment × block interaction here?", opts: ["Blocks are never random", "There is only one value per cell", "F would be negative", "The blocks are too different"], a: 1, why: "With one value per cell, there is nothing left to measure pure error with." },
      ],
      traps: ["Using N − k error df. That is one-way ANOVA.", "Reporting the block F as the main finding.", "Calling something a block when the treatments weren't randomized inside it."],
      sheet: "RCBD: SST = SSTrt + SSBlk + SSE. dfE = (k-1)(b-1). F = MSTrt/MSE. Ignoring blocks inflates the error. SE for 2 treatments = sqrt(MSE*2/b). k=2 -> paired t.",
    },

    /* ---------- Labs ---------- */
    {
      id: "s-spss", ex: "lab", t: "Running SPSS for the labs",
      vids: [
        ["Research By Design: 01 How to Use SPSS - An Introduction to SPSS for Beginners", "https://www.youtube.com/watch?v=_zFBUfZEBWQ", "10 min"],
        ["Research By Design: 07 Independent Samples t-Tests in SPSS – SPSS for Beginners", "https://www.youtube.com/watch?v=-qGFZFOQx7Q", "8 min"],
        ["Dr. Todd Grande: One-way ANOVA and Post Hoc Test Using SPSS", "https://www.youtube.com/watch?v=ehOWuOcyejI", "8 min"],
        ["Dr. Todd Grande: Interpreting Output for Multiple Regression in SPSS", "https://www.youtube.com/watch?v=WQeAsZxsXdQ", "9 min"],
        ["Dr. Todd Grande: Conducting a Two-Way ANOVA in SPSS", "https://www.youtube.com/watch?v=q4IJtIzgg_Y", "16 min"],
      ],
      plain: "The labs give you a data file and ask for SPSS output and what it means. Almost every analysis follows the same path: pick it from the <b>Analyze</b> menu, move variables into boxes, open one or two side buttons, press OK, then find the right line of output.",
      sym: [
        ["One mean", "Compare Means &gt; One-Sample T Test", "Type μ<sub>0</sub> as the Test Value"],
        ["Paired", "Compare Means &gt; Paired-Samples T Test", "The two measurements are two <b>columns</b>"],
        ["Two groups", "Compare Means &gt; Independent-Samples T Test", "Press <b>Define Groups</b> and type the two codes"],
        ["One-way ANOVA", "Compare Means &gt; One-Way ANOVA", "Buttons: Post Hoc, Contrasts, Options"],
        ["Check normality", "Descriptive Statistics &gt; Explore", "Plots button: normality plots, histogram"],
        ["Regression", "Regression &gt; Linear", "Buttons: Statistics, Plots, Save"],
        ["Two factors, or blocks", "General Linear Model &gt; Univariate", "Buttons: Model, Plots, Post Hoc"],
        ["Rank-based tests", "Nonparametric Tests &gt; Legacy Dialogs", "2 or K Independent Samples, 2 Related Samples"],
      ], symTitle: "Where things are (all under Analyze)", symHead: ["You want", "Menu", "Remember"],
      deep: [
        { title: "setting up the data", body: `
          <p><b>One row per subject, one column per variable.</b> For two independent groups, all the measurements go in one column, and a second column holds the group code (1 or 2). Two side-by-side columns are only for paired data.</p>
          <p>In <b>Variable View</b>, set Measure to Scale for numbers and Nominal for categories. Use Values to give codes names, such as 1 = Control.</p>
          <p>For a log transformation or a dummy variable, use <b>Transform &gt; Compute Variable</b>: <code>LN(price)</code>, or <code>type = 2</code>, which gives 1 when it is true and 0 when it isn't.</p>` },
        { title: "the buttons that matter", body: `
          <p><b>One-Way ANOVA:</b> Options has the descriptives and the homogeneity of variance (Levene) test. Post Hoc has LSD, Bonferroni and Tukey. In Contrasts, enter one coefficient per group, in the order of the group codes, and press Add after each one.</p>
          <p><b>Regression:</b> Statistics has confidence intervals and collinearity (VIF). In Plots, put *ZRESID in Y and *ZPRED in X, and tick the normal probability plot. In Save, prediction intervals called <b>Mean</b> are the confidence interval for the mean, and <b>Individual</b> is the prediction interval. They appear as new columns in the data. To predict at a new x, first add a row with that x and an empty y.</p>
          <p><b>Univariate:</b> the default model includes the interaction. For a <b>blocked design</b>, open Model, build your own terms and add only the two main effects. Otherwise there are no error df left and SPSS gives no F. In Plots, one factor is the horizontal axis and the other is separate lines. Press Add.</p>` },
      ],
      learn: ["<b>Sig.</b> is the p-value. Newer versions show one-sided and two-sided p separately. For a one-sided test with only the two-sided value, halve it <b>if</b> the estimate is on the side of H<sub>a</sub>.", "Sig. = .000 means p &lt; 0.001. Never write p = 0.", "SPSS labels: Between Groups is treatment, Within Groups or Residual is error. In a regression, B is the slope and (Constant) is the intercept.", "In Univariate output, read the rows with your factors' names, Error and <b>Corrected Total</b>. Ignore Corrected Model, Intercept and Total unless asked.", "Menus move a little between versions, so follow the lab instructions on Canvas if they differ."],
      shown: { title: "reading an independent-samples t test", body: `
        <p>Group 1 and group 2 have 12 people each. SPSS gives one table with two rows:</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th></th><th>Levene F</th><th>Levene Sig.</th><th>t</th><th>df</th><th>Two-sided p</th><th>Mean diff.</th></tr></thead><tbody><tr><td>Equal variances assumed</td><td>6.21</td><td>.021</td><td>2.10</td><td>22</td><td>.047</td><td>4.20</td></tr><tr><td>Equal variances not assumed</td><td></td><td></td><td>2.10</td><td>15.9</td><td>.052</td><td>4.20</td></tr></tbody></table></div>
        <p><b>1. Pick the row.</b> Levene's Sig. = .021 is below 0.05, so the variances differ. Use the <b>second</b> row (Welch).</p>
        <p><b>2. Read it.</b> t = 2.10, df = 15.9, p = 0.052.</p>
        <p><b>3. Conclude in context.</b> At the 0.05 level there isn't enough evidence that the two means differ. The first row would have led you to the opposite answer.</p>
        <p>The Levene Sig. is <b>not</b> the p-value for your means.</p>` },
      guided: { q: "<p>You have 5 blocks and 3 treatments, one value in each combination. How do you get the ANOVA table in SPSS?</p>", steps: ["Data: 15 rows, with columns for y, treatment and block.", "Analyze &gt; General Linear Model &gt; Univariate. y is the dependent variable, and treatment and block are fixed factors.", "Model: build terms, main effects only, no interaction."], ans: "Read the treatment row against Error, which has (3 − 1)(5 − 1) = 8 df. If Error shows 0 df, the interaction is still in the model." },
      checks: [
        { q: "You compare the heights of two independent groups. How should the data look?", opts: ["One column for each group", "One row for each group", "One height column and one group column", "Two separate files"], a: 2, why: "One row per person. Two measurement columns would tell SPSS the data are paired." },
        { q: "SPSS shows Sig. = .000. What do you write?", opts: ["p = 0", "p &lt; 0.001", "p &gt; 0.05", "The test failed"], a: 1, why: "It is rounded to three decimals. A p-value is never exactly 0." },
        { q: "In the regression Save window, which interval is for <b>one new person</b>?", opts: ["Mean", "Unstandardized", "Confidence", "Individual"], a: 3, why: "Individual is the prediction interval, and it is the wider one." },
      ],
      links: [["Kent State: Independent samples t test in SPSS", "https://libguides.library.kent.edu/SPSS/IndependentTTest"], ["Kent State: One-way ANOVA in SPSS", "https://libguides.library.kent.edu/SPSS/OneWayANOVA"], ["UCLA: Regression output explained line by line", "https://stats.oarc.ucla.edu/spss/output/regression-analysis/"]],
      traps: ["Reading Levene's Sig. as the answer to the t test.", "Pasting every table into the lab. Include only the output that answers the question.", "Entering contrast coefficients in the wrong order. They follow the group codes.", "Not saving both files: the data (.sav) and the output (.spv)."],
      sheet: "Sig. = p-value, .000 -> p < 0.001. Levene Sig < .05 -> use the 'not assumed' row. Between = treatment, Within/Residual = error. Univariate: use Corrected Total.",
    },
  ],
  guide: { info: "", unit: "sections", sections: [] },   // Study guide
  // Part B of the practice midterm and final: written problems. Self-marked with the guide in each answer.
  practice: {
    note: "Written problems on paper, with a calculator. <b>STAT 151 review:</b> 5 problems, 50 marks, to do before week 1. <b>Midterm Part B:</b> 4 problems, 50 marks, 50 minutes. <b>Final Part B:</b> 6 problems, 100 marks, 120 minutes. Then open the answers and mark yourself. <b>Extra:</b> 2 problems on topics your notes may or may not include. Written to match the syllabus format (short and long answer), not taken from real exams.",
    sets: [["r0", "STAT 151 review"], ["m1", "Midterm Part B"], ["f1", "Final Part B"], ["x1", "Extra: blocks and ranks"]],
    questions: [
      { x: "r0", n: 1, t: "Describe a data set (8 marks)", b: `
        <p>Minutes that 8 students waited for coffee: 3, 5, 5, 6, 7, 8, 9, 29.</p>
        <p><b>(a)</b> Find the mean and the median. [2]<br><b>(b)</b> Find Q1, Q3 and the IQR. [2]<br><b>(c)</b> Is 29 an outlier? Show the rule. [2]<br><b>(d)</b> Which measure of centre and which measure of spread would you report, and why? [2]</p>`, a: `
        <p><b>(a)</b> The sum is 72, so the mean is 72/8 = <b>9</b> [1]. The median is between the 4th and 5th value: (6 + 7)/2 = <b>6.5</b> [1].</p>
        <p><b>(b)</b> Lower half 3, 5, 5, 6: Q1 = 5. Upper half 7, 8, 9, 29: Q3 = 8.5 [1]. IQR = 3.5 [1].</p>
        <p><b>(c)</b> Upper fence: 8.5 + 1.5(3.5) = 13.75 [1]. 29 is above it, so yes [1].</p>
        <p><b>(d)</b> Median and IQR [1], because the outlier pulls the mean and SD up. Seven of the eight people waited 9 minutes or less, so a mean of 9 isn't typical [1].</p>` },
      { x: "r0", n: 2, t: "One value or an average? (10 marks)", b: `
        <p>Bags of rice have a mean of 1000 g and an SD of 12 g, and the weights are normal.</p>
        <p><b>(a)</b> What is the chance that one bag weighs less than 994 g? [3]<br><b>(b)</b> What is the chance that the mean of 16 bags is less than 994 g? [3]<br><b>(c)</b> Explain in one sentence why the answers are different. [2]<br><b>(d)</b> Would (b) still be about right with 16 bags if the weights were very skewed? [2]</p>
        <p>Areas to the left: z = −0.5 gives 0.3085, z = −2 gives 0.0228.</p>`, a: `
        <p><b>(a)</b> z = (994 − 1000)/12 = −0.5 [2], so the chance is <b>0.31</b> [1].</p>
        <p><b>(b)</b> SE = 12/√16 = 3 [1]. z = −6/3 = −2 [1], so the chance is <b>0.023</b> [1].</p>
        <p><b>(c)</b> Averages vary much less than single bags, because heavy and light bags cancel out [2].</p>
        <p><b>(d)</b> Not necessarily [1]. With strong skew, 16 may be too few for the central limit theorem [1].</p>` },
      { x: "r0", n: 3, t: "A full test and interval (14 marks)", b: `
        <p>A phone company says that its battery lasts 20 hours on average. You test 36 phones: x̄ = 18.8 h and s = 3 h. Is the mean different from 20? Use α = 0.05. For df = 35, t* = 2.030.</p>
        <p><b>(a)</b> Write the hypotheses and say what μ is. [3]<br><b>(b)</b> Compute the SE and t. [3]<br><b>(c)</b> The two-sided p-value is 0.022. Conclude in context. [3]<br><b>(d)</b> Compute the 95% interval and interpret it. [3]<br><b>(e)</b> How do (c) and (d) agree? [2]</p>`, a: `
        <p><b>(a)</b> H<sub>0</sub>: μ = 20 [1], H<sub>a</sub>: μ ≠ 20 [1]. μ is the mean battery life of all phones of this model [1].</p>
        <p><b>(b)</b> SE = 3/√36 = 0.5 [1]. t = (18.8 − 20)/0.5 = <b>−2.40</b> [2], with df = 35.</p>
        <p><b>(c)</b> 0.022 &lt; 0.05 [1], so reject H<sub>0</sub> [1]. There is evidence that the mean battery life isn't 20 hours. The data suggest it is less [1].</p>
        <p><b>(d)</b> 18.8 ± 2.030(0.5) = 18.8 ± 1.0 = <b>(17.8, 19.8)</b> [2]. We are 95% confident that the mean battery life of all these phones is between 17.8 and 19.8 hours [1].</p>
        <p><b>(e)</b> 20 is outside the 95% interval [1], so the two-sided test at 0.05 has to reject it [1].</p>` },
      { x: "r0", n: 4, t: "Is it related? (10 marks)", b: `
        <p>200 students were asked where they study and whether they passed a quiz.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th></th><th>Passed</th><th>Failed</th><th>Total</th></tr></thead><tbody><tr><td>Library</td><td>70</td><td>30</td><td>100</td></tr><tr><td>Home</td><td>50</td><td>50</td><td>100</td></tr><tr><td>Total</td><td>120</td><td>80</td><td>200</td></tr></tbody></table></div>
        <p><b>(a)</b> Find P(passed) and P(passed | library). [2]<br><b>(b)</b> State the hypotheses for a chi-square test. [2]<br><b>(c)</b> Find the four expected counts and χ². [4]<br><b>(d)</b> The critical value for df = 1 is 3.84. Can you say that the library helps people pass? [2]</p>`, a: `
        <p><b>(a)</b> 120/200 = 0.60 [1] and 70/100 = 0.70 [1].</p>
        <p><b>(b)</b> H<sub>0</sub>: where they study and passing are independent [1]. H<sub>a</sub>: they are related [1].</p>
        <p><b>(c)</b> 100 × 120/200 = 60 passed and 40 failed in each row [2]. χ² = 10²/60 + 10²/40 + 10²/60 + 10²/40 = 1.67 + 2.5 + 1.67 + 2.5 = <b>8.33</b> [2].</p>
        <p><b>(d)</b> 8.33 &gt; 3.84, so they are related [1]. But nobody was randomly assigned, so you can't say that the library is the cause. Stronger students may simply like the library [1].</p>` },
      { x: "r0", n: 5, t: "Pick the method (8 marks)", b: `
        <p>Name the method for each one. Don't calculate anything. [2 each]</p>
        <p><b>(a)</b> The heart rate of 20 people, sitting and then standing.<br><b>(b)</b> The rent of 40 apartments in Edmonton and 40 in Calgary.<br><b>(c)</b> An estimate of the percentage of students who have a part-time job.<br><b>(d)</b> The exam mark of students in five different lab sections.</p>`, a: `
        <p><b>(a)</b> Paired t [2]: the same people twice.</p>
        <p><b>(b)</b> Two-sample t [2]: two separate groups and a number for each apartment.</p>
        <p><b>(c)</b> Confidence interval for a proportion [2]: yes or no, and \"estimate\".</p>
        <p><b>(d)</b> One-way ANOVA [2]: a number and more than two groups. This is new in STAT 252.</p>` },
      { x: "m1", n: 1, t: "Study design (10 marks)", b: `
        <p>A university wants to know whether a sleep app improves sleep. It emails a random sample of its students. In the replies, students who already use the app sleep 35 minutes longer on average than students who don't (p = 0.004).</p>
        <p><b>(a)</b> Is this an experiment or an observational study? Explain. [2]<br><b>(b)</b> Can the university say the app improves sleep? Name one possible confounder and explain how it could cause this result. [3]<br><b>(c)</b> To whom can the result be generalized? Mention one concern. [2]<br><b>(d)</b> Design an experiment with 80 student volunteers that also deals with the difference between students in residence and students at home. [3]</p>`,
        a: `
        <p><b>(a)</b> Observational [1]. Students chose for themselves whether to use the app; nobody assigned them [1].</p>
        <p><b>(b)</b> No, there was no random assignment [1]. Example: caring about health [1]. Health-conscious students may be more likely to install a sleep app <b>and</b> to go to bed earlier, so they would sleep longer even without it [1].</p>
        <p><b>(c)</b> The students at this university, because the sample was random [1]. Concern: only some people replied, and they may differ from those who didn't (nonresponse) [1].</p>
        <p><b>(d)</b> Block by where they live: residence and home [1]. Within each block, randomly assign half to use the app and half not to [1]. Measure everyone's sleep the same way over the same weeks and compare the groups, taking the blocks into account [1].</p>` },
      { x: "m1", n: 2, t: "Two routes to campus (12 marks)", b: `
        <p>Seven commuters each time two routes to campus, in random order. Times are in minutes.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Commuter</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr></thead><tbody><tr><td>Route A</td><td>28</td><td>35</td><td>30</td><td>41</td><td>33</td><td>27</td><td>38</td></tr><tr><td>Route B</td><td>24</td><td>29</td><td>32</td><td>36</td><td>30</td><td>26</td><td>34</td></tr></tbody></table></div>
        <p>For df = 6, the upper-tail t values are 1.943 (0.05), 2.447 (0.025), 3.143 (0.01) and 3.707 (0.005).</p>
        <p><b>(a)</b> Which procedure should you use, and why? [2]<br><b>(b)</b> Test whether the mean times differ, at α = 0.05. Show all steps. [6]<br><b>(c)</b> Find a 95% confidence interval for the mean difference and interpret it. [3]<br><b>(d)</b> What must be roughly normal here? [1]</p>`,
        a: `
        <p><b>(a)</b> A paired t procedure [1], because the same person timed both routes, so the times come in pairs [1].</p>
        <p><b>(b)</b> Let d = A − B. H<sub>0</sub>: μ<sub>d</sub> = 0, H<sub>a</sub>: μ<sub>d</sub> ≠ 0 [1].<br>Differences: 4, 6, −2, 5, 3, 1, 4, so d̄ = 21/7 = 3 [1].<br>s<sub>d</sub> = √(44/6) = 2.708 [1].<br>SE = 2.708/√7 = 1.024 and t = 3/1.024 = <b>2.93</b>, df = 6 [1].<br>2.93 is between 2.447 and 3.143, so 0.02 &lt; p &lt; 0.05 (exact: 0.026) [1].<br>Reject H<sub>0</sub>: there is evidence that the mean times of the two routes differ [1].</p>
        <p><b>(c)</b> 3 ± 2.447(1.024) [1] = <b>(0.50, 5.50)</b> [1]. We are 95% confident that Route A takes between 0.5 and 5.5 minutes longer than Route B, on average [1].</p>
        <p><b>(d)</b> The population of differences, not the two sets of times [1].</p>` },
      { x: "m1", n: 3, t: "Two fertilizers (12 marks)", b: `
        <p>Plants are randomly assigned to one of two fertilizers. Growth is measured in cm.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Fertilizer</th><th>n</th><th>Mean</th><th>SD</th></tr></thead><tbody><tr><td>1 (new)</td><td>10</td><td>25.4</td><td>3.2</td></tr><tr><td>2 (standard)</td><td>14</td><td>22.1</td><td>2.6</td></tr></tbody></table></div>
        <p>For df = 22, the upper-tail t values are 1.717 (0.05), 2.074 (0.025), 2.508 (0.01) and 2.819 (0.005).</p>
        <p><b>(a)</b> Is it reasonable to pool the variances? [2]<br><b>(b)</b> Test whether the new fertilizer gives <b>more</b> growth on average, at α = 0.05. [7]<br><b>(c)</b> Can you say the fertilizer <b>caused</b> the difference? Why? [1]<br><b>(d)</b> Describe a Type I error in this situation. [2]</p>`,
        a: `
        <p><b>(a)</b> SD ratio = 3.2/2.6 = 1.23 [1], which is less than 2, so pooling is reasonable [1].</p>
        <p><b>(b)</b> H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub>, H<sub>a</sub>: μ<sub>1</sub> &gt; μ<sub>2</sub> [1].<br>s<sub>p</sub>² = [9(3.2²) + 13(2.6²)]/22 = 8.184 [1], so s<sub>p</sub> = 2.861 [1].<br>SE = 2.861√(1/10 + 1/14) = 1.184 [1].<br>t = 3.3/1.184 = <b>2.79</b>, df = 22 [1].<br>2.79 is between 2.508 and 2.819, so 0.005 &lt; p &lt; 0.01 (exact: 0.0054) [1].<br>Reject H<sub>0</sub>: there is strong evidence that the new fertilizer gives more growth on average [1].</p>
        <p><b>(c)</b> Yes, because the plants were randomly assigned [1].</p>
        <p><b>(d)</b> Concluding that the new fertilizer gives more growth [1] when it is really no better than the standard one [1].</p>` },
      { x: "m1", n: 4, t: "Four study spaces (16 marks)", b: `
        <p>24 students are randomly assigned to four study spaces, 6 in each, and then write the same quiz.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Space</th><th>Home</th><th>Café</th><th>Library</th><th>Residence</th></tr></thead><tbody><tr><td>Mean</td><td>70</td><td>74</td><td>81</td><td>75</td></tr><tr><td>SD</td><td>5</td><td>6</td><td>5</td><td>4</td></tr></tbody></table></div>
        <p>For F with df (3, 20), the critical values are 3.10 (0.05) and 4.94 (0.01). For t with df = 20, the tail 0.05/12 value is 2.927 and the tail 0.025 value is 2.086.</p>
        <p><b>(a)</b> Build the full ANOVA table. [6]<br><b>(b)</b> State the hypotheses and your conclusion at α = 0.05. [3]<br><b>(c)</b> Use Bonferroni with 95% overall confidence to say which spaces differ. [3]<br><b>(d)</b> Before the study, the researcher planned to compare the library with the average of the other three. Test this contrast. [4]</p>`,
        a: `
        <p><b>(a)</b> The overall mean is 75. SSB = 6[(−5)² + (−1)² + 6² + 0²] = 372 [1]. SSW = 5(25 + 36 + 25 + 16) = 510 [1]. One mark each for the df, the two mean squares, F and the total row [4].</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Source</th><th>SS</th><th>df</th><th>MS</th><th>F</th></tr></thead><tbody><tr><td>Between</td><td>372</td><td>3</td><td>124</td><td><b>4.86</b></td></tr><tr><td>Within</td><td>510</td><td>20</td><td>25.5</td><td></td></tr><tr><td>Total</td><td>882</td><td>23</td><td></td><td></td></tr></tbody></table></div>
        <p><b>(b)</b> H<sub>0</sub>: all four mean scores are equal. H<sub>a</sub>: at least one mean differs [1]. 4.86 is between 3.10 and 4.94, so 0.01 &lt; p &lt; 0.05 (exact: 0.011) [1]. Reject H<sub>0</sub>: there is evidence that at least one study space has a different mean score [1].</p>
        <p><b>(c)</b> SE = √25.5 · √(1/6 + 1/6) = 2.915 [1]. Margin = 2.927 × 2.915 = 8.53 [1]. Only Library − Home = 11 is larger, so the library's mean is higher than home's, and no other pair differs significantly [1].</p>
        <p><b>(d)</b> L = 81 − (70 + 74 + 75)/3 = 81 − 73 = 8 [1]. SE = √[25.5 × (1 + 3 × 1/9)/6] = 2.380 [1]. t = 8/2.380 = <b>3.36</b>, df = 20 [1]. That is well above 2.086, so p &lt; 0.05 (exact: 0.003): there is strong evidence that the library's mean differs from the average of the others [1].</p>
        <p><b>Notice:</b> the F test was significant, but only one pair was. Bonferroni is strict, and the planned contrast had an easier job because it asks just one question.</p>` },
      { x: "f1", n: 1, t: "Choose the method (15 marks)", b: `
        <p>For each study, name the best procedure and give its degrees of freedom. [3 each]</p>
        <p><b>(a)</b> 18 runners each run 5 km in two brands of shoe, in random order. Do the mean times differ?<br><b>(b)</b> 40 plots are randomly assigned to 5 fertilizers, 8 plots each. Do the mean yields differ?<br><b>(c)</b> For 30 cities, can you predict mean electricity use from average temperature?<br><b>(d)</b> 48 students are randomly assigned to one of 2 teaching methods combined with one of 3 class sizes, 8 per combination. Does the effect of the method depend on class size?<br><b>(e)</b> For 50 houses, does adding 3 location variables improve a model that already has size and age?</p>`,
        a: `
        <p><b>(a)</b> Paired t [2], df = 17 [1]. The same runner uses both shoes.</p>
        <p><b>(b)</b> One-way ANOVA F test [2], df = (4, 35) [1].</p>
        <p><b>(c)</b> Simple linear regression, t test for the slope [2], df = 28 [1]. (F with df (1, 28) is the same test.)</p>
        <p><b>(d)</b> Two-factor ANOVA, F test for the interaction [2], df = (2, 42) [1], because (2 − 1)(3 − 1) = 2 and 6(8 − 1) = 42.</p>
        <p><b>(e)</b> Extra sum of squares F test, full against reduced model [2], df = (3, 44) [1], because the full model has 5 predictors and 50 − 5 − 1 = 44.</p>` },
      { x: "f1", n: 2, t: "Two therapies (12 marks)", b: `
        <p>Patients are randomly assigned to two therapies, and their improvement scores are recorded.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Therapy</th><th>n</th><th>Mean</th><th>SD</th></tr></thead><tbody><tr><td>1</td><td>12</td><td>52.0</td><td>9</td></tr><tr><td>2</td><td>15</td><td>44.5</td><td>4</td></tr></tbody></table></div>
        <p>Upper-tail t values for df = 11: 1.796 (0.05), 2.201 (0.025), 2.718 (0.01), 3.106 (0.005).</p>
        <p><b>(a)</b> Should you pool the variances? [2]<br><b>(b)</b> Test for a difference in means at α = 0.05. Use the smaller of n<sub>1</sub> − 1 and n<sub>2</sub> − 1 for df. [6]<br><b>(c)</b> Find a 95% confidence interval and interpret it. [4]</p>`,
        a: `
        <p><b>(a)</b> SD ratio = 9/4 = 2.25 [1], more than 2, so don't pool: use Welch [1].</p>
        <p><b>(b)</b> H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub>, H<sub>a</sub>: μ<sub>1</sub> ≠ μ<sub>2</sub> [1].<br>SE = √(81/12 + 16/15) [1] = 2.796 [1].<br>t = 7.5/2.796 = <b>2.68</b>, df = 11 [1].<br>2.68 is between 2.201 and 2.718, so 0.02 &lt; p &lt; 0.05 (exact: 0.021) [1].<br>Reject H<sub>0</sub>: there is evidence that the mean improvements differ [1].</p>
        <p><b>(c)</b> 7.5 ± 2.201(2.796) [1] = 7.5 ± 6.15 = <b>(1.35, 13.65)</b> [1]. We are 95% confident that the mean improvement under therapy 1 is between 1.35 and 13.65 points higher [1]. Therapy caused the difference, because assignment was random [1].</p>` },
      { x: "f1", n: 3, t: "Three diets (15 marks)", b: `
        <p>30 people are randomly assigned to three diets, 10 each. The mean cholesterol reductions are 22, 27 and 25, and the mean square within groups is 16.</p>
        <p>F critical values for df (2, 27): 3.35 (0.05) and 5.49 (0.01). The t value for df = 27 with tail 0.05/6 is 2.552.</p>
        <p><b>(a)</b> Build the ANOVA table. [6]<br><b>(b)</b> State the hypotheses and conclude at α = 0.05. [4]<br><b>(c)</b> Use Bonferroni (95% overall) to say which diets differ. [5]</p>`,
        a: `
        <p><b>(a)</b> Overall mean = 24.67 [1]. SSB = 10[(22 − 24.67)² + (27 − 24.67)² + (25 − 24.67)²] = 126.67 [2]. SSW = 27 × 16 = 432 [1]. The df and MSB [1], and F [1].</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Source</th><th>SS</th><th>df</th><th>MS</th><th>F</th></tr></thead><tbody><tr><td>Between</td><td>126.67</td><td>2</td><td>63.33</td><td><b>3.96</b></td></tr><tr><td>Within</td><td>432</td><td>27</td><td>16</td><td></td></tr><tr><td>Total</td><td>558.67</td><td>29</td><td></td><td></td></tr></tbody></table></div>
        <p><b>(b)</b> H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> = μ<sub>3</sub> [1]. H<sub>a</sub>: at least one mean differs [1]. 3.96 is between 3.35 and 5.49, so 0.01 &lt; p &lt; 0.05 (exact: 0.031) [1]. Reject H<sub>0</sub>: there is evidence that at least one diet has a different mean reduction [1].</p>
        <p><b>(c)</b> SE = √16 · √(2/10) = 1.789 [1]. Margin = 2.552 × 1.789 = 4.57 [1]. Differences: 27 − 22 = 5, 25 − 22 = 3, 27 − 25 = 2 [1]. Only diets 1 and 2 differ [1]. Diet 2 has the larger mean reduction, and there isn't enough evidence for the other pairs [1].</p>` },
      { x: "f1", n: 4, t: "Advertising and sales (22 marks)", b: `
        <p>For 12 months, x is advertising ($1000) and y is sales ($1000). x runs from 4 to 16.</p>
        <p>x̄ = 10, ȳ = 50, S<sub>xx</sub> = 80, S<sub>xy</sub> = 200, SST = 640.</p>
        <p>Upper-tail t values for df = 10: 2.228 (0.025), 2.764 (0.01), 3.169 (0.005), 4.587 (0.0005).</p>
        <p><b>(a)</b> Find the fitted line and interpret the slope. [5]<br><b>(b)</b> Build the ANOVA table, then find s and R². [6]<br><b>(c)</b> Test for a linear relationship at α = 0.05 using a t test. [5]<br><b>(d)</b> Find a 95% prediction interval for sales in one month with x = 12. [4]<br><b>(e)</b> The manager wants a prediction for x = 40. What do you say? [2]</p>`,
        a: `
        <p><b>(a)</b> b<sub>1</sub> = 200/80 = 2.5 [1]. b<sub>0</sub> = 50 − 2.5(10) = 25 [1]. ŷ = 25 + 2.5x [1]. Each extra $1,000 of advertising is associated with [1] mean sales about $2,500 higher [1].</p>
        <p><b>(b)</b> SSR = 200²/80 = 500 [1] and SSE = 640 − 500 = 140 [1]. The rest of the table [2]. s = √14 = 3.742 [1]. R² = 500/640 = 0.781 [1].</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Source</th><th>SS</th><th>df</th><th>MS</th><th>F</th></tr></thead><tbody><tr><td>Regression</td><td>500</td><td>1</td><td>500</td><td>35.71</td></tr><tr><td>Residual</td><td>140</td><td>10</td><td>14</td><td></td></tr><tr><td>Total</td><td>640</td><td>11</td><td></td><td></td></tr></tbody></table></div>
        <p><b>(c)</b> H<sub>0</sub>: β<sub>1</sub> = 0, H<sub>a</sub>: β<sub>1</sub> ≠ 0 [1]. SE = 3.742/√80 = 0.418 [1]. t = 2.5/0.418 = <b>5.98</b>, df = 10 [1]. That is larger than 4.587, so p &lt; 0.001 [1]. Reject H<sub>0</sub>: strong evidence of a linear relationship [1]. Check: 5.98² ≈ 35.7 = F.</p>
        <p><b>(d)</b> ŷ = 25 + 2.5(12) = 55 [1]. SE = 3.742√(1 + 1/12 + (12 − 10)²/80) [1] = 3.983 [1]. 55 ± 2.228(3.983) = <b>(46.1, 63.9)</b>, so $46,100 to $63,900 [1].</p>
        <p><b>(e)</b> 40 is far outside the data (4 to 16) [1]. That is extrapolation: there is no evidence that the line continues that far, so don't trust it [1].</p>` },
      { x: "f1", n: 5, t: "Exam marks (18 marks)", b: `
        <p>The exam marks of 40 students are modelled with hours studied, prior GPA, and tutorial (1 = attended, 0 = didn't). SSR = 2700 and SSE = 1800.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Term</th><th>B</th><th>Std. Error</th><th>t</th><th>Sig.</th></tr></thead><tbody><tr><td>(Constant)</td><td>20</td><td></td><td></td><td></td></tr><tr><td>Hours</td><td>1.5</td><td>0.5</td><td>?</td><td>.005</td></tr><tr><td>GPA</td><td>10</td><td>2.5</td><td>4.00</td><td>&lt;.001</td></tr><tr><td>Tutorial</td><td>4</td><td>2.4</td><td>1.67</td><td>.104</td></tr></tbody></table></div>
        <p>F critical values (0.05): 2.87 for df (3, 36) and 3.28 for df (2, 34).</p>
        <p><b>(a)</b> Test the overall model. [4]<br><b>(b)</b> Find the missing t and interpret the coefficient of Hours. [3]<br><b>(c)</b> Interpret the coefficient of Tutorial and say whether it is significant at 0.05. [3]<br><b>(d)</b> Predict the mark of a student with 10 hours, a GPA of 3.0 and tutorials. [2]<br><b>(e)</b> Adding Hours × Tutorial and GPA × Tutorial gives SSE = 1530. Do these two terms help? [6]</p>`,
        a: `
        <p><b>(a)</b> H<sub>0</sub>: all three slopes are 0, H<sub>a</sub>: at least one isn't [1]. F = (2700/3)/(1800/36) = 900/50 = <b>18</b> [1], df = (3, 36) [1]. Larger than 2.87, so reject H<sub>0</sub>: at least one predictor is useful [1].</p>
        <p><b>(b)</b> t = 1.5/0.5 = 3.0 [1]. Each extra hour of study is associated with a mean mark 1.5 higher [1], for students with the same GPA and the same tutorial status [1].</p>
        <p><b>(c)</b> Students who attended tutorials average 4 marks more [1] than those who didn't, with the same hours and GPA [1]. p = 0.104 is above 0.05, so it isn't significant given the other two predictors [1].</p>
        <p><b>(d)</b> 20 + 1.5(10) + 10(3) + 4(1) [1] = <b>69</b> [1].</p>
        <p><b>(e)</b> H<sub>0</sub>: both interaction slopes are 0 [1]. Full model: error df = 40 − 5 − 1 = 34 [1] and MSE = 1530/34 = 45 [1]. F = [(1800 − 1530)/2]/45 [1] = 135/45 = <b>3.0</b>, df (2, 34) [1]. 3.0 &lt; 3.28 (p = 0.063), so fail to reject H<sub>0</sub>: not enough evidence that the effects of hours and GPA depend on tutorials. Keep the simpler model [1].</p>` },
      { x: "f1", n: 6, t: "Fertilizer and soil (18 marks)", b: `
        <p>Two fertilizers are each tested on three soils, with 5 plants per combination (30 plants). Mean growth in cm is below, and MSE = 10.</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th></th><th>Clay</th><th>Loam</th><th>Sand</th><th>Mean</th></tr></thead><tbody><tr><td>Fertilizer 1</td><td>20</td><td>24</td><td>28</td><td>24.00</td></tr><tr><td>Fertilizer 2</td><td>26</td><td>28</td><td>22</td><td>25.33</td></tr><tr><td>Mean</td><td>23</td><td>26</td><td>25</td><td>24.67</td></tr></tbody></table></div>
        <p>SS(fertilizer) = 13.33, SS(soil) = 46.67, SS(interaction) = 206.67. F critical values (0.05): 4.26 for df (1, 24) and 3.40 for df (2, 24). The t value for df = 24 with tail 0.05/6 is 2.574.</p>
        <p><b>(a)</b> Build the ANOVA table. [6]<br><b>(b)</b> Which test do you look at first? Do it and state your conclusion. [4]<br><b>(c)</b> Compare the fertilizers on each soil, with 95% overall confidence. [5]<br><b>(d)</b> Someone says: \"The fertilizers don't differ, because the fertilizer F test isn't significant.\" Explain the mistake. [3]</p>`,
        a: `
        <p><b>(a)</b> df: 1, 2, 2, 24 [2]. SSE = 24 × 10 = 240 [1]. Mean squares [1]. The three F values [2].</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Source</th><th>SS</th><th>df</th><th>MS</th><th>F</th></tr></thead><tbody><tr><td>Fertilizer</td><td>13.33</td><td>1</td><td>13.33</td><td>1.33</td></tr><tr><td>Soil</td><td>46.67</td><td>2</td><td>23.33</td><td>2.33</td></tr><tr><td>Interaction</td><td>206.67</td><td>2</td><td>103.33</td><td><b>10.33</b></td></tr><tr><td>Error</td><td>240</td><td>24</td><td>10</td><td></td></tr><tr><td>Total</td><td>506.67</td><td>29</td><td></td><td></td></tr></tbody></table></div>
        <p><b>(b)</b> The interaction [1]. H<sub>0</sub>: there is no interaction [1]. F = 10.33 is larger than 3.40 (p &lt; 0.001), so reject H<sub>0</sub> [1]. The effect of fertilizer depends on the soil [1].</p>
        <p><b>(c)</b> SE = √(10 × 2/5) = 2 [1]. Margin = 2.574 × 2 = 5.15 [1]. Fertilizer 2 − 1: clay 6, loam 4, sand −6 [1]. Fertilizer 2 is better on clay and fertilizer 1 is better on sand [1]. On loam the difference isn't significant [1].</p>
        <p><b>(d)</b> That test compares averages over the three soils [1]. Fertilizer 2 is 6 higher on clay and 6 lower on sand, so the differences cancel out [1]. With an interaction, compare the fertilizers separately on each soil [1].</p>` },
      { x: "x1", n: 1, t: "Tires on cars (12 marks)", b: `
        <p>4 tire brands are tested on 6 cars. Each car gets all 4 brands, one on each wheel, in random positions. The response is tread wear. SST = 500, SS(brand) = 120, SS(car) = 290.</p>
        <p><b>(a)</b> Name the design, the treatment and the block. [2]<br><b>(b)</b> Build the ANOVA table. [5]<br><b>(c)</b> Test whether the brands differ. The F critical value for df (3, 15) is 3.29. [3]<br><b>(d)</b> A classmate runs a one-way ANOVA instead. Find their F and explain what went wrong. [2]</p>`, a: `
        <p><b>(a)</b> A randomized block design [1]. The brand is the treatment and the car is the block [1].</p>
        <p><b>(b)</b> SSE = 500 − 120 − 290 = 90 [1]. df: 3, 5, 15, total 23 [2]. Mean squares [1]. F for brand [1].</p>
        <div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Source</th><th>SS</th><th>df</th><th>MS</th><th>F</th></tr></thead><tbody><tr><td>Brand</td><td>120</td><td>3</td><td>40</td><td><b>6.67</b></td></tr><tr><td>Car (block)</td><td>290</td><td>5</td><td>58</td><td>9.67</td></tr><tr><td>Error</td><td>90</td><td>15</td><td>6</td><td></td></tr><tr><td>Total</td><td>500</td><td>23</td><td></td><td></td></tr></tbody></table></div>
        <p><b>(c)</b> H<sub>0</sub>: the mean wear is the same for all four brands [1]. 6.67 &gt; 3.29 (p = 0.004), so reject H<sub>0</sub> [1]. At least one brand has a different mean wear [1].</p>
        <p><b>(d)</b> Their SSE = 290 + 90 = 380 on 20 df, so MSE = 19 and F = 40/19 = 2.11 (p = 0.13) [1]. The differences between cars went into the error and hid the brand effect [1].</p>` },
      { x: "x1", n: 2, t: "Ranks instead of means (10 marks)", b: `
        <p>Three teaching methods, 5 students each. The scores are strongly skewed. All 15 scores are ranked together, and the rank sums are 22, 38 and 60.</p>
        <p><b>(a)</b> Which test is this, and why not ANOVA? [2]<br><b>(b)</b> Check that the rank sums are possible. [1]<br><b>(c)</b> Compute the test statistic. [3]<br><b>(d)</b> The χ² critical value for df = 2 is 5.99. Conclude in context. [3]<br><b>(e)</b> The top score was typed as 98 but should be 89, which is still the highest. Does your answer change? [1]</p>`, a: `
        <p><b>(a)</b> Kruskal–Wallis: 3 independent groups [1]. With 5 per group and strong skew, the normality condition of ANOVA is doubtful [1].</p>
        <p><b>(b)</b> 22 + 38 + 60 = 120 = 15(16)/2 [1].</p>
        <p><b>(c)</b> Σ R²/n = (484 + 1444 + 3600)/5 = 1105.6 [1]. H = 12/(15 × 16) × 1105.6 − 3(16) [1] = 55.28 − 48 = <b>7.28</b> [1].</p>
        <p><b>(d)</b> H<sub>0</sub>: scores have the same distribution for all three methods [1]. 7.28 &gt; 5.99 (p = 0.026), so reject H<sub>0</sub> [1]. At least one method tends to give different scores [1].</p>
        <p><b>(e)</b> No. It keeps the same rank [1].</p>` },
    ],
  },

  // Part A: short answers, auto-marked. XQ(topic, question, code/output, options, index of the right answer, why)
  exams: [
    { id: "s252-r0", title: "STAT 151 check-up", sub: "Before week 1 · 22 questions · take it first, then study only the lessons it says you need", min: 35, qs: [
      XQ("151: Data", "Apartment rents have a few very expensive units. The mean is $1,900 and the median is $1,550. Which describes a typical rent better?", "", ["The mean, because it uses every value", "The median, because a few extreme rents pull the mean up", "Either one, they measure the same thing", "Neither, you need the SD"], 1, "Mean above median is a sign of right skew. The median barely moves when there are extreme values."),
      XQ("151: Data", "Find the standard deviation of 2, 4, 6.", "", ["4", "1.63", "2", "8"], 2, "Mean 4, squared distances 4 + 0 + 4 = 8, divided by n − 1 = 2 is 4, and √4 = 2. (1.63 comes from dividing by n.)"),
      XQ("151: Probability", "100 students: 40 play sports, and 10 of those 40 also work. In total, 30 of the 100 work. What is P(works | plays sports)?", "", ["10/40", "10/30", "10/100", "30/100"], 0, "\"Given plays sports\" means you only look at those 40."),
      XQ("151: Probability", "Each of 2 independent alarms works with probability 0.9. What is the chance that at least one works?", "", ["0.81", "0.90", "1.80", "0.99"], 3, "1 − P(both fail) = 1 − 0.1 × 0.1 = 0.99."),
      XQ("151: Random variables", "X is 0 with probability 0.5, 1 with 0.3 and 2 with 0.2. What is the mean of X?", "", ["1", "0.7", "0.33", "1.5"], 1, "0(0.5) + 1(0.3) + 2(0.2) = 0.7."),
      XQ("151: Random variables", "X and Y are independent with SDs of 5 and 12. What is the SD of X − Y?", "", ["7", "17", "13", "−7"], 2, "Variances add, even for a difference: √(25 + 144) = 13."),
      XQ("151: Normal", "Marks are normal with mean 70 and SD 8. What is the z-score of 58?", "", ["−1.5", "1.5", "−12", "−0.67"], 0, "(58 − 70)/8 = −1.5: one and a half SDs below the mean."),
      XQ("151: Normal", "Marks are normal with mean 70 and SD 8. About what percent of students score above 86?", "", ["95%", "5%", "16%", "2.5%"], 3, "86 is 2 SDs above the mean. About 95% are within 2 SDs, so 5% are outside, half of them on each side."),
      XQ("151: Sampling", "s = 12 and n = 36. What is the standard error of the mean?", "", ["12", "2", "0.33", "6"], 1, "12/√36 = 2."),
      XQ("151: Sampling", "Waiting times are very skewed. You take a sample of 80. What is close to normal?", "", ["The 80 waiting times", "The population of waiting times", "The distribution of the sample mean", "Nothing, because the data are skewed"], 2, "That is the central limit theorem. The data themselves stay skewed."),
      XQ("151: Sampling", "Weights have mean 80 kg and SD 10 kg. Which is <b>least</b> likely?", "", ["The mean of 25 people is above 85", "One person is above 85", "The mean of 4 people is above 85", "They are all equally likely"], 0, "The SE for 25 people is 2, so 85 is 2.5 SEs away. For 4 people it is 1 SE, and for one person half an SD."),
      XQ("151: Confidence intervals", "x̄ = 40, s = 6, n = 9 and t* = 2.306. What is the 95% confidence interval?", "", ["40 ± 13.8", "40 ± 2.0", "40 ± 1.5", "40 ± 4.6"], 3, "SE = 6/√9 = 2, and 2.306 × 2 = 4.6."),
      XQ("151: Confidence intervals", "A 95% interval for the mean commute is (22, 28) minutes. Which statement is right?", "", ["95% of people commute between 22 and 28 minutes", "We are 95% confident that the mean commute of the population is between 22 and 28 minutes", "The sample mean has a 95% chance of being between 22 and 28", "95% of samples give this same interval"], 1, "An interval is about the population mean. The sample mean is 25 for certain."),
      XQ("151: Tests", "A shop says that its deliveries take 30 minutes on average. You suspect that they take longer. What are the hypotheses?", "", ["H₀: x̄ = 30, Hₐ: x̄ > 30", "H₀: μ > 30, Hₐ: μ = 30", "H₀: μ = 30, Hₐ: μ > 30", "H₀: μ = 30, Hₐ: μ ≠ 30"], 2, "They are about μ, the equals sign is in H₀, and \"longer\" makes it one-sided."),
      XQ("151: Tests", "x̄ = 33, the claim is μ = 30, s = 10 and n = 25. What is t?", "", ["1.5", "0.3", "3", "7.5"], 0, "SE = 10/√25 = 2, and t = (33 − 30)/2 = 1.5."),
      XQ("151: Tests", "p = 0.15 and α = 0.05. What do you write?", "", ["Accept H₀", "Reject H₀", "H₀ has been proved", "There is not enough evidence for Hₐ"], 3, "0.15 > 0.05, so you fail to reject. You never accept or prove H₀."),
      XQ("151: P-values", "What is a p-value?", "", ["The chance that H₀ is true", "The chance of data at least this extreme if H₀ is true", "The chance that the result was a mistake", "The size of the effect"], 1, "It always starts by assuming that H₀ is true."),
      XQ("151: P-values", "H₀: a bridge is safe. What is a Type II error?", "", ["Closing a safe bridge", "Closing an unsafe bridge", "Keeping an unsafe bridge open", "Keeping a safe bridge open"], 2, "H₀ is false, but you didn't reject it: a miss."),
      XQ("151: Proportions", "60 of 100 people prefer brand A. You test H₀: p = 0.5. What is z?", "", ["2.0", "0.10", "1.0", "2.5"], 0, "SE = √(0.5 × 0.5/100) = 0.05, and z = 0.10/0.05 = 2.0."),
      XQ("151: Chi-square", "In a two-way table, a cell has a row total of 40, a column total of 60 and a grand total of 120. What is the expected count?", "", ["24", "50", "80", "20"], 3, "40 × 60/120 = 20."),
      XQ("151: Which method", "15 patients have their blood pressure measured before and after a treatment. Which method?", "", ["Two-sample t", "Chi-square", "Paired t", "z for proportions"], 2, "The same people twice. Work with the 15 differences."),
      XQ("151: Which method", "t = 2.10 with df = 20. In that row, 2.086 has a one-tail area of 0.025 and 2.528 has 0.01. What is the <b>two-sided</b> p-value?", "", ["Between 0.01 and 0.025", "Between 0.02 and 0.05", "Between 0.05 and 0.10", "Exactly 0.025"], 1, "The one-sided p is between 0.01 and 0.025. Double both for a two-sided test."),
    ] },
    { id: "s252-m1a", title: "Practice midterm, Part A", sub: "Topics 1–3 · 20 questions · then do Part B in the Practice tab", min: 40, qs: [
      XQ("Design", "A school board takes a random sample of 300 students in its city. Students who chose to join a reading club score higher than those who didn't (p = 0.01). What is the strongest valid conclusion?", "", ["The club raises scores for students in the city", "Club membership is associated with higher scores among the city's students", "The club raises scores, but only for these 300 students", "Nothing, because this is not an experiment"], 1, "Students chose the club, so there is no cause claim. The random sample still lets you generalize the association to the city's students."),
      XQ("Design", "Gym members have lower blood pressure than non-members. Which of these could be a confounder?", "", ["Diet quality: members may eat better, and diet affects blood pressure", "The number of people in the study", "The type of blood pressure monitor, which was the same one for every person", "Blood pressure itself"], 0, "A confounder must be tied to both the groups and the response. Diet can be. Something that is identical for everyone can't explain a difference."),
      XQ("Design", "Each of 4 fields is divided into 3 plots. The 3 wheat varieties are randomly assigned to the plots inside each field. What design is this?", "", ["Completely randomized design, with plots as units", "Matched pairs, with fields as the pairs", "Observational study, since fields differ naturally", "Randomized block design, with fields as blocks"], 3, "Randomizing inside each field makes the fields blocks. Matched pairs would need blocks of size 2."),
      XQ("One mean", "n = 36, sample mean 82, s = 12. What is t for testing H₀: μ = 78?", "", ["0.33", "4.00", "2.00", "12.00"], 2, "SE = 12/√36 = 2, so t = (82 − 78)/2 = 2.00. If you got 0.33, you divided by s instead of the SE."),
      XQ("One mean", "A two-sided t test gives t = 2.30 with df = 20. Using this table row, what is the p-value?", "tail area   0.05    0.025   0.01    0.005\ndf = 20     1.725   2.086   2.528   2.845", ["0.01 < p < 0.025", "0.02 < p < 0.05", "0.05 < p < 0.10", "0.005 < p < 0.01"], 1, "2.30 is between 2.086 and 2.528, so one tail is between 0.01 and 0.025. The test is two-sided, so double both."),
      XQ("One mean", "A 95% confidence interval for mean waiting time is (4.2, 6.8) minutes. Which interpretation is correct?", "", ["95% of all customers wait somewhere between 4.2 and 6.8 minutes at this business", "There is a 95% chance that the sample mean is between 4.2 and 6.8 minutes", "95% of future sample means will be between 4.2 and 6.8", "We are 95% confident that the mean wait of all customers is between 4.2 and 6.8 minutes"], 3, "The interval is about the population mean, not single customers and not sample means."),
      XQ("One mean", "H₀ says a new drug has no effect. What would a Type II error be?", "", ["Finding no evidence of an effect when the drug does work", "Finding evidence that the drug works when it really does nothing", "Finding evidence that the drug works when it really does work", "Using too large a sample"], 0, "Type II means failing to reject a false H₀: you missed a real effect. The second option is Type I."),
      XQ("One mean", "You want to cut the margin of error roughly in half, keeping 95% confidence. What should you do to the sample size?", "", ["Double it", "Halve it", "Multiply it by 4", "Multiply it by √2"], 2, "The SE has √n on the bottom, so you need 4 times the n to halve it."),
      XQ("Paired & two-sample", "15 patients each try both drug A and drug B, in random order. Which test do you use?", "", ["Paired t with df = 14", "Paired t with df = 29", "Pooled two-sample t with df = 28", "Welch t with df = 14"], 0, "Each patient gives a pair, so work with 15 differences: df = 15 − 1 = 14."),
      XQ("Paired & two-sample", "Group 1: n = 8, s = 3. Group 2: n = 12, s = 4. What is the pooled variance?", "", ["12.50", "3.50", "3.64", "13.28"], 3, "[7(9) + 11(16)]/18 = 13.28. 12.50 forgets the df weights, and 3.64 is the pooled SD, not the variance."),
      XQ("Paired & two-sample", "SPSS compares two independent groups. What do you conclude about the means at α = 0.01 (two-sided)?", "Levene's test for equality of variances:  Sig. = .003\n\n                              t       df      Sig. (2-tailed)\nEqual variances assumed       2.915   43      .006\nEqual variances not assumed   2.199   15.58   .043", ["Reject H₀, because 0.006 < 0.01", "Fail to reject H₀, because 0.043 > 0.01", "Reject H₀, because 0.003 < 0.01", "Reject H₀, because 0.043 < 0.05"], 1, "Levene's small p-value says the variances differ, so read the second row. 0.003 is about variances, not means."),
      XQ("Paired & two-sample", "A 95% CI for μ₁ − μ₂ is (−1.4, 5.2). What does a two-sided test at α = 0.05 conclude?", "", ["Reject H₀, because most of the interval is positive", "The means are proven equal", "Fail to reject H₀, because the interval contains 0", "You can't tell from an interval"], 2, "0 is a plausible difference, so there is not enough evidence of one. That is not proof that the means are equal."),
      XQ("Assumptions", "Two groups of 12 are both strongly right-skewed. The group with the larger mean also has the larger SD (11 vs 3). What is the best first step?", "", ["Take logs, recheck the plots, then run the t test", "Use the pooled t test, because the group sizes are equal", "Delete the largest values, then run the t test", "Use a paired t test"], 0, "Skew plus spread that grows with the mean is the classic case for a log transformation."),
      XQ("Assumptions", "On the natural-log scale, treatment minus control is 1.10. What does this mean on the original scale?", "", ["The treatment mean is 1.10 units higher", "The treatment median is about 1.10 times the control median", "The treatment mean is about 3 units higher", "The treatment median is about 3 times the control median"], 3, "Undo the log: e^1.10 ≈ 3.0. A difference of logs turns into a ratio."),
      XQ("ANOVA", "An ANOVA compares 5 groups with 40 observations in total. SS(total) = 620 and SS(between) = 200. What is F?", "", ["0.48", "4.17", "3.33", "2.10"], 1, "SSW = 420. MSB = 200/4 = 50 and MSW = 420/35 = 12, so F = 50/12 = 4.17. 0.48 comes from skipping the df."),
      XQ("ANOVA", "4 groups have 8 observations each. What are the degrees of freedom for F?", "", ["(4, 32)", "(3, 31)", "(3, 28)", "(4, 28)"], 2, "I − 1 = 3 and N − I = 32 − 4 = 28. 31 is the total df."),
      XQ("ANOVA", "A one-way ANOVA with 4 groups gives p = 0.004. What can you conclude?", "", ["All four means are different", "The group with the largest sample mean is significantly higher than the rest", "The four variances are different", "At least one mean is different from the others"], 3, "The F test only says the means are not all equal. You need follow-up comparisons to say which ones differ."),
      XQ("ANOVA", "Three groups of 6 have SDs of 2, 3 and 4. What is MSW?", "", ["9.67", "29.00", "3.00", "145.00"], 0, "SSW = 5(4 + 9 + 16) = 145 with 15 df, so MSW = 9.67. 3.00 averages the SDs instead of the variances."),
      XQ("Comparisons & contrasts", "Four groups of 8 have means 30, 34, 37 and 42. MSW = 18 with df = 28. The Bonferroni critical value for all pairs is 2.839. How many pairs differ significantly?", "", ["2", "3", "4", "6"], 1, "SE = √(18 × 2/8) = 2.12, so the margin is 6.02. The differences 12, 8 and 7 are larger. 4 pairs is what you get with unadjusted LSD (margin 4.35)."),
      XQ("Comparisons & contrasts", "Placebo, low dose and high dose each have n = 10, and MSW = 15. What is the SE of the contrast comparing the placebo with the average of the two doses?", "", ["1.22", "1.73", "1.50", "2.25"], 2, "The weights are 1, −½, −½. SE = √[15 × (1 + ¼ + ¼)/10] = √2.25 = 1.50. 1.73 is the SE for a plain pair."),
    ] },
    { id: "s252-fa", title: "Practice final, Part A", sub: "All topics · 25 questions · then do Final Part B in the Practice tab", min: 60, qs: [
      XQ("Design", "Patients choose between two clinics, and recovery times are compared. Which change would allow a cause-and-effect conclusion?", "", ["Using a much larger sample of patients", "Randomly assigning the patients to the clinics", "Randomly sampling patients from each clinic", "Using a smaller significance level"], 1, "Only random assignment balances the other differences, such as how sick the patients are. Random sampling helps you generalize."),
      XQ("Design", "Four treatments are each used once in each of 5 fields. What is the main reason for using the fields as blocks?", "", ["To avoid having to randomize", "To make the sample larger", "To let fields be compared with each other", "To remove field-to-field differences from the error"], 3, "Comparing treatments inside each field takes out the differences between fields, so treatment effects are easier to see. You still randomize within each field."),
      XQ("One mean", "n = 20, sample mean 14.2, s = 2.5. Test H₀: μ = 15 against a two-sided alternative. What is the p-value?", "tail area   0.10    0.05    0.025\ndf = 19     1.328   1.729   2.093", ["0.10 < p < 0.20", "0.05 < p < 0.10", "0.025 < p < 0.05", "p > 0.20"], 0, "t = −0.8/(2.5/√20) = −1.43. One tail is between 0.05 and 0.10, and a two-sided test doubles it."),
      XQ("Paired & two-sample", "9 pairs have a mean difference of 2.4 and an SD of the differences of 3.0. What is the 95% confidence interval for the mean difference? (t* = 2.306)", "", ["(1.40, 3.40)", "(−4.52, 9.32)", "(0.09, 4.71)", "(0.44, 4.36)"], 2, "SE = 3/√9 = 1, so 2.4 ± 2.306. (0.44, 4.36) wrongly uses 1.96, and (−4.52, 9.32) forgets to divide by √9."),
      XQ("Paired & two-sample", "The alternative is μ₁ > μ₂, and the sample mean of group 1 is larger. What is the p-value?", "Levene's test for equality of variances:  Sig. = .410\n\n                              t       df      Sig. (2-tailed)\nEqual variances assumed       1.900   28      .068\nEqual variances not assumed   1.870   24.3    .074", ["0.068", "0.034", "0.037", "0.410"], 1, "Levene's p-value is large, so use the first row. The test is one-sided and the difference is in the right direction: 0.068/2 = 0.034."),
      XQ("Paired & two-sample", "Group 1: n = 9, s = 6. Group 2: n = 16, s = 2. What is the standard error of the difference without pooling?", "", ["4.25", "2.67", "1.60", "2.06"], 3, "√(36/9 + 4/16) = √4.25 = 2.06. The answer 4.25 forgets the square root."),
      XQ("Assumptions", "On the natural-log scale, the difference in means is 0.47 with 95% CI (0.18, 0.76). What is the interval for the ratio of medians?", "", ["(1.20, 2.14)", "(0.18, 0.76)", "(1.18, 1.76)", "(0.84, 0.47)"], 0, "e^0.18 = 1.20 and e^0.76 = 2.14. The estimate is e^0.47 = 1.60."),
      XQ("ANOVA", "5 groups have 10 observations each. SS(between) = 96 and SS(within) = 270. What is F?", "", ["0.36", "3.20", "4.00", "2.81"], 2, "MSB = 96/4 = 24 and MSW = 270/45 = 6, so F = 4.00."),
      XQ("ANOVA", "In an ANOVA, the residual plot fans out as the group means get larger. What should you try first?", "", ["A log transformation of the response", "Removing the group with the largest mean", "Using a smaller significance level", "Ignoring it, because only normality matters"], 0, "Spread that grows with the mean is the classic case for logs. Recheck the plot afterwards."),
      XQ("ANOVA", "A one-way ANOVA with 3 groups gives p = 0.21. What is the best conclusion?", "", ["The three population means are equal", "At least one mean differs", "The equal-variance assumption fails", "There is not enough evidence that the means differ"], 3, "A large p-value never proves that means are equal."),
      XQ("Comparisons & contrasts", "You compare all pairs of 4 groups using Bonferroni with 95% overall confidence. What tail area do you use for t*?", "", ["0.0125", "0.0042", "0.0083", "0.0250"], 1, "There are 6 pairs, so the tail is 0.05/(2 × 6) = 0.0042. 0.0083 forgets the 2."),
      XQ("Comparisons & contrasts", "Means: placebo 20, drug A 26, drug B 30. n = 8 each and MSW = 12. What is t for comparing the average of the two drugs with the placebo?", "", ["4.62", "2.67", "5.33", "8.00"], 2, "L = 28 − 20 = 8. SE = √[12 × (1 + ¼ + ¼)/8] = 1.5, so t = 5.33. 4.62 uses the SE of a plain pair."),
      XQ("Simple regression", "The mean of x is 8, the mean of y is 40, Sxx = 24 and Sxy = 84. What is the fitted line?", "", ["ŷ = 12 + 3.5x", "ŷ = 3.5 + 12x", "ŷ = 40 + 3.5x", "ŷ = 37.7 + 0.29x"], 0, "Slope = 84/24 = 3.5. Intercept = 40 − 3.5(8) = 12."),
      XQ("Simple regression", "A simple regression with n = 20 gives a slope of 1.8 with standard error 0.6. What are t and its df?", "", ["3.0 with df 19", "1.08 with df 18", "0.33 with df 19", "3.0 with df 18"], 3, "t = 1.8/0.6 = 3.0, and df = n − 2 = 18."),
      XQ("Simple regression", "The correlation between x and y is −0.70. What percent of the variation in y does the regression on x explain?", "", ["70%", "49%", "30%", "−49%"], 1, "R² = (−0.70)² = 0.49. It can't be negative."),
      XQ("Simple regression", "Which question needs a prediction interval?", "", ["What is the mean price of all 10-year-old cars?", "How much does the mean price drop per year?", "What price will this one 10-year-old car sell for?", "Is there a linear relationship between age and price?"], 2, "It is about a single new value. The first one needs a confidence interval for a mean."),
      XQ("Simple regression", "ŷ = 25 + 2.5x. One observation is x = 6, y = 37. What is its residual?", "", ["3", "40", "−3", "12"], 2, "ŷ = 25 + 15 = 40, and the residual is y − ŷ = 37 − 40 = −3."),
      XQ("Multiple regression", "A model with 4 predictors is fitted to 60 observations. What are the error degrees of freedom?", "", ["56", "55", "58", "59"], 1, "n − p − 1 = 60 − 4 − 1 = 55."),
      XQ("Multiple regression", "Salary ($1000) = 30 + 2(years) + 5(degree) + 0.1(age). How do you interpret the 2?", "", ["Mean salary rises $2,000 per extra year, for people with the same degree status and age", "Each person's salary rises by exactly $2,000 per year", "Mean salary is $2,000 when years is 0", "Years explains 2% of the variation in salary"], 0, "Say \"mean\" and hold the other predictors fixed."),
      XQ("Multiple regression", "The full model has SSE = 450 with 45 error df. Dropping 2 predictors gives SSE = 540. What is F for testing those two?", "", ["9.00", "3.75", "2.25", "4.50"], 3, "(540 − 450)/2 = 45, and MSE of the full model = 450/45 = 10. F = 4.5 with df (2, 45)."),
      XQ("Multiple regression", "ŷ = 12 + 3x + 4D − xD, where D is 0 or 1. What is the line for the group with D = 1?", "", ["ŷ = 12 + 3x", "ŷ = 16 + 3x", "ŷ = 16 + 2x", "ŷ = 12 + 2x"], 2, "Intercept 12 + 4 = 16 and slope 3 − 1 = 2."),
      XQ("Multiple regression", "The overall F test has p < 0.001, but both predictors have large individual p-values. What is the most likely reason?", "", ["The two predictors are strongly related to each other", "Neither predictor is related to y", "The sample is too large", "The residuals are normal"], 0, "This is multicollinearity: together they explain y, but neither adds much once the other is in the model."),
      XQ("Two-factor ANOVA", "Factor A has 3 levels, B has 4 levels, and there are 3 units per cell. What are the df for the interaction and for error?", "", ["12 and 24", "6 and 24", "6 and 35", "7 and 23"], 1, "(3 − 1)(4 − 1) = 6 and 12(3 − 1) = 24."),
      XQ("Two-factor ANOVA", "The cell means at level A1 are 10 (B1) and 14 (B2). At A2, the B1 mean is 13. If there is no interaction at all, what is the A2, B2 mean?", "", ["14", "16", "18", "17"], 3, "Without an interaction, going from B1 to B2 adds 4 at every level of A: 13 + 4 = 17."),
      XQ("Two-factor ANOVA", "The interaction is significant (p = 0.002), but neither main effect is. What should you do next?", "", ["Conclude that neither factor matters", "Compare the levels of one factor separately at each level of the other", "Remove the interaction and test the main effects again", "Compare the overall averages for each factor"], 1, "The effect of each factor depends on the other. Effects in opposite directions can cancel in the averages."),
    ] },
  ],

  // Exam review tab: notes and fresh drill questions for each topic you miss.
  review: {
    topics: {
      "151: Data": { html: "<p>The SD is a typical distance from the mean: square the distances, add them, divide by <b>n − 1</b>, take the root. With skew or outliers use the median and IQR.</p><p>See the lesson <b>Describing data</b>.</p>",
        drill: [{ q: "One value in a data set changes from 50 to 500. Which one barely changes?", c: "", o: ["The mean", "The SD", "The median", "The range"], a: 2, w: "The median only cares about the order, not about how far away the extremes are." }] },
      "151: Probability": { html: "<p>Always ask <b>out of whom?</b> \"Given\" shrinks the group. For \"at least one\", do 1 − P(none).</p><p>See the lesson <b>Probability basics</b>.</p>",
        drill: [{ q: "P(A) = 0.6, P(B) = 0.3 and P(A and B) = 0.1. What is P(A or B)?", c: "", o: ["0.8", "0.9", "1.0", "0.18"], a: 0, w: "0.6 + 0.3 − 0.1. The overlap was counted twice." }] },
      "151: Random variables": { html: "<p>The mean is each value times its chance, added up. <b>Variances add</b> for independent variables, SDs never do.</p><p>See the lesson <b>Random variables and the binomial</b>.</p>",
        drill: [{ q: "You guess on 20 questions with 4 options each. How many do you expect to get right?", c: "", o: ["4", "10", "1", "5"], a: 3, w: "np = 20 × 0.25 = 5." }] },
      "151: Normal": { html: "<p>z = (value − mean)/SD: how many SDs away. The table gives the area to the <b>left</b>. Sketch it and shade what you want.</p><p>See the lesson <b>The normal curve and z-scores</b>.</p>",
        drill: [{ q: "The area to the left of z = 0.8 is 0.788. What is P(Z &gt; 0.8)?", c: "", o: ["0.788", "0.212", "0.288", "0.8"], a: 1, w: "1 − 0.788 = 0.212." }] },
      "151: Sampling": { html: "<p>SD = spread of people. <b>SE = SD/√n</b> = spread of sample means. If the question is about an average, use the SE. For large n, the mean is about normal even if the data aren't.</p><p>See the lesson <b>Sampling distributions</b>. It is the most important one in the review.</p>",
        drill: [{ q: "With n = 25 the SE is 4. Which n gives an SE of 2?", c: "", o: ["50", "12", "100", "625"], a: 2, w: "Half the SE needs 4 times the data." }] },
      "151: Confidence intervals": { html: "<p>estimate ± t* × SE. For 95%, use the 0.025 column with df = n − 1. It is about the <b>mean of everybody</b>, not about single people.</p><p>See the lesson <b>Confidence intervals</b>.</p>",
        drill: [{ q: "Which change makes a confidence interval narrower?", c: "", o: ["Going from 95% to 90% confidence", "Going from 95% to 99% confidence", "Taking fewer people", "Data with a larger SD"], a: 0, w: "Less confidence needs a smaller net." }] },
      "151: Tests": { html: "<p>Five steps: hypotheses about μ, SE, (estimate − claim)/SE, p-value, conclusion in words. p ≤ α: reject. Otherwise there is <b>not enough evidence</b>.</p><p>See the lesson <b>Hypothesis tests, step by step</b>.</p>",
        drill: [{ q: "x̄ = 96, the claim is μ = 100, and SE = 2. What is t?", c: "", o: ["2", "−4", "−0.04", "−2"], a: 3, w: "(96 − 100)/2 = −2." }] },
      "151: P-values": { html: "<p>\"<b>If H<sub>0</sub> were true</b>, how often would I see something this extreme?\" Type I is a false alarm (α). Type II is a miss (β).</p><p>See the lesson <b>What a p-value really says</b>.</p>",
        drill: [{ q: "A study of a million people gets p = 0.0001 for a difference of 0.01 cm. What can you say?", c: "", o: ["The difference is large", "There is probably a real difference, but it is too small to matter", "There is no difference", "H<sub>0</sub> has a 0.01% chance of being true"], a: 1, w: "A small p-value says that an effect is probably real, not that it is big." }] },
      "151: Proportions": { html: "<p>Yes/no data: use z. In a test, the SE uses the <b>claimed</b> p<sub>0</sub>. In an interval, it uses your p̂.</p><p>See the lesson <b>Proportions</b>.</p>",
        drill: [{ q: "p̂ = 0.2 and n = 400. What is the SE for a confidence interval?", c: "", o: ["0.02", "0.0004", "0.2", "0.01"], a: 0, w: "√(0.2 × 0.8/400) = √0.0004 = 0.02." }] },
      "151: Chi-square": { html: "<p>Compare the counts with what you expect if nothing is going on. E = row × column / total, df = (r − 1)(c − 1). A <b>large</b> value means reject.</p><p>See the lesson <b>Chi-square tests for counts</b>.</p>",
        drill: [{ q: "What is the df for a table with 2 rows and 5 columns?", c: "", o: ["10", "5", "4", "9"], a: 2, w: "(2 − 1)(5 − 1) = 4." }] },
      "151: Which method": { html: "<p>Ask what each person gave you (a number, yes/no, a category), then how many groups, then whether it is a test or an estimate. The columns of the t table are <b>one-tail</b> areas.</p><p>See the lesson <b>Which method, and how to read the tables</b>.</p>",
        drill: [{ q: "Is there a relationship between program (arts, science, business) and living on campus (yes or no)?", c: "", o: ["Paired t", "Two-sample t", "ANOVA", "Chi-square for independence"], a: 3, w: "Two categories for each person, so you have a table of counts." }] },
      "Design": { html: "<p>Ask two separate questions. <b>Were treatments randomly assigned?</b> If yes, you can claim cause. <b>Were units randomly sampled?</b> If yes, you can generalize to that population.</p><p>A confounder must link to both the groups and the response. See the lessons <b>Studies, cause and scope</b> and <b>Building a good experiment</b>.</p>",
        drill: [{ q: "50 volunteers are randomly split between two diets. Diet A leads to more weight loss (p = 0.02). You can conclude:", c: "", o: ["Diet A works better for all adults", "Diet A is only associated with weight loss", "Diet A caused more weight loss in people like these volunteers", "Nothing, because they volunteered"], a: 2, w: "Random assignment gives cause. No random sample limits who it applies to." }] },
      "One mean": { html: "<p>Every t statistic is (estimate − claim)/SE, and for one mean SE = s/√n. For a two-sided test, <b>double</b> the tail area from the table.</p><p>A confidence interval is about the population mean, not individual values. See <b>One mean: tests and intervals</b>.</p>",
        drill: [{ q: "n = 64, sample mean 50, s = 16. What is t for H₀: μ = 53?", c: "", o: ["−1.50", "−0.19", "1.50", "−12.00"], a: 0, w: "SE = 16/8 = 2, so t = (50 − 53)/2 = −1.50. Keep the sign." }] },
      "Paired & two-sample": { html: "<p>If the rows belong together, it is <b>paired</b>: subtract, then run a one-sample t on the differences with df = pairs − 1.</p><p>If the groups are separate, pool when the SDs are similar and use Welch when they aren't. In SPSS, Levene's test only picks the row. See <b>Paired data</b> and <b>Two independent groups</b>.</p>",
        drill: [{ q: "By hand, which conservative df do you use for a Welch test with n₁ = 9 and n₂ = 13?", c: "", o: ["20", "12", "22", "8"], a: 3, w: "Use the smaller of n₁ − 1 = 8 and n₂ − 1 = 12." }] },
      "Assumptions": { html: "<p>Check independence (think about the design), normality (Q–Q plot), equal spread (SD ratio) and outliers. Right skew with spread that grows with the mean suggests <b>logs</b>, and results then come back as <b>ratios of medians</b>. See <b>Checking assumptions and fixing problems</b>.</p>",
        drill: [{ q: "The 95% CI for a difference on the natural-log scale is (0, 0.693). On the original scale, the ratio of medians is between:", c: "", o: ["0 and 0.693", "1 and 2", "0 and 2", "1 and 1.693"], a: 1, w: "e^0 = 1 and e^0.693 ≈ 2. Convert both ends." }] },
      "ANOVA": { html: "<p>Fill in the table in order: <b>df</b> (I − 1, N − I), then <b>SS</b> (between + within = total), then <b>MS</b> = SS/df, then <b>F</b> = MSB/MSW.</p><p>A small p-value only says at least one mean differs. See <b>One-way ANOVA</b>.</p>",
        drill: [{ q: "F = 4.5 and MSB = 36. What is the pooled SD?", c: "", o: ["8", "2.83", "6", "162"], a: 1, w: "MSW = 36/4.5 = 8, and the pooled SD is √8 = 2.83." }] },
      "Comparisons & contrasts": { html: "<p>For all pairs, c = I(I − 1)/2 and the Bonferroni tail is α/(2c). Always use MSW from the whole ANOVA.</p><p>Contrast weights add to 0, and the SE uses the <b>squared</b> weights. See <b>Which means differ?</b> and <b>Contrasts</b>.</p>",
        drill: [{ q: "You make all pairwise comparisons of 5 groups with Bonferroni at 95% overall. What tail area do you look up?", c: "", o: ["0.005", "0.025", "0.01", "0.0025"], a: 3, w: "c = 5 × 4/2 = 10, so the tail is 0.05/(2 × 10) = 0.0025." }] },
      "Simple regression": { html: "<p>Slope = S<sub>xy</sub>/S<sub>xx</sub> and intercept = ȳ − b<sub>1</sub>x̄. Test the slope with t = b<sub>1</sub>/SE and df = n − 2. Residual = observed − predicted.</p><p>A mean needs a confidence interval, and a single new value needs the wider prediction interval. See the four lessons in <b>Topic 4</b>.</p>",
        drill: [{ q: "Regression: SST = 200 and SSE = 50. What is R²?", c: "", o: ["0.25", "0.75", "4.00", "0.50"], a: 1, w: "1 − 50/200 = 0.75. 0.25 is the part left unexplained." }] },
      "Multiple regression": { html: "<p>Error df = n − p − 1. Interpret every slope with the other predictors <b>held fixed</b>. To test several slopes together, compare SSE for the full and reduced models, and divide by the MSE of the <b>full</b> model.</p><p>See the four lessons in <b>Topic 5</b>.</p>",
        drill: [{ q: "How many indicator variables do you need for a season variable (winter, spring, summer, fall)?", c: "", o: ["1", "4", "3", "2"], a: 2, w: "One fewer than the number of groups. The fourth season is the reference." }] },
      "Two-factor ANOVA": { html: "<p>df: a − 1, b − 1, (a − 1)(b − 1), and ab(r − 1) for error. Test the <b>interaction first</b>. If it is significant, compare cell means instead of overall averages.</p><p>See the two lessons in <b>Topic 6</b>.</p>",
        drill: [{ q: "MS(interaction) = 42, MS(A) = 90 and MSE = 14. What is F for the interaction?", c: "", o: ["3.00", "0.47", "6.43", "2.14"], a: 0, w: "Every F in the table divides by MSE: 42/14 = 3." }] },
    },
    miss: {},
  },

  // Grade tab. Weights and letter cut-offs from the Fall 2026 syllabus (cut-offs are "tentative" there).
  grade: {
    note: "Fall 2026 weights. Your final mark is the higher of the two schemes, so this page always uses the better one. Homework and labs: enter total marks earned ÷ total possible, as a %.",
    parts: [
      { name: "Homework", weight: 10, note: "5 assignments" },
      { name: "Labs", weight: 10, note: "4 SPSS lab assignments" },
      { name: "Midterm", weight: 30, note: "Topics 1–3" },
      { name: "Final", weight: 50, note: "cumulative" },
    ],
    schemes: [
      { name: "midterm 30% + final 50%", weights: [10, 10, 30, 50] },
      { name: "midterm 15% + final 65%", weights: [10, 10, 15, 65] },
    ],
    scale: [[95, "A+"], [90, "A"], [85, "A-"], [80, "B+"], [75, "B"], [70, "B-"], [65, "C+"], [60, "C"], [56, "C-"], [53, "D+"], [50, "D"]],
  },
});
