(() => {
  const STORAGE_KEY = "spellwise-state-v1";
  const defaults = {
    words: window.INITIAL_WORDS.map((word, index) => ({
      ...word,
      id: `starter-${index}`,
      correct: 0,
      attempts: 0,
      lastPracticed: null
    })),
    history: [],
    lastPracticeDate: null,
    streak: 0
  };

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
  const normalize = (value) => value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  const shuffle = (items) => {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const target = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[target]] = [copy[target], copy[index]];
    }
    return copy;
  };
  const todayKey = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  };
  const yesterdayKey = () => {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };

  let state = loadState();
  let quiz = null;
  let selectedMeaning = null;
  let answerChecked = false;
  let dailyWord = state.words[Math.floor(Date.now() / 86400000) % state.words.length] || null;
  let toastTimer;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.words)) {
        let loaded = { ...defaults, ...saved, history: Array.isArray(saved.history) ? saved.history : [] };
        if (loaded.seedVersion !== window.INITIAL_WORDS_VERSION) {
          const customWords = loaded.words.filter((word) => !String(word.id).startsWith("starter-"));
          loaded.words = [
            ...defaults.words.map((word) => ({ ...word })),
            ...customWords
          ];
          loaded.history = [];
          loaded.seedVersion = window.INITIAL_WORDS_VERSION;
          loaded.lastPracticeDate = null;
          loaded.streak = 0;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(loaded));
        }
        return loaded;
      }
    } catch (error) {
      console.error("Could not load saved Spellwise data.", error);
    }
    return structuredClone({ ...defaults, seedVersion: window.INITIAL_WORDS_VERSION });
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function wordStatus(word) {
    if (word.correct >= 3) return "mastered";
    if (word.attempts > 0) return "learning";
    return "new";
  }

  function totals() {
    const attempts = state.words.reduce((sum, word) => sum + word.attempts, 0);
    const correct = state.words.reduce((sum, word) => sum + word.correct, 0);
    return {
      attempts,
      correct,
      mastered: state.words.filter((word) => word.correct >= 3).length,
      accuracy: attempts ? Math.round((correct / attempts) * 100) : null
    };
  }

  function showToast(message) {
    $("#toast").textContent = message;
    $("#toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2600);
  }

  function showView(name) {
    $$(".view").forEach((view) => view.classList.toggle("active", view.id === `${name}-view`));
    $$(".nav-button").forEach((button) => button.classList.toggle("active", button.dataset.view === name));
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (name === "home") renderHome();
    if (name === "library") renderLibrary();
    if (name === "progress") renderProgress();
  }

  function renderHome() {
    const result = totals();
    if (!state.words.length) {
      $("#daily-word").textContent = "your word";
      $("#daily-meaning").textContent = "Add a list to begin your learning journey.";
      dailyWord = null;
    } else if (!dailyWord) {
      dailyWord = state.words[Math.floor(Date.now() / 86400000) % state.words.length];
    }
    if (dailyWord) {
      $("#daily-word").textContent = dailyWord.word;
      $("#daily-meaning").textContent = dailyWord.meaning;
    }
    $("#total-stat").textContent = state.words.length;
    $("#mastered-stat").textContent = result.mastered;
    $("#streak-stat").textContent = state.lastPracticeDate && [todayKey(), yesterdayKey()].includes(state.lastPracticeDate) ? state.streak : 0;
    $("#accuracy-stat").textContent = result.accuracy === null ? "—" : `${result.accuracy}%`;
    renderPracticeLists();
  }

  function renderPracticeLists() {
    const defaultList = "7.12 - Financial Words";
    const selected = $("#practice-list").dataset.initialized ? $("#practice-list").value : defaultList;
    const lists = [...new Set(state.words.map((word) => word.list).filter(Boolean))].sort();
    $("#practice-list").innerHTML = '<option value="all">All word lists — 15 questions</option>' +
      lists.map((list) => {
        const count = Math.min(15, state.words.filter((word) => word.list === list).length);
        return `<option value="${escapeHtml(list)}">${escapeHtml(list)} — ${count} question${count === 1 ? "" : "s"}</option>`;
      }).join("");
    $("#practice-list").value = lists.includes(selected) ? selected : "all";
    $("#practice-list").dataset.initialized = "true";
  }

  function listOptions(selected = "all") {
    const lists = [...new Set(state.words.map((word) => word.list).filter(Boolean))].sort();
    $("#list-filter").innerHTML = '<option value="all">All word lists</option>' +
      lists.map((list) => `<option value="${escapeHtml(list)}">${escapeHtml(list)}</option>`).join("");
    $("#list-filter").value = lists.includes(selected) ? selected : "all";
  }

  function renderLibrary() {
    const selectedList = $("#list-filter").value;
    listOptions(selectedList);
    const query = normalize($("#word-search").value);
    const list = $("#list-filter").value;
    const status = $("#status-filter").value;
    const filtered = state.words.filter((word) =>
      (!query || `${word.word} ${word.meaning}`.toLocaleLowerCase().includes(query)) &&
      (list === "all" || word.list === list) &&
      (status === "all" || wordStatus(word) === status)
    );
    $("#word-list").innerHTML = filtered.length ? filtered.map((word) => {
      const statusName = wordStatus(word);
      return `<article class="word-row">
        <strong>${escapeHtml(word.word)}</strong>
        <span class="meaning">${escapeHtml(word.meaning)}</span>
        <span class="list-label">${escapeHtml(word.list || "Untitled list")}</span>
        <span class="status-pill ${statusName}">${statusName}</span>
        <button class="icon-button edit-word" data-id="${escapeHtml(word.id)}" aria-label="Edit ${escapeHtml(word.word)}">⋯</button>
      </article>`;
    }).join("") : '<div class="empty">No words found. Try another search or add a new list.</div>';
    $("#library-count").textContent = `Showing ${filtered.length} of ${state.words.length} words`;
  }

  function renderProgress() {
    const result = totals();
    $("#progress-accuracy").textContent = result.accuracy === null ? "—" : `${result.accuracy}%`;
    $("#accuracy-bar").style.width = `${result.accuracy || 0}%`;
    $("#progress-attempts").textContent = result.attempts ? `${result.correct} correct answers from ${result.attempts} attempts.` : "Complete a quiz to get started.";
    $("#progress-mastered").textContent = `${result.mastered} / ${state.words.length}`;
    $("#mastery-bar").style.width = `${state.words.length ? (result.mastered / state.words.length) * 100 : 0}%`;
    $("#progress-streak").textContent = `${state.lastPracticeDate && [todayKey(), yesterdayKey()].includes(state.lastPracticeDate) ? state.streak : 0} days`;
    $("#recent-history").innerHTML = state.history.length ? state.history.slice(0, 8).map((entry) => `
      <div class="history-row">
        <span class="history-score">${entry.points ?? entry.correct * 5}</span>
        <span><strong>${escapeHtml(entry.label)}</strong><small>${entry.correct}/${entry.total} correct · ${entry.points ?? entry.correct * 5}/${entry.maxPoints ?? entry.total * 5} points</small></span>
        <span class="history-date">${new Date(entry.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
      </div>`).join("") : '<p class="muted">Your completed quizzes will appear here.</p>';
  }

  function parseRows(text) {
    const rows = [];
    let row = [];
    let field = "";
    let quoted = false;
    const delimiter = text.split("\n", 1)[0].includes("\t") ? "\t" : ",";
    for (let index = 0; index <= text.length; index += 1) {
      const character = text[index];
      if (character === '"' && (quoted || field === "" || text[index - 1] === delimiter)) {
        if (quoted && text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = !quoted;
        }
      } else if ((character === delimiter || (character === "\n" || index === text.length)) && !quoted) {
        row.push(field.trim());
        field = "";
        if (character !== delimiter) {
          if (row.some(Boolean)) rows.push(row);
          row = [];
        }
      } else if (character !== "\r" && index < text.length) {
        field += character;
      }
    }
    return rows;
  }

  function isHeader(row) {
    const first = normalize(row[0] || "");
    return first === "word" || first === "spelling";
  }

  function importWords(text, listName) {
    const rows = parseRows(text);
    const existing = new Set(state.words.map((word) => normalize(word.word)));
    let added = 0;
    let duplicates = 0;
    const invalid = [];
    rows.forEach((row, index) => {
      if (index === 0 && isHeader(row)) return;
      if (row.length < 2 || !row[0] || !row.slice(1).join(" ").trim()) {
        invalid.push(index + 1);
        return;
      }
      const word = row[0].trim();
      const meaning = row.slice(1).join(delimiterForText(text)).trim();
      const key = normalize(word);
      if (existing.has(key)) {
        duplicates += 1;
        return;
      }
      state.words.push({
        id: `word-${Date.now()}-${added}`,
        word,
        meaning,
        list: listName,
        correct: 0,
        attempts: 0,
        lastPracticed: null
      });
      existing.add(key);
      added += 1;
    });
    saveState();
    return { added, duplicates, invalid };
  }

  function delimiterForText(text) {
    return text.split("\n", 1)[0].includes("\t") ? " " : ", ";
  }

  function exportCsv() {
    const quote = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const csv = ["Word,Meaning,List", ...state.words.map((word) => [word.word, word.meaning, word.list].map(quote).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `spellwise-words-${todayKey()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Your word list has been exported.");
  }

  function speak(word) {
    if (!word) return;
    if (!("speechSynthesis" in window)) {
      showToast("Speech is not available in this browser. Ask someone to read the word aloud.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.rate = 0.82;
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  }

  function startQuiz(mode) {
    if (state.words.length === 0) {
      showView("library");
      openImport();
      return;
    }
    const selectedList = $("#practice-list").value;
    let pool = selectedList === "all" ? state.words : state.words.filter((word) => word.list === selectedList);
    if (mode === "weak") {
      const weak = pool.filter((word) => word.attempts === 0 || word.correct < 3);
      pool = weak.length ? weak : pool;
    }
    const actualMode = mode === "meaning" ? "meaning" : mode === "spelling" ? "spelling" : Math.random() > 0.5 ? "spelling" : "meaning";
    quiz = {
      mode,
      actualMode,
      questions: shuffle(pool).slice(0, 15),
      sourceWords: pool,
      index: 0,
      correct: 0,
      points: 0,
      questionHints: 0,
      mistakes: []
    };
    if (quiz.questions.length < 4 || pool.length < 4) {
      quiz.actualMode = "spelling";
    }
    showView("quiz");
    renderQuestion();
  }

  function questionMode() {
    if (quiz.sourceWords.length < 4 || quiz.questions.length < 4) return "spelling";
    return quiz.mode === "mixed" || quiz.mode === "weak" ? (quiz.index % 2 === 0 ? quiz.actualMode : quiz.actualMode === "spelling" ? "meaning" : "spelling") : quiz.actualMode;
  }

  function wordChoices(correctWord) {
    const choices = [correctWord.word];
    const candidates = shuffle(quiz.sourceWords);
    for (const candidate of candidates) {
      const duplicate = choices.some((word) => normalize(word) === normalize(candidate.word));
      if (!duplicate) choices.push(candidate.word);
      if (choices.length === 4) break;
    }
    return shuffle(choices);
  }

  function blankSentence(word) {
    const escaped = word.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`\\b${escaped}\\b`, "i");
    if (pattern.test(word.meaning)) return word.meaning.replace(pattern, "________");
    return `________ means: ${word.meaning}`;
  }

  function renderQuestion() {
    const current = quiz.questions[quiz.index];
    const mode = questionMode();
    selectedMeaning = null;
    answerChecked = false;
    quiz.questionHints = 0;
    $("#quiz-label").textContent = mode === "spelling" ? "Spelling studio" : "Meaning match";
    $("#quiz-position").textContent = `${quiz.index + 1} / ${quiz.questions.length}`;
    $("#quiz-progress-bar").style.width = `${((quiz.index) / quiz.questions.length) * 100}%`;
    $("#quiz-prompt-label").textContent = mode === "spelling" ? "Listen carefully" : "Fill in the blank";
    $("#quiz-title").textContent = mode === "spelling" ? "How do you spell it?" : blankSentence(current);
    $("#quiz-description").textContent = mode === "spelling" ? "Listen to the word, then type the spelling below." : "Choose the word that completes the sentence.";
    $("#listen-button").classList.toggle("hidden", mode !== "spelling");
    $("#quiz-feedback").textContent = "";
    $("#quiz-feedback").className = "feedback";
    $("#quiz-score").textContent = `${quiz.points} point${quiz.points === 1 ? "" : "s"}`;
    $("#spelling-help").classList.toggle("hidden", mode !== "spelling");
    $("#hint-preview").textContent = "";
    $("#reveal-letter").disabled = false;
    $("#solve-word").disabled = false;
    $("#quiz-submit").textContent = "Check answer";
    $("#quiz-submit").disabled = true;
    if (mode === "spelling") {
      $("#quiz-answer-area").innerHTML = '<input class="spelling-input" id="spelling-answer" type="text" name="spelling-practice-answer" inputmode="text" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" aria-label="Your spelling" placeholder="Type the word…" />';
      $("#spelling-answer").addEventListener("input", () => {
        $("#quiz-submit").disabled = !$("#spelling-answer").value.trim();
      });
      setTimeout(() => $("#spelling-answer").focus(), 50);
    } else {
      const options = wordChoices(current);
      $("#quiz-answer-area").innerHTML = `<div class="choice-grid">${options.map((option, index) =>
        `<button class="meaning-choice" data-option="${index}">${escapeHtml(option)}</button>`).join("")}</div>`;
      $$(".meaning-choice").forEach((button) => button.addEventListener("click", () => {
        selectedMeaning = options[Number(button.dataset.option)];
        $$(".meaning-choice").forEach((choice) => choice.classList.toggle("selected", choice === button));
        $("#quiz-submit").disabled = false;
      }));
    }
  }

  function checkAnswer() {
    if (!answerChecked) {
      const current = quiz.questions[quiz.index];
      const mode = questionMode();
      const answer = mode === "spelling" ? $("#spelling-answer").value : selectedMeaning;
      const correct = normalize(answer || "") === normalize(current.word);
      finishAnswer(current, mode, correct);
      $("#quiz-feedback").textContent = correct ?
        `That’s right — nicely done! +${questionPoints(mode)}` :
        mode === "spelling" ? `Not quite. The spelling is “${current.word}”.` : `Good try. The correct word is “${current.word}”.`;
      $("#quiz-feedback").className = `feedback ${correct ? "good" : "bad"}`;
      if (mode === "spelling") {
        $("#spelling-answer").disabled = true;
      } else {
        $$(".meaning-choice").forEach((button) => {
          button.disabled = true;
          button.classList.toggle("correct", normalize(button.textContent) === normalize(current.word));
          if (button.classList.contains("selected") && !correct) button.classList.add("incorrect");
        });
      }
      afterAnswer();
    } else if (quiz.index < quiz.questions.length - 1) {
      quiz.index += 1;
      renderQuestion();
    } else {
      finishQuiz();
    }

  }

  function questionPoints(mode) {
    return mode === "spelling" ? Math.max(0, 5 - quiz.questionHints * 2) : 5;
  }

  function finishAnswer(current, mode, correct) {
    current.attempts += 1;
    current.lastPracticed = new Date().toISOString();
    if (correct) {
      current.correct += 1;
      quiz.correct += 1;
      quiz.points += questionPoints(mode);
    } else {
      quiz.mistakes.push(current);
    }
    saveState();
    $("#quiz-score").textContent = `${quiz.points} point${quiz.points === 1 ? "" : "s"}`;
  }

  function afterAnswer() {
    answerChecked = true;
    $("#quiz-submit").textContent = quiz.index === quiz.questions.length - 1 ? "See results" : "Next word →";
    $("#quiz-submit").disabled = false;
    $("#reveal-letter").disabled = true;
    $("#solve-word").disabled = true;
  }

  function revealLetter() {
    if (questionMode() !== "spelling" || answerChecked) return;
    const word = quiz.questions[quiz.index].word;
    const input = $("#spelling-answer");
    const typed = normalize(input.value);
    const expectedPrefix = normalize(word).slice(0, typed.length);
    if (typed !== expectedPrefix) {
      $("#quiz-feedback").textContent = "The letters entered so far are not correct. Please fix the spelling before asking for the next letter.";
      $("#quiz-feedback").className = "feedback bad";
      input.focus();
      return;
    }
    if (typed.length >= word.length) {
      $("#quiz-feedback").textContent = "You have typed the full word. Check your answer.";
      $("#quiz-feedback").className = "feedback";
      return;
    }
    quiz.questionHints += 1;
    const nextLetter = word[typed.length];
    input.value = input.value + nextLetter;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    const revealed = input.value.length;
    $("#hint-preview").textContent = input.value.split("").join(" ") + Array.from({ length: word.length - revealed }, () => " _").join("");
    if (revealed === word.length) {
      $("#quiz-feedback").textContent = "The final letter is revealed. Check your spelling to submit the word.";
    } else {
      $("#quiz-feedback").textContent = `Next letter added. A correct spelling is now worth ${questionPoints("spelling")} points.`;
    }
    $("#quiz-feedback").className = "feedback";
    $("#reveal-letter").disabled = revealed === word.length;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }

  function solveWord() {
    if (questionMode() !== "spelling" || answerChecked) return;
    const current = quiz.questions[quiz.index];
    finishAnswer(current, "spelling", false);
    $("#spelling-answer").value = current.word;
    $("#spelling-answer").disabled = true;
    $("#hint-preview").textContent = current.word;
    $("#quiz-feedback").textContent = `The answer is “${current.word}”. 0 points collected — add it to your next review.`;
    $("#quiz-feedback").className = "feedback bad";
    afterAnswer();
  }

  function finishQuiz() {
    $("#quiz-progress-bar").style.width = "100%";
    const date = todayKey();
    if (state.lastPracticeDate !== date) {
      state.streak = state.lastPracticeDate === yesterdayKey() ? state.streak + 1 : 1;
      state.lastPracticeDate = date;
    }
    const labels = { spelling: "Spelling studio", meaning: "Meaning match", mixed: "Mixed practice", weak: "Review & recall" };
    state.history.unshift({
      date: new Date().toISOString(),
      label: labels[quiz.mode],
      correct: quiz.correct,
      total: quiz.questions.length,
      points: quiz.points,
      maxPoints: quiz.questions.length * 5
    });
    state.history = state.history.slice(0, 30);
    saveState();
    $("#result-score").textContent = `${quiz.points} / ${quiz.questions.length * 5} points`;
    $("#result-title").textContent = quiz.correct === quiz.questions.length ? "Perfect practice!" : quiz.correct >= quiz.questions.length * 0.7 ? "Nicely done!" : "Keep growing!";
    $("#result-message").textContent = quiz.correct === quiz.questions.length ?
      "Every word is getting a little more familiar." : "Every attempt makes the next one easier.";
    $("#result-review").innerHTML = quiz.mistakes.length ?
      `<div class="review-list"><p><strong>Words to revisit</strong></p>${quiz.mistakes.map((word) => `<p>${escapeHtml(word.word)} — ${escapeHtml(word.meaning)}</p>`).join("")}</div>` : "";
    $("#result-dialog").showModal();
  }

  function closeQuiz() {
    const wasStarted = quiz && quiz.index < quiz.questions.length - 1;
    if (wasStarted && !window.confirm("Leave this quiz? Your completed answers are already saved.")) return;
    quiz = null;
    showView("home");
  }

  function openImport() {
    $("#import-message").textContent = "";
    $("#import-text").value = "";
    $("#import-dialog").showModal();
  }

  function editWord(id) {
    const word = state.words.find((entry) => entry.id === id);
    if (!word) return;
    $("#edit-id").value = word.id;
    $("#edit-word").value = word.word;
    $("#edit-meaning").value = word.meaning;
    $("#edit-list").value = word.list || "";
    $("#edit-dialog").showModal();
  }

  $$("[data-view]").forEach((button) => button.addEventListener("click", () => {
    showView(button.dataset.view);
    if (button.dataset.action === "open-import") setTimeout(openImport, 50);
  }));
  $$("[data-start]").forEach((button) => button.addEventListener("click", () => startQuiz(button.dataset.start)));
  $("[data-speak]").addEventListener("click", () => speak(dailyWord?.word));
  $("#word-search").addEventListener("input", renderLibrary);
  $("#list-filter").addEventListener("change", renderLibrary);
  $("#status-filter").addEventListener("change", renderLibrary);
  $("#export-button").addEventListener("click", exportCsv);
  $("#add-words-button").addEventListener("click", openImport);
  $("#word-list").addEventListener("click", (event) => {
    const button = event.target.closest(".edit-word");
    if (button) editWord(button.dataset.id);
  });
  $("#import-file").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 1000000) {
      $("#import-message").textContent = "Choose a file smaller than 1 MB.";
      event.target.value = "";
      return;
    }
    $("#import-text").value = await file.text();
    $("#import-message").textContent = `${file.name} is ready to import.`;
  });
  $("#import-submit").addEventListener("click", (event) => {
    event.preventDefault();
    const text = $("#import-text").value.trim();
    const listName = $("#import-list-name").value.trim();
    if (!text || !listName) {
      $("#import-message").textContent = "Enter a list name and at least one word with its meaning.";
      return;
    }
    const result = importWords(text, listName);
    if (result.added === 0) {
      $("#import-message").textContent = "No new words were added. Check the format and make sure they are not already in your library.";
      return;
    }
    dailyWord = state.words[Math.floor(Date.now() / 86400000) % state.words.length];
    $("#import-dialog").close();
    renderLibrary();
    renderHome();
    const skipped = result.duplicates + result.invalid.length;
    showToast(`Added ${result.added} word${result.added === 1 ? "" : "s"}${skipped ? `; skipped ${skipped}` : ""}.`);
  });
  $("#edit-submit").addEventListener("click", (event) => {
    event.preventDefault();
    const word = state.words.find((entry) => entry.id === $("#edit-id").value);
    if (!word || !$("#edit-word").value.trim() || !$("#edit-meaning").value.trim() || !$("#edit-list").value.trim()) return;
    const duplicate = state.words.some((entry) => entry.id !== word.id && normalize(entry.word) === normalize($("#edit-word").value));
    if (duplicate) {
      showToast("That word is already in your library.");
      return;
    }
    word.word = $("#edit-word").value.trim();
    word.meaning = $("#edit-meaning").value.trim();
    word.list = $("#edit-list").value.trim();
    saveState();
    $("#edit-dialog").close();
    renderLibrary();
    showToast("Word updated.");
  });
  $("#delete-word").addEventListener("click", () => {
    const word = state.words.find((entry) => entry.id === $("#edit-id").value);
    if (!word || !window.confirm(`Delete “${word.word}” from your library?`)) return;
    state.words = state.words.filter((entry) => entry.id !== word.id);
    saveState();
    $("#edit-dialog").close();
    renderLibrary();
    renderHome();
    showToast("Word deleted.");
  });
  $("#listen-button").addEventListener("click", () => speak(quiz.questions[quiz.index].word));
  $("#reveal-letter").addEventListener("click", revealLetter);
  $("#solve-word").addEventListener("click", solveWord);
  $("#quiz-submit").addEventListener("click", checkAnswer);
  $("#quiz-answer-area").addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !$("#quiz-submit").disabled) checkAnswer();
  });
  $("#exit-quiz").addEventListener("click", closeQuiz);
  $("#result-home").addEventListener("click", () => {
    $("#result-dialog").close();
    quiz = null;
    showView("home");
  });
  $("#result-again").addEventListener("click", () => {
    const mode = quiz.mode;
    $("#result-dialog").close();
    startQuiz(mode);
  });
  $$(".close-dialog").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));

  renderHome();
  if ("serviceWorker" in navigator && window.isSecureContext) {
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!refreshing && navigator.serviceWorker.controller) {
        refreshing = true;
        window.location.reload();
      }
    });
    navigator.serviceWorker.register("./sw.js")
      .then((registration) => {
        registration.update();
        window.setInterval(() => registration.update(), 60 * 1000);
      })
      .catch((error) => console.warn("Offline mode unavailable.", error));
  }
})();
