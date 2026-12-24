// ==========================================
// HABITLY - daily habit tracker
// ==========================================

const STORAGE_KEY = "habitly-habits";

const defaultHabits = [
  { id: "habit-water", name: "Drink Water", emoji: "💧", completedDates: [] },
  { id: "habit-reading", name: "Read a Book", emoji: "📚", completedDates: [] },
  { id: "habit-exercise", name: "Exercise", emoji: "🏃", completedDates: [] },
  { id: "habit-meditation", name: "Meditate", emoji: "🧘", completedDates: [] },
  { id: "habit-writing", name: "Write", emoji: "✍️", completedDates: [] }
];

const fallbackQuotes = [
  { quote: "Small steps every day lead to big changes.", author: "Unknown" },
  { quote: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { quote: "Great things are done by a series of small things brought together.", author: "Vincent van Gogh" }
];

// DOM Elements
const habitsList = document.getElementById("habits-list");
const habitForm = document.getElementById("habit-form");
const habitNameInput = document.getElementById("habit-name");
const formMessage = document.getElementById("form-message");

const doneTodayElement = document.getElementById("done-today");
const bestStreakElement = document.getElementById("best-streak");
const thisWeekElement = document.getElementById("this-week");

const currentDateElement = document.getElementById("current-date");
const emojiOptions = document.getElementById("emoji-options");

const quoteText = document.getElementById("quote-text");
const quoteAuthor = document.getElementById("quote-author");

const weeklyChart = document.getElementById("weekly-chart");
const filterButtons = document.querySelectorAll(".filter-button");

// Application State
let selectedEmoji = "🌱";
let activeFilter = "all";
let habits = loadHabits();
const shownCards = new Set();
const lastStreaks = new Map();
let chartHeights = [];
let justCompletedId = null;


// ==========================================
// DATE FUNCTIONS
// ==========================================

function getDateString(daysAgo = 0) {
  const date = new Date();

  date.setDate(date.getDate() - daysAgo);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTodayDate() {
  return getDateString(0);
}


// ==========================================
// STREAK CALCULATION
// ==========================================

function calculateStreak(completedDates) {
  if (!Array.isArray(completedDates) || completedDates.length === 0) {
    return 0;
  }

  const completedSet = new Set(completedDates);

  // Start from today if completed.
  // Otherwise, start from yesterday.

  let daysAgo = completedSet.has(getTodayDate()) ? 0 : 1;

  let streak = 0;

  while (completedSet.has(getDateString(daysAgo))) {
    streak++;
    daysAgo++;
  }

  return streak;
}


// ==========================================
// LOCAL STORAGE
// ==========================================

function isValidHabits(list) {
  return Array.isArray(list) && list.every((habit) =>
    habit &&
    typeof habit.id === "string" &&
    typeof habit.name === "string" &&
    typeof habit.emoji === "string" &&
    Array.isArray(habit.completedDates) &&
    habit.completedDates.every((date) =>
      typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
    )
  );
}

function loadHabits() {
  try {
    const savedHabits = localStorage.getItem(STORAGE_KEY);

    if (savedHabits === null) {
      return defaultHabits.map((habit) => ({
        ...habit,
        completedDates: []
      }));
    }

    const parsedHabits = JSON.parse(savedHabits);

    return isValidHabits(parsedHabits)
      ? parsedHabits
      : defaultHabits.map((habit) => ({
          ...habit,
          completedDates: []
        }));

  } catch (error) {
    console.error("Could not load saved habits:", error);

    return defaultHabits.map((habit) => ({
      ...habit,
      completedDates: []
    }));
  }
}

function saveHabits() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    return true;

  } catch (error) {
    console.error("Could not save habits:", error);

    showFormMessage(
      "Your changes could not be saved. Please check your browser storage settings."
    );

    return false;
  }
}


// ==========================================
// FORM MESSAGES
// ==========================================

function showFormMessage(message, type = "error") {
  formMessage.textContent = message;
  formMessage.classList.toggle("success", type === "success");
}


// ==========================================
// UPDATE CURRENT DATE
// ==========================================

function updateDate() {
  currentDateElement.textContent = new Date().toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long"
    }
  );
}


// ==========================================
// CREATE HABIT CARD
// ==========================================

function createHabitCard(habit) {
  const card = document.createElement("article");
  card.className = "habit-card";
  card.dataset.id = habit.id;
  if (!shownCards.has(habit.id)) {
    card.classList.add("fade-in");
    shownCards.add(habit.id);
  }

  const emoji = document.createElement("span");
  emoji.className = "emoji";
  emoji.textContent = habit.emoji;

  const title = document.createElement("h3");
  title.textContent = habit.name;

  const isCompleted = habit.completedDates.includes(getTodayDate());

  const status = document.createElement("p");
  status.textContent = isCompleted
    ? "Completed today"
    : "Not completed yet";

  const streak = calculateStreak(habit.completedDates);

  const streakText = document.createElement("p");
  streakText.className = "habit-streak";
  streakText.textContent =
    `🔥 ${streak} day${streak === 1 ? "" : "s"} streak`;

  if (lastStreaks.has(habit.id) && lastStreaks.get(habit.id) !== streak) {
    streakText.classList.add("bump");
  }
  lastStreaks.set(habit.id, streak);

  const actions = document.createElement("div");
  actions.className = "habit-actions";

  // Complete Button
  const completeButton = document.createElement("button");

  completeButton.type = "button";
  completeButton.className = isCompleted
    ? "complete-button completed"
    : "complete-button";

  if (habit.id === justCompletedId) completeButton.classList.add("pop");

  completeButton.textContent = isCompleted
    ? "✓ Completed"
    : "Complete";

  completeButton.setAttribute("aria-pressed", String(isCompleted));

  completeButton.addEventListener("click", () => {
    toggleComplete(habit.id);
  });

  // Delete Button
  const deleteButton = document.createElement("button");

  deleteButton.type = "button";
  deleteButton.className = "delete-button";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", `Delete ${habit.name}`);

  deleteButton.addEventListener("click", () => {
    deleteHabit(habit.id);
  });

  actions.append(completeButton, deleteButton);

  // 28-day history, oldest to newest
  const history = document.createElement("div");
  history.className = "history";
  history.setAttribute("role", "img");
  let daysDone = 0;

  for (let daysAgo = 27; daysAgo >= 0; daysAgo--) {
    const date = getDateString(daysAgo);
    const done = habit.completedDates.includes(date);
    const cell = document.createElement("span");
    cell.className = done ? "done" : "";
    cell.title = `${date}: ${done ? "done" : "not done"}`;
    if (done) daysDone++;
    history.appendChild(cell);
  }

  history.setAttribute("aria-label", `Done on ${daysDone} of the last 28 days`);

  card.append(emoji, title, status, streakText, history, actions);

  return card;
}


// ==========================================
// HABIT FILTERS
// ==========================================

function getFilteredHabits() {
  const today = getTodayDate();

  if (activeFilter === "done") {
    return habits.filter((habit) =>
      habit.completedDates.includes(today)
    );
  }

  if (activeFilter === "pending") {
    return habits.filter((habit) =>
      !habit.completedDates.includes(today)
    );
  }

  return habits;
}

function updateFilterButtons() {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;

    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function chooseFilter(event) {
  const button = event.target.closest(".filter-button");

  if (!button) return;

  activeFilter = button.dataset.filter;

  updateFilterButtons();
  renderHabits();
}


// ==========================================
// RENDER HABITS
// ==========================================

function renderHabits() {
  habitsList.replaceChildren();

  const filteredHabits = getFilteredHabits();

  if (habits.length === 0) {
    const emptyMessage = document.createElement("p");

    emptyMessage.className = "empty-state";
    emptyMessage.textContent =
      "You haven't added any habits yet. Add your first habit and start building a routine! 🌱";

    habitsList.appendChild(emptyMessage);

  } else if (filteredHabits.length === 0) {
    const emptyMessage = document.createElement("p");

    emptyMessage.className = "empty-state";

    emptyMessage.textContent =
      activeFilter === "done"
        ? "No habits completed today. You can do this! 💪"
        : "Great job! You have no pending habits today. 🎉";

    habitsList.appendChild(emptyMessage);

  } else {
    filteredHabits.forEach((habit) => {
      habitsList.appendChild(createHabitCard(habit));
    });
  }

  updateSummary();
  renderWeeklyChart();
}


// ==========================================
// SUMMARY STATISTICS
// ==========================================

function updateSummary() {
  const today = getTodayDate();

  // Done Today
  const completedToday = habits.filter((habit) =>
    habit.completedDates.includes(today)
  ).length;

  doneTodayElement.textContent =
    `${completedToday}/${habits.length}`;

  // Best Streak
  const bestStreak = habits.reduce((highest, habit) => {
    return Math.max(
      highest,
      calculateStreak(habit.completedDates)
    );
  }, 0);

  const bestText = `${bestStreak} day${bestStreak === 1 ? "" : "s"}`;

  if (bestStreakElement.textContent !== bestText) {
    bestStreakElement.textContent = bestText;
    bestStreakElement.classList.remove("bump");
    void bestStreakElement.offsetWidth; // restarts the animation
    bestStreakElement.classList.add("bump");
  }

  // This Week
  if (habits.length === 0) {
    thisWeekElement.textContent = "0%";
    return;
  }

  let totalCompletions = 0;

  for (let daysAgo = 0; daysAgo < 7; daysAgo++) {
    const date = getDateString(daysAgo);

    totalCompletions += habits.filter((habit) =>
      habit.completedDates.includes(date)
    ).length;
  }

  const possibleCompletions = habits.length * 7;

  const weeklyPercentage = Math.round(
    (totalCompletions / possibleCompletions) * 100
  );

  thisWeekElement.textContent = `${weeklyPercentage}%`;
}


// ==========================================
// WEEKLY PROGRESS CHART
// ==========================================

function renderWeeklyChart() {
  weeklyChart.replaceChildren();

  const today = getTodayDate();

  // Last 7 days, oldest to newest.
  for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {

    const date = getDateString(daysAgo);

    const completedCount = habits.filter((habit) =>
      habit.completedDates.includes(date)
    ).length;

    const percentage = habits.length === 0
      ? 0
      : Math.round((completedCount / habits.length) * 100);

    const dayDate = new Date(`${date}T12:00:00`);

    const dayName = dayDate.toLocaleDateString("en-IN", {
      weekday: "short"
    });

    const isToday = date === today;

    // Chart Day
    const dayContainer = document.createElement("div");

    dayContainer.className = isToday
      ? "chart-day today"
      : "chart-day";

    // Percentage
    const percentageLabel = document.createElement("span");

    percentageLabel.className = "chart-percentage";
    percentageLabel.textContent = `${percentage}%`;

    // Bar Track
    const barTrack = document.createElement("div");

    barTrack.className = "chart-bar-track";

    // Bar
    const bar = document.createElement("div");

    bar.className = "chart-bar";
    const index = 6 - daysAgo;
    bar.style.height = `${chartHeights[index] || 0}%`;
    chartHeights[index] = percentage;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      bar.style.height = `${percentage}%`;
    }));

    bar.setAttribute("role", "img");

    bar.setAttribute(
      "aria-label",
      `${percentage}% habits completed on ${dayName}`
    );

    barTrack.appendChild(bar);

    // Weekday Label
    const dayLabel = document.createElement("span");

    dayLabel.className = "chart-label";

    // Always show Mon, Tue, Wed etc.
    // Today is highlighted using the CSS class.
    dayLabel.textContent = dayName;

    dayContainer.append(
      percentageLabel,
      barTrack,
      dayLabel
    );

    weeklyChart.appendChild(dayContainer);
  }
}


// ==========================================
// ADD HABIT
// ==========================================

function addHabit(name, emoji) {
  const cleanName = name.trim();

  if (!cleanName) {
    showFormMessage("Please enter a habit name.");
    habitNameInput.focus();
    return;
  }

  const duplicate = habits.some((habit) =>
    habit.name.trim().toLowerCase() === cleanName.toLowerCase()
  );

  if (duplicate) {
    showFormMessage(
      "That habit already exists. Try a different name."
    );

    habitNameInput.focus();
    return;
  }

  habits.push({
    id: `habit-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name: cleanName,
    emoji: emoji,
    completedDates: []
  });

  const saved = saveHabits();

  renderHabits();

  habitForm.reset();

  // Reset emoji selection
  selectedEmoji = "🌱";

  emojiOptions.querySelectorAll(".emoji-option").forEach((option) => {
    const isSelected = option.dataset.emoji === selectedEmoji;

    option.classList.toggle("selected", isSelected);
    option.setAttribute("aria-pressed", String(isSelected));
  });

  habitNameInput.focus();

  if (saved) {
    showFormMessage("Habit added successfully!", "success");
  }
}


// ==========================================
// COMPLETE / UNCOMPLETE HABIT
// ==========================================

function toggleComplete(habitId) {
  const habit = habits.find((item) => item.id === habitId);

  if (!habit) return;

  const today = getTodayDate();

  const dateIndex = habit.completedDates.indexOf(today);

  if (dateIndex === -1) {
    habit.completedDates.push(today);
  } else {
    habit.completedDates.splice(dateIndex, 1);
  }

  saveHabits();

  justCompletedId = dateIndex === -1 ? habit.id : null;
  renderHabits();
  justCompletedId = null;

  // Keep keyboard focus on the button that was pressed
  habitsList.querySelector(`[data-id="${CSS.escape(habitId)}"] .complete-button`)?.focus();
}


// ==========================================
// DELETE HABIT
// ==========================================

function deleteHabit(habitId) {
  const habit = habits.find((item) => item.id === habitId);

  if (!habit) return;

  const confirmed = window.confirm(
    `Are you sure you want to delete "${habit.name}"?`
  );

  if (!confirmed) return;

  habits = habits.filter((item) => item.id !== habitId);

  saveHabits();

  // Preserve selected filter
  renderHabits();
}


// ==========================================
// EMOJI SELECTION
// ==========================================

function chooseEmoji(event) {
  const button = event.target.closest("button[data-emoji]");

  if (!button) return;

  selectedEmoji = button.dataset.emoji;

  emojiOptions.querySelectorAll(".emoji-option").forEach((option) => {
    const isSelected = option === button;

    option.classList.toggle("selected", isSelected);

    option.setAttribute(
      "aria-pressed",
      String(isSelected)
    );
  });
}


// ==========================================
// DAILY QUOTE API
// ==========================================

async function loadDailyQuote() {
  quoteText.textContent = "Loading...";
  quoteAuthor.textContent = "";

  try {
    const response = await fetch(
      "https://dummyjson.com/quotes/random"
    );

    if (!response.ok) {
      throw new Error("Quote request failed");
    }

    const data = await response.json();

    if (!data.quote || !data.author) {
      throw new Error("Quote response was incomplete");
    }

    quoteText.textContent = `“${data.quote}”`;
    quoteAuthor.textContent = `— ${data.author}`;

  } catch (error) {
    console.error("Could not fetch daily quote:", error);

    const fallback = fallbackQuotes[
      Math.floor(Math.random() * fallbackQuotes.length)
    ];

    quoteText.textContent = `“${fallback.quote}”`;
    quoteAuthor.textContent = `— ${fallback.author}`;
  }
}


// ==========================================
// THEME
// ==========================================

const themeToggle = document.getElementById("theme-toggle");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme(theme) {
  const isDark = theme === "dark";

  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
}

function savedTheme() {
  try {
    return localStorage.getItem("habitly-theme");
  } catch (error) {
    return null;
  }
}

themeToggle.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";

  applyTheme(theme);

  try {
    localStorage.setItem("habitly-theme", theme);
  } catch (error) {
    console.error("Could not save theme:", error);
  }
});

systemDark.addEventListener("change", (event) => {
  if (!savedTheme()) applyTheme(event.matches ? "dark" : "light");
});

applyTheme(document.documentElement.dataset.theme);


// ==========================================
// EVENT LISTENERS
// ==========================================

habitForm.addEventListener("submit", (event) => {
  event.preventDefault();

  addHabit(habitNameInput.value, selectedEmoji);
});

emojiOptions.addEventListener("click", chooseEmoji);

filterButtons.forEach((button) => {
  button.addEventListener("click", chooseFilter);
});


// ==========================================
// BACKUP (EXPORT / IMPORT)
// ==========================================

const importFile = document.getElementById("import-file");
const backupMessage = document.getElementById("backup-message");

document.getElementById("export-button").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(habits, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `habitly-backup-${getTodayDate()}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
});

document.getElementById("import-button").addEventListener("click", () => importFile.click());

importFile.addEventListener("change", async () => {
  const file = importFile.files[0];
  if (!file) return;

  try {
    const data = JSON.parse(await file.text());
    if (!isValidHabits(data)) throw new Error("Invalid backup");
    if (!window.confirm("Replace your current habits with this backup?")) return;

    habits = data;
    const saved = saveHabits();
    renderHabits();
    backupMessage.textContent = saved ? "Backup restored." : "Restored, but could not be saved.";
  } catch (error) {
    backupMessage.textContent = "That file is not a valid Habitly backup.";
  } finally {
    importFile.value = ""; // allows picking the same file again
  }
});


// ==========================================
// REFRESH WHEN THE DAY CHANGES
// ==========================================

let shownDay = getTodayDate();

function refreshIfNewDay() {
  if (getTodayDate() === shownDay) return;
  shownDay = getTodayDate();
  updateDate();
  renderHabits();
}

setInterval(refreshIfNewDay, 60000);
document.addEventListener("visibilitychange", refreshIfNewDay);


// ==========================================
// INITIALIZE APPLICATION
// ==========================================

updateDate();

updateFilterButtons();

renderHabits();

loadDailyQuote();
