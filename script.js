// ==========================================
// HABITLY - WEEK 3
// Streaks, Weekly Chart and Filters
// ==========================================

const STORAGE_KEY = "habitly-habits";

// Default habits
const defaultHabits = [
  { id: "habit-water", name: "Drink Water", emoji: "💧", completedDates: [] },
  { id: "habit-reading", name: "Read a Book", emoji: "📚", completedDates: [] },
  { id: "habit-exercise", name: "Exercise", emoji: "🏃", completedDates: [] },
  { id: "habit-meditation", name: "Meditate", emoji: "🧘", completedDates: [] },
  { id: "habit-writing", name: "Write", emoji: "✍️", completedDates: [] }
];

// Fallback quotes
const fallbackQuotes = [
  {
    quote: "Small steps every day lead to big changes.",
    author: "Unknown"
  },
  {
    quote: "It always seems impossible until it's done.",
    author: "Nelson Mandela"
  },
  {
    quote: "Great things are done by a series of small things brought together.",
    author: "Vincent van Gogh"
  }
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


// ==========================================
// 1. DATE FUNCTIONS
// ==========================================

// Returns a local date as YYYY-MM-DD.
// daysAgo = 0 means today.
// daysAgo = 1 means yesterday.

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
// 2. STREAK CALCULATION
// ==========================================

function calculateStreak(completedDates) {
  if (!Array.isArray(completedDates) || completedDates.length === 0) {
    return 0;
  }

  const completedSet = new Set(completedDates);

  // If today is completed, start from today.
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
// 3. LOCAL STORAGE
// ==========================================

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

    const isValid =
      Array.isArray(parsedHabits) &&
      parsedHabits.every((habit) =>
        habit &&
        typeof habit.id === "string" &&
        typeof habit.name === "string" &&
        typeof habit.emoji === "string" &&
        Array.isArray(habit.completedDates) &&
        habit.completedDates.every((date) =>
          typeof date === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(date)
        )
      );

    return isValid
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
// 4. FORM MESSAGES
// ==========================================

function showFormMessage(message, type = "error") {
  formMessage.textContent = message;
  formMessage.classList.toggle("success", type === "success");
}


// ==========================================
// 5. UPDATE CURRENT DATE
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
// 6. CREATE HABIT CARD
// ==========================================

function createHabitCard(habit) {
  const card = document.createElement("article");
  card.className = "habit-card";

  // Emoji
  const emoji = document.createElement("span");
  emoji.className = "emoji";
  emoji.textContent = habit.emoji;

  // Habit Name
  const title = document.createElement("h3");
  title.textContent = habit.name;

  // Completion Status
  const isCompleted = habit.completedDates.includes(getTodayDate());

  const status = document.createElement("p");
  status.textContent = isCompleted
    ? "Completed today"
    : "Not completed yet";

  // Streak
  const streak = calculateStreak(habit.completedDates);

  const streakText = document.createElement("p");
  streakText.className = "habit-streak";
  streakText.textContent = `🔥 ${streak} day${streak === 1 ? "" : "s"} streak`;

  // Action Buttons
  const actions = document.createElement("div");
  actions.className = "habit-actions";

  // Complete Button
  const completeButton = document.createElement("button");

  completeButton.type = "button";
  completeButton.className = isCompleted
    ? "complete-button completed"
    : "complete-button";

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

  deleteButton.addEventListener("click", () => {
    deleteHabit(habit.id);
  });

  actions.append(completeButton, deleteButton);

  card.append(
    emoji,
    title,
    status,
    streakText,
    actions
  );

  return card;
}


// ==========================================
// 7. HABIT FILTERS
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
// 8. RENDER HABITS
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
// 9. SUMMARY STATISTICS
// ==========================================

function updateSummary() {
  const today = getTodayDate();

  // Done Today
  const completedToday = habits.filter((habit) =>
    habit.completedDates.includes(today)
  ).length;

  doneTodayElement.textContent =
    `${completedToday}/${habits.length}`;

  // Best Streak: highest current streak across habits
  const bestStreak = habits.reduce((highest, habit) => {
    return Math.max(
      highest,
      calculateStreak(habit.completedDates)
    );
  }, 0);

  bestStreakElement.textContent =
    `${bestStreak} day${bestStreak === 1 ? "" : "s"}`;

  // This Week: total completed habit-days / possible habit-days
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
// 10. WEEKLY PROGRESS CHART
// ==========================================

function renderWeeklyChart() {
  weeklyChart.replaceChildren();

  const today = getTodayDate();

  // Display the last seven days, oldest first.
  for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {

    const date = getDateString(daysAgo);

    const completedCount = habits.filter((habit) =>
      habit.completedDates.includes(date)
    ).length;

    // Prevent division by zero.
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

    // Percentage Label
    const percentageLabel = document.createElement("span");

    percentageLabel.className = "chart-percentage";
    percentageLabel.textContent = `${percentage}%`;

    // Bar Track
    const barTrack = document.createElement("div");

    barTrack.className = "chart-bar-track";

    // Actual Bar
    const bar = document.createElement("div");

    bar.className = "chart-bar";
    bar.style.height = `${percentage}%`;

    // Accessibility
    bar.setAttribute("role", "img");
    bar.setAttribute(
      "aria-label",
      `${percentage}% habits completed on ${dayName}`
    );

    barTrack.appendChild(bar);

    // Day Label
    const dayLabel = document.createElement("span");

    dayLabel.className = "chart-label";
    dayLabel.textContent = isToday ? "Today" : dayName;

    dayContainer.append(
      percentageLabel,
      barTrack,
      dayLabel
    );

    weeklyChart.appendChild(dayContainer);
  }
}


// ==========================================
// 11. ADD HABIT
// ==========================================

function addHabit(name, emoji) {
  const cleanName = name.trim();

  if (!cleanName) {
    showFormMessage("Please enter a habit name.");
    habitNameInput.focus();
    return;
  }

  // Check for duplicate habits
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

  // Add new habit
  habits.push({
    id: `habit-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name: cleanName,
    emoji: emoji,
    completedDates: []
  });

  const saved = saveHabits();

  renderHabits();

  habitForm.reset();

  // Reset selected emoji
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
// 12. COMPLETE / UNCOMPLETE HABIT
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

  // Keeps the selected filter active.
  renderHabits();
}


// ==========================================
// 13. DELETE HABIT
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

  // Keeps the selected filter active.
  renderHabits();
}


// ==========================================
// 14. EMOJI SELECTION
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
// 15. DAILY QUOTE API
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
// 16. EVENT LISTENERS
// ==========================================

// Add Habit Form
habitForm.addEventListener("submit", (event) => {
  event.preventDefault();

  addHabit(habitNameInput.value, selectedEmoji);
});

// Emoji Selection
emojiOptions.addEventListener("click", chooseEmoji);

// Filter Selection
filterButtons.forEach((button) => {
  button.addEventListener("click", chooseFilter);
});


// ==========================================
// 17. INITIALIZE APPLICATION
// ==========================================

updateDate();

updateFilterButtons();

renderHabits();

loadDailyQuote();

// ==========================================
// END OF HABITLY WEEK 3
// ==========================================
