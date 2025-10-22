

window.addEventListener("load", function() {
    // Welcome alert (simple)
    alert("🍰 Welcome to Sweet Dreams! Enjoy exploring our desserts!");
  
    // initialize features that need startup
    initBackgroundFromStorage();
    renderSavedTasks();
    startDateTimeClock();
  });
  
  // -------------------- Background Color --------------------
  const BG_COLORS = ["#fde2e4", "#fad2e1", "#bee1e6", "#dfe7fd", "#cddafd", "#fff8e1", "#f0fff4"];
  
  function changeBackgroundColor() {
    // cycle or random
    const current = document.body.style.backgroundColor || "";
    let idx = BG_COLORS.indexOf(current);
    if (idx === -1) idx = 0;
    const next = BG_COLORS[(idx + 1) % BG_COLORS.length];
    document.body.style.backgroundColor = next;
    localStorage.setItem("sd_bg_color", next);
  }
  
  function randomBackgroundColor() {
    const randomColor = BG_COLORS[Math.floor(Math.random() * BG_COLORS.length)];
    document.body.style.backgroundColor = randomColor;
    localStorage.setItem("sd_bg_color", randomColor);
  }
  
  function initBackgroundFromStorage() {
    const saved = localStorage.getItem("sd_bg_color");
    if (saved) document.body.style.backgroundColor = saved;
  }
  
  // -------------------- To-Do List (improved) --------------------
  function addTask() {
    const input = document.getElementById("taskInput");
    const list = document.getElementById("taskList");
    const taskText = input.value.trim();
  
    if (taskText === "") {
      alert("⚠️ Please enter a task!");
      return;
    }
  
    const li = document.createElement("li");
    li.textContent = taskText;
    li.className = "task-item";
  
    const delBtn = document.createElement("button");
    delBtn.textContent = "❌";
    delBtn.title = "Delete task";
    delBtn.className = "task-delete";
    delBtn.onclick = (e) => {
      e.stopPropagation();
      li.remove();
      saveTasksToStorage();
    };
  
    li.onclick = () => {
      li.classList.toggle("completed");
      saveTasksToStorage();
    };
  
    li.appendChild(delBtn);
    list.appendChild(li);
  
    input.value = "";
    saveTasksToStorage();
  }
  
  // Save and load tasks to localStorage so tasks persist across reloads
  function saveTasksToStorage() {
    const items = Array.from(document.querySelectorAll("#taskList .task-item"))
      .map(li => ({ text: li.childNodes[0].textContent, completed: li.classList.contains("completed") }));
    localStorage.setItem("sd_tasks", JSON.stringify(items));
  }
  
  function renderSavedTasks() {
    const raw = localStorage.getItem("sd_tasks");
    if (!raw) return;
    try {
      const tasks = JSON.parse(raw);
      const list = document.getElementById("taskList");
      list.innerHTML = "";
      tasks.forEach(t => {
        const li = document.createElement("li");
        li.textContent = t.text;
        li.className = "task-item";
        if (t.completed) li.classList.add("completed");
  
        const delBtn = document.createElement("button");
        delBtn.textContent = "❌";
        delBtn.title = "Delete task";
        delBtn.className = "task-delete";
        delBtn.onclick = (e) => { e.stopPropagation(); li.remove(); saveTasksToStorage(); };
  
        li.onclick = () => { li.classList.toggle("completed"); saveTasksToStorage(); };
        li.appendChild(delBtn);
        list.appendChild(li);
      });
    } catch (err) {
      console.warn("Could not parse saved tasks:", err);
    }
  }
  
  function clearAllTasks() {
    if (!confirm("Are you sure you want to delete all tasks?")) return;
    const list = document.getElementById("taskList");
    list.innerHTML = "";
    localStorage.removeItem("sd_tasks");
  }
  
  // -------------------- Number Sorting Tool --------------------
  function sortNumbers() {
    const input = document.getElementById("numbersInput").value;
    const direction = document.querySelector('input[name="sortOrder"]:checked').value;
  
    if (!input.trim()) {
      alert("⚠️ Please enter numbers!");
      return;
    }
  
    // split by comma or space
    const tokens = input.split(/[,;\s]+/).filter(t => t.length > 0);
    const numbers = tokens.map(n => {
      const parsed = parseFloat(n.trim());
      return isNaN(parsed) ? null : parsed;
    });
  
    // check for invalid entries
    const invalid = numbers.some(n => n === null);
    if (invalid) {
      alert("❌ Only numbers allowed! Remove invalid tokens.");
      return;
    }
  
    numbers.sort((a, b) => direction === "asc" ? a - b : b - a);
  
    document.getElementById("sortedResult").textContent = `Sorted: ${numbers.join(", ")}`;
  }
  
  // -------------------- Date & Time Display --------------------
  let clockInterval = null;
  function startDateTimeClock() {
    const el = document.getElementById("currentDateTime");
    if (!el) return;
    function updateClock() {
      const now = new Date();
      const options = { year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" };
      const formatted = now.toLocaleString(undefined, options);
      el.textContent = formatted;
    }
    updateClock();
    if (clockInterval) clearInterval(clockInterval);
    clockInterval = setInterval(updateClock, 1000);
  }
  
  // -------------------- Guessing Game (optional) --------------------
  const SG_STORAGE_KEY = "sd_guess_game";
  let guessState = null;
  
  function initGuessGame() {
    // Create state if missing
    const raw = localStorage.getItem(SG_STORAGE_KEY);
    if (raw) {
      try { guessState = JSON.parse(raw); }
      catch { guessState = null; }
    }
    if (!guessState) {
      resetGuessGame();
    }
    renderGuessUI();
  }
  
  function resetGuessGame() {
    guessState = {
      secret: Math.floor(Math.random() * 100) + 1,
      attempts: 0,
      lastMessage: "Угадайте число от 1 до 100"
    };
    localStorage.setItem(SG_STORAGE_KEY, JSON.stringify(guessState));
    renderGuessUI();
  }
  
  function submitGuess() {
    const input = document.getElementById("guessInput");
    const guess = parseInt(input.value, 10);
    if (isNaN(guess) || guess < 1 || guess > 100) {
      alert("Введите целое число от 1 до 100!");
      return;
    }
    guessState.attempts += 1;
    if (guess === guessState.secret) {
      guessState.lastMessage = `🎉 Правильно! Вы угадали за ${guessState.attempts} попыток. Секрет: ${guessState.secret}`;
    } else if (guess < guessState.secret) {
      guessState.lastMessage = "Слишком маленькое число! Попробуйте больше.";
    } else {
      guessState.lastMessage = "Слишком большое число! Попробуйте меньше.";
    }
    localStorage.setItem(SG_STORAGE_KEY, JSON.stringify(guessState));
    renderGuessUI();
    input.value = "";
  }
  
  function renderGuessUI() {
    const msg = document.getElementById("guessMessage");
    const attempts = document.getElementById("guessAttempts");
    if (!msg || !attempts) return;
    msg.textContent = guessState.lastMessage;
    attempts.textContent = `Attempts: ${guessState.attempts}`;
  }
  
  // -------------------- Contact / Registration Form Validation --------------------
  function validateContactForm(event) {
    event.preventDefault();
  
    const form = event.target;
    const name = form.querySelector("#contactName").value.trim();
    const email = form.querySelector("#contactEmail").value.trim();
    const message = form.querySelector("#contactMessage").value.trim();
  
    if (!name || !email || !message) {
      alert("⚠️ All fields are required!");
      return false;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      alert("✉️ Please enter a valid email address!");
      return false;
    }
  
    alert(`Thank you, ${name}! Your message has been sent successfully 💌`);
    form.reset();
    return true;
  }
  
  // Registration form (name, email, password, confirm password)
  function validateRegistrationForm(event) {
    event.preventDefault();
    const form = event.target;
    const name = form.querySelector("#regName").value.trim();
    const email = form.querySelector("#regEmail").value.trim();
    const pw = form.querySelector("#regPassword").value;
    const pw2 = form.querySelector("#regPasswordConfirm").value;
  
    if (!name || !email || !pw || !pw2) {
      alert("⚠️ All fields are required!");
      return false;
    }
  
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      alert("✉️ Please enter a valid email address!");
      return false;
    }
  
    if (pw.length < 6) {
      alert("🔒 Password must be at least 6 characters long.");
      return false;
    }
  
    if (pw !== pw2) {
      alert("🔒 Passwords do not match. Please confirm your password.");
      return false;
    }
  
    alert(`Welcome aboard, ${name}! Your account is created (demo).`);
    form.reset();
    return true;
  }
  
  // -------------------- Utilities & Event Bindings --------------------
  // Bindings for things that may exist on multiple pages
  document.addEventListener("click", function(e) {
    // delegated binding for addTask button (if using <button onclick> not present)
  });
  
  // Bind forms if present
  document.addEventListener("DOMContentLoaded", function() {
    const contactForm = document.getElementById("contactForm");
    if (contactForm) contactForm.addEventListener("submit", validateContactForm);
  
    const regForm = document.getElementById("regForm");
    if (regForm) regForm.addEventListener("submit", validateRegistrationForm);
  
    const guessInitBtn = document.getElementById("guessInitBtn");
    if (guessInitBtn) {
      guessInitBtn.addEventListener("click", function() {
        initGuessGame();
        document.getElementById("guessSection").style.display = "block";
      });
    }
  
    // Initialize guessing game UI if guess section exists
    if (document.getElementById("guessSection")) initGuessGame();
  });
  // --- TO-DO LIST ---
  document.getElementById("addTaskBtn").addEventListener("click", function() {
    const input = document.getElementById("taskInput");
    const taskText = input.value.trim();
    if (taskText === "") {
      alert("Please enter a task!");
      return;
    }
  
    const li = document.createElement("li");
    li.textContent = taskText;
  
    // кнопка удаления
    const delBtn = document.createElement("button");
    delBtn.textContent = "❌";
    delBtn.onclick = () => li.remove();
  
    // отметка выполнено
    li.addEventListener("click", () => li.classList.toggle("completed"));
  
    li.appendChild(delBtn);
    document.getElementById("taskList").appendChild(li);
    input.value = "";
  });
   