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

const habitsList = document.getElementById("habits-list");
const habitForm = document.getElementById("habit-form");
const habitNameInput = document.getElementById("habit-name");
const formMessage = document.getElementById("form-message");
const doneTodayElement = document.getElementById("done-today");
const currentDateElement = document.getElementById("current-date");
const emojiOptions = document.getElementById("emoji-options");
const quoteText = document.getElementById("quote-text");
const quoteAuthor = document.getElementById("quote-author");

let selectedEmoji = "🌱";
let habits = loadHabits();

function getTodayDate() {
  return new Date().toLocaleDateString("en-CA");
}

function loadHabits() {
  try {
    const savedHabits = localStorage.getItem(STORAGE_KEY);

    if (savedHabits === null) {
      return defaultHabits.map((habit) => ({ ...habit, completedDates: [] }));
    }

    const parsedHabits = JSON.parse(savedHabits);
    const isValid = Array.isArray(parsedHabits) && parsedHabits.every((habit) =>
      habit &&
      typeof habit.id === "string" &&
      typeof habit.name === "string" &&
      typeof habit.emoji === "string" &&
      Array.isArray(habit.completedDates)
    );

    return isValid ? parsedHabits : defaultHabits.map((habit) => ({ ...habit, completedDates: [] }));
  } catch (error) {
    console.error("Could not load saved habits:", error);
    return defaultHabits.map((habit) => ({ ...habit, completedDates: [] }));
  }
}

function saveHabits() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    return true;
  } catch (error) {
    console.error("Could not save habits:", error);
    showFormMessage("Your changes could not be saved in this browser. Please check your storage settings.");
    return false;
  }
}

function showFormMessage(message, type = "error") {
  formMessage.textContent = message;
  formMessage.classList.toggle("success", type === "success");
}

function updateDate() {
  currentDateElement.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}

function createHabitCard(habit) {
  const card = document.createElement("article");
  card.className = "habit-card";

  const emoji = document.createElement("span");
  emoji.className = "emoji";
  emoji.textContent = habit.emoji;

  const title = document.createElement("h3");
  title.textContent = habit.name;

  const isCompleted = habit.completedDates.includes(getTodayDate());
  const status = document.createElement("p");
  status.textContent = isCompleted ? "Completed today" : "Not completed yet";

  const actions = document.createElement("div");
  actions.className = "habit-actions";

  const completeButton = document.createElement("button");
  completeButton.type = "button";
  completeButton.className = isCompleted ? "complete-button completed" : "complete-button";
  completeButton.textContent = isCompleted ? "✓ Completed" : "Complete";
  completeButton.setAttribute("aria-pressed", String(isCompleted));
  completeButton.addEventListener("click", () => toggleComplete(habit.id));

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-button";
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", () => deleteHabit(habit.id));

  actions.append(completeButton, deleteButton);
  card.append(emoji, title, status, actions);

  return card;
}

function renderHabits(habitArray) {
  habitsList.replaceChildren();

  if (habitArray.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-state";
    emptyMessage.textContent = "You haven't added any habits yet. Add your first habit above and start building a routine! 🌱";
    habitsList.appendChild(emptyMessage);
  } else {
    habitArray.forEach((habit) => {
      habitsList.appendChild(createHabitCard(habit));
    });
  }

  updateSummary(habitArray);
}

function updateSummary(habitArray) {
  const today = getTodayDate();
  const completedCount = habitArray.filter((habit) =>
    habit.completedDates.includes(today)
  ).length;

  doneTodayElement.textContent = `${completedCount}/${habitArray.length}`;
}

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
    showFormMessage("That habit already exists. Try a different name.");
    habitNameInput.focus();
    return;
  }

  habits.push({
    id: `habit-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name: cleanName,
    emoji,
    completedDates: []
  });

  const saved = saveHabits();
  renderHabits(habits);
  habitForm.reset();
  habitNameInput.focus();
  if (saved) {
    showFormMessage("Habit added successfully!", "success");
  }
}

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
  renderHabits(habits);
}

function deleteHabit(habitId) {
  const habit = habits.find((item) => item.id === habitId);

  if (!habit) return;

  const confirmed = window.confirm(`Are you sure you want to delete "${habit.name}"?`);

  if (!confirmed) return;

  habits = habits.filter((item) => item.id !== habitId);
  saveHabits();
  renderHabits(habits);
}

function chooseEmoji(event) {
  const button = event.target.closest("button[data-emoji]");

  if (!button) return;

  selectedEmoji = button.dataset.emoji;

  emojiOptions.querySelectorAll(".emoji-option").forEach((option) => {
    const isSelected = option === button;
    option.classList.toggle("selected", isSelected);
    option.setAttribute("aria-pressed", String(isSelected));
  });
}

async function loadDailyQuote() {
  quoteText.textContent = "Loading...";
  quoteAuthor.textContent = "";

  try {
    const response = await fetch("https://dummyjson.com/quotes/random");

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
    console.error("Could not fetch the daily quote:", error);
    const fallback = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
    quoteText.textContent = `“${fallback.quote}”`;
    quoteAuthor.textContent = `— ${fallback.author}`;
  }
}

habitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addHabit(habitNameInput.value, selectedEmoji);
});

emojiOptions.addEventListener("click", chooseEmoji);

updateDate();
renderHabits(habits);
loadDailyQuote();
