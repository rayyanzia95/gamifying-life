// Home's Health card: the sleep dial, three meals, workouts this week, water and creatine. It writes through the
// same pure writers as the Health page (log-health.js), so both show the same data.
// Needs home-log.js (card + row helpers), log-health.js, sleep-dial.js, score-health.js, config.js.

// Meals rated today, as { logged, total } for the card's count.
function mealsLogged(events, today) {
  const day = events.find(e => isDiet(e) && e.date === today);
  return { logged: DIET.meals.filter(meal => day?.[meal.id]).length, total: DIET.meals.length };
}

// Tapping the picked rating clears it, as on the Health page.
function homeMeal(meal, picked, rating) {
  const clearing = rating.id === picked;
  homeCommit(events => logSaveDiet(events, todayString(), { [meal.id]: clearing ? undefined : rating.id }),
    clearing ? `${meal.name} cleared` : `${meal.name} ${rating.name.toLowerCase()}`);
}

function homeMealRow(meal, picked) {
  const options = DIET.ratings.map(rating => ({ label: rating.name, on: rating.id === picked, key: `${meal.id}-${rating.id}` }));
  const pills = pillGroup(options, (_, index) => homeMeal(meal, picked, DIET.ratings[index]));
  pills.classList.add("hl-right");
  const row = document.createElement("div");
  row.className = "hl-row";
  row.append(homeText("hl-t", ""), homeText("hl-label", meal.name), pills);
  return row;
}

function homeWorkoutRow(events, today) {
  const sessions = sessionDates(events, weekStart(today)).length;
  const onStep = delta => homeCommit(
    all => (delta > 0 ? logAddSession(all, todayString()) : logRemoveSession(all, todayString())),
    delta > 0 ? "Workout logged" : "Workout removed");
  return stepperRow("Workout", sessions, `${sessions} of ${EXERCISE.perWeek}`, onStep, "this week", { key: "workout" });
}

function homeWaterRow(day) {
  const glasses = day?.water ?? 0;
  const onStep = delta => homeCommit(events => logStepWater(events, todayString(), delta), `Water ${delta > 0 ? "+" : "-"}1`);
  return stepperRow("Water", glasses, `${glasses} / ${DIET.water.glasses}`, onStep, "glasses", { key: "water" });
}

function homeCreatineRow(day) {
  const on = Boolean(day?.creatine);
  return tickRow("Creatine", on, () => homeCommit(
    events => logSaveDiet(events, todayString(), { creatine: on ? undefined : true }), `Creatine ${on ? "unticked" : "ticked"}`),
  { key: "creatine" });
}

function drawHomeHealth(events) {
  const today = todayString();
  const day = events.find(e => isDiet(e) && e.date === today);
  const { logged, total } = mealsLogged(events, today);
  const card = homeCard("health", "Health", `${logged} / ${total} meals`);
  const block = document.createElement("div");
  drawSleepBlock(events, block, homeCommit);
  card.append(block, ...DIET.meals.map(meal => homeMealRow(meal, day?.[meal.id])),
    homeWorkoutRow(events, today), homeWaterRow(day), homeCreatineRow(day));
  return card;
}

registerHomeCard(drawHomeHealth);
