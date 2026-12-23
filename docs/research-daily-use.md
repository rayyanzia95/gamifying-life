# What makes an app like this easy to open and tick every day

Researched 2026-12-23. Each point: what was found, how sure it is, and what it means for this app. Most sources were read
as abstracts, official pages or summaries, not full papers; where that matters it says so.

## 1. The cost of logging is the first reason people stop
- People quit trackers mostly because collecting the data is a hassle. Many stops are accidental lapses, not decisions, and
  people then feel guilty. (Survey of 193 people and 12 interviews: [Epstein et al., CHI 2016](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5428074/))
- **Here:** what is due now goes first and takes one tap. On a phone, Home used to show about 700 px of ring and levels
  before the first thing to tick. Coming back after a gap must feel normal: no backlog, no guilt.

## 2. Habits attach to stable moments, and take about two months
- Medians of 59 to 66 days across studies, with people ranging from 4 to 335. "21 days" has no real support.
  ([2024 review](https://pubmed.ncbi.nlm.nih.gov/39685110/)) Doing it in the same context predicts more automaticity.
  ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC9226889/))
- Plans of the form "when X, I will Y" have a medium to large effect: d = 0.65 over 94 studies
  ([Gollwitzer and Sheeran](https://cancercontrol.cancer.gov/brp/constructs/implementation_intentions/ii5.html)); smaller for exercise, g = 0.31
  ([review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8149892)).
- **Here:** the five prayers are the steadiest moments in his day. Habits hang on them: "after Fajr, adhkar and Quran",
  "after Isha, journal". The day is organised by prayer, not by category.

## 3. Writing it down works by itself
- Prompting people to monitor progress improved goal attainment: d = 0.40, 138 studies, about 20,000 people, more when it was
  physically recorded. ([Harkin et al. 2016](https://eprints.whiterose.ac.uk/id/eprint/91437/))
- **Here:** the tick is the product. Everything else exists to make ticking easy and worth looking back at.

## 4. Never show a broken streak
- Seven studies: seeing an intact streak keeps people going, and seeing a broken one makes them less likely to continue than
  if it wasn't pointed out. Being able to repair it softens this. ([Silverman and Barasch, JCR 2023](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb))
- Goals with a small built-in reserve ("7 days, 2 skips") kept people going after a miss; in a field test, up to 40% more days
  on target. People try not to spend the reserve. ([Sharif and Shu](https://anderson-review.ucla.edu/emergency-reserves/))
- **Here:** pauses already forgive a miss. Say it as something he holds ("1 spare day this week"), not something he lost. Show
  the best run and the total, never "streak lost" or a 0 with a flame beside it.

## 5. Points help a little; feeling able and in charge helps more
- Gamified learning beat plain learning by a small amount (g = 0.257, 35 interventions). What held it back was a lack of
  felt competence and choice. ([2023 meta-analysis](https://link.springer.com/article/10.1007/s11423-023-10337-7))
- **Here:** XP stays quiet. Let him choose: which habits hang on which prayer, what shows on Home, when to rest.

## 6. Feedback: instant, short, and only as loud as the moment
- About 100 ms feels instant; simple feedback should run about 100 ms and most animation 100 to 500 ms.
  ([NN/g](https://nngroup.com/articles/animation-duration))
- "Juicy" effects are enjoyable, but too much of it lowered people's sense of competence. (CHI 2024,
  [Kao et al.](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d))
- **Here:** a press shows at once, always. A tick is small, a finished day is bigger, a level is biggest and rare.

## 7. Buttons must look like buttons
- With weak cues (flat text, ghost buttons) people took 22% longer looking for what to click.
  ([NN/g eye tracking](https://nngroup.com/articles/flat-ui-less-attention-cause-uncertainty))
- Thumb targets need about 9 to 10 mm. ([Parhi et al.](https://dx.doi.org/10.1145/1152215.1152260), [NN/g](https://www.nngroup.com/articles/touch-target-size/))
- **Here:** things you press have a visible face and edge and move when pressed; things you read don't. 44 px or more, and the
  most-used controls in the lower half on a phone.

## 8. Head starts, finish lines and clean pages
- A loyalty card with 2 of 10 stamps already filled was finished by 34%, against 19% for an empty 8-stamp card.
  ([Nunes and Drèze 2006](https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf); one study, no replication found)
- Gym visits and goal setting rise after a new week, month or term.
  ([Dai, Milkman and Riis 2014](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf))
- **Here:** say how little is left ("2 to go"), not how much is missing. Sunday, the 1st and a new term each open as a clean page.

## 9. A picture you glance at keeps the goal alive
- UbiFit Garden: flowers on the phone's home screen grew with each week's activity. Over three months (28 people, through the
  winter holidays) those with the garden kept their activity up, and it dropped for those without it.
  ([Consolvo et al. 2008](https://makeabilitylab.cs.washington.edu/media/publications/Consolvo_ActivitySensingInTheWildAFieldTrialOfUbifitGarden_CHI2008.pdf))
- Very stylised pictures are read less accurately ([JMIR 2026](https://mhealth.jmir.org/2026/1/e81972/PDF)), so a number stays beside them.
- **Here:** one living picture of today at the top of Home, that anyone could read in a second.

## What this app should not do
Guilt messages, red for a missed day, countdowns to losing something, surprise rewards to pull him back, or notifications for
their own sake. They can lift opens for a while; they work against why he built this.
