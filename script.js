/* ============================================================
   IntelliSeat – Exam Seating Management System
   Frontend Logic (pure JS, localStorage-backed)
   ============================================================ */

/* ── Utility ─────────────────────────────────────────────── */

function $(id) { return document.getElementById(id); }

function showToast(msg, type) {
  var toast = document.createElement("div");
  toast.className = "toast toast-" + (type || "success");
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(function () { toast.classList.add("show"); }, 10);
  setTimeout(function () {
    toast.classList.remove("show");
    setTimeout(function () { toast.remove(); }, 300);
  }, 2800);
}

function clearError(id) {
  var el = $(id);
  if (el) { el.textContent = ""; }
}

function setError(id, msg) {
  var el = $(id);
  if (el) { el.textContent = msg; }
}

/* ── LocalStorage helpers ────────────────────────────────── */

function loadData(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch (e) { return []; }
}

function saveData(key, arr) {
  localStorage.setItem(key, JSON.stringify(arr));
}

/* ── Delete button factory ───────────────────────────────── */

function makeDeleteBtn(onClick) {
  var btn = document.createElement("button");
  btn.textContent = "Delete";
  btn.className = "btn btn-danger btn-sm";
  btn.addEventListener("click", onClick);
  return btn;
}

/* ============================================================
   STUDENTS
   ============================================================ */

var STUDENTS_KEY = "intelliseat_students";

function renderStudents(filter) {
  var tbody = $("studentTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";
  var students = loadData(STUDENTS_KEY);
  var query = (filter || "").toLowerCase();
  students.forEach(function (s, idx) {
    if (query && !(
      s.name.toLowerCase().includes(query) ||
      String(s.roll).includes(query) ||
      s.branch.toLowerCase().includes(query)
    )) return;
    var tr = document.createElement("tr");
    [s.roll, s.name, s.branch].forEach(function (val) {
      var td = document.createElement("td");
      td.textContent = val;
      tr.appendChild(td);
    });
    var tdAct = document.createElement("td");
    tdAct.appendChild(makeDeleteBtn(function () {
      var all = loadData(STUDENTS_KEY);
      all.splice(idx, 1);
      saveData(STUDENTS_KEY, all);
      renderStudents($("studentSearch") ? $("studentSearch").value : "");
      showToast("Student deleted.", "danger");
    }));
    tr.appendChild(tdAct);
    tbody.appendChild(tr);
  });
  if (tbody.children.length === 0) {
    var tr = document.createElement("tr");
    var td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = "No students found.";
    td.style.textAlign = "center";
    td.style.color = "#6b7280";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }
}

var studentForm = $("studentForm");
if (studentForm) {
  renderStudents();

  studentForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError("errStudentName");
    clearError("errStudentRoll");
    clearError("errStudentBranch");

    var name   = $("studentName").value.trim();
    var roll   = $("studentRoll").value.trim();
    var branch = $("studentBranch").value.trim();
    var valid  = true;

    if (!name || !/^[A-Za-z ]+$/.test(name)) {
      setError("errStudentName", "Name must contain letters only.");
      valid = false;
    }
    if (!roll || isNaN(roll) || parseInt(roll) <= 0) {
      setError("errStudentRoll", "Roll number must be a positive integer.");
      valid = false;
    }
    if (!branch || !/^[A-Za-z ]+$/.test(branch)) {
      setError("errStudentBranch", "Branch must contain letters only.");
      valid = false;
    }
    if (!valid) return;

    var students = loadData(STUDENTS_KEY);
    if (students.some(function (s) { return String(s.roll) === roll; })) {
      setError("errStudentRoll", "Roll number already exists.");
      return;
    }
    students.push({ roll: parseInt(roll), name: name, branch: branch });
    saveData(STUDENTS_KEY, students);
    renderStudents($("studentSearch") ? $("studentSearch").value : "");
    studentForm.reset();
    showToast("Student added successfully.");
  });

  var studentSearch = $("studentSearch");
  if (studentSearch) {
    studentSearch.addEventListener("input", function () {
      renderStudents(studentSearch.value);
    });
  }
}

/* ============================================================
   EXAMS
   ============================================================ */

var EXAMS_KEY = "intelliseat_exams";

function renderExams(filter) {
  var tbody = $("examTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";
  var exams = loadData(EXAMS_KEY);
  var query = (filter || "").toLowerCase();
  exams.forEach(function (ex, idx) {
    if (query && !(
      String(ex.id).includes(query) ||
      ex.subject.toLowerCase().includes(query) ||
      ex.date.includes(query)
    )) return;
    var tr = document.createElement("tr");
    [ex.id, ex.subject, ex.date].forEach(function (val) {
      var td = document.createElement("td");
      td.textContent = val;
      tr.appendChild(td);
    });
    var tdAct = document.createElement("td");
    tdAct.appendChild(makeDeleteBtn(function () {
      var all = loadData(EXAMS_KEY);
      all.splice(idx, 1);
      saveData(EXAMS_KEY, all);
      renderExams($("examSearch") ? $("examSearch").value : "");
      showToast("Exam deleted.", "danger");
    }));
    tr.appendChild(tdAct);
    tbody.appendChild(tr);
  });
  if (tbody.children.length === 0) {
    var tr = document.createElement("tr");
    var td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = "No exams found.";
    td.style.textAlign = "center";
    td.style.color = "#6b7280";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }
}

var examForm = $("examForm");
if (examForm) {
  renderExams();

  examForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError("errExamCode");
    clearError("errExamSubject");
    clearError("errExamDate");

    var code    = $("examCode").value.trim();
    var subject = $("examSubject").value.trim();
    var date    = $("examDate").value;
    var valid   = true;

    if (!code || isNaN(code) || parseInt(code) <= 0) {
      setError("errExamCode", "Exam ID must be a positive integer.");
      valid = false;
    }
    if (!subject || !/^[A-Za-z ]+$/.test(subject)) {
      setError("errExamSubject", "Subject must contain letters only.");
      valid = false;
    }
    if (!date) {
      setError("errExamDate", "Please select a date.");
      valid = false;
    }
    if (!valid) return;

    var exams = loadData(EXAMS_KEY);
    if (exams.some(function (ex) { return String(ex.id) === code; })) {
      setError("errExamCode", "Exam ID already exists.");
      return;
    }
    exams.push({ id: parseInt(code), subject: subject, date: date });
    saveData(EXAMS_KEY, exams);
    renderExams($("examSearch") ? $("examSearch").value : "");
    examForm.reset();
    showToast("Exam added successfully.");
  });

  var examSearch = $("examSearch");
  if (examSearch) {
    examSearch.addEventListener("input", function () {
      renderExams(examSearch.value);
    });
  }
}

/* ============================================================
   SHIFTS
   ============================================================ */

var SHIFTS_KEY = "intelliseat_shifts";

function renderShifts(filter) {
  var tbody = $("shiftTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";
  var shifts = loadData(SHIFTS_KEY);
  var query = (filter || "").toLowerCase();
  shifts.forEach(function (sh, idx) {
    if (query && !(
      String(sh.id).includes(query) ||
      sh.name.toLowerCase().includes(query) ||
      sh.start.includes(query) ||
      sh.end.includes(query)
    )) return;
    var tr = document.createElement("tr");
    [sh.id, sh.name, sh.start, sh.end].forEach(function (val) {
      var td = document.createElement("td");
      td.textContent = val;
      tr.appendChild(td);
    });
    var tdAct = document.createElement("td");
    tdAct.appendChild(makeDeleteBtn(function () {
      var all = loadData(SHIFTS_KEY);
      all.splice(idx, 1);
      saveData(SHIFTS_KEY, all);
      renderShifts($("shiftSearch") ? $("shiftSearch").value : "");
      showToast("Shift deleted.", "danger");
    }));
    tr.appendChild(tdAct);
    tbody.appendChild(tr);
  });
  if (tbody.children.length === 0) {
    var tr = document.createElement("tr");
    var td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = "No shifts found.";
    td.style.textAlign = "center";
    td.style.color = "#6b7280";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }
}

var shiftForm = $("shiftForm");
if (shiftForm) {
  renderShifts();

  shiftForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError("errShiftId");
    clearError("errShiftName");
    clearError("errShiftStart");
    clearError("errShiftEnd");

    var id    = $("shiftId").value.trim();
    var name  = $("shiftName").value.trim();
    var start = $("shiftStartTime").value;
    var end   = $("shiftEndTime").value;
    var valid = true;

    if (!id || isNaN(id) || parseInt(id) <= 0) {
      setError("errShiftId", "Shift ID must be a positive integer.");
      valid = false;
    }
    if (!name) {
      setError("errShiftName", "Shift name is required.");
      valid = false;
    }
    if (!start) {
      setError("errShiftStart", "Start time is required.");
      valid = false;
    }
    if (!end) {
      setError("errShiftEnd", "End time is required.");
      valid = false;
    }
    if (valid && start >= end) {
      setError("errShiftEnd", "End time must be after start time.");
      valid = false;
    }
    if (!valid) return;

    var shifts = loadData(SHIFTS_KEY);
    if (shifts.some(function (sh) { return String(sh.id) === id; })) {
      setError("errShiftId", "Shift ID already exists.");
      return;
    }
    shifts.push({ id: parseInt(id), name: name, start: start, end: end });
    saveData(SHIFTS_KEY, shifts);
    renderShifts($("shiftSearch") ? $("shiftSearch").value : "");
    shiftForm.reset();
    showToast("Shift added successfully.");
  });

  var shiftSearch = $("shiftSearch");
  if (shiftSearch) {
    shiftSearch.addEventListener("input", function () {
      renderShifts(shiftSearch.value);
    });
  }
}

/* ============================================================
   SEATING  –  greedy round-robin, branch-separation
   ============================================================ */

var SEATING_KEY = "intelliseat_seating";

function generateSeatingPlan(hallName, capacity, examId, shiftId) {
  var students = loadData(STUDENTS_KEY);
  var exams    = loadData(EXAMS_KEY);
  var shifts   = loadData(SHIFTS_KEY);

  if (students.length === 0) return { error: "No students found. Add students first." };
  if (exams.length === 0)    return { error: "No exams found. Add exams first." };

  var exam  = exams.find(function (e) { return String(e.id) === String(examId); });
  var shift = shifts.find(function (s) { return String(s.id) === String(shiftId); });
  if (!exam)  return { error: "Selected exam not found." };
  if (!shift) return { error: "Selected shift not found." };

  /* Group students by branch for round-robin interleaving */
  var branchMap = {};
  students.forEach(function (s) {
    if (!branchMap[s.branch]) branchMap[s.branch] = [];
    branchMap[s.branch].push(s);
  });
  var branches = Object.keys(branchMap);

  /* Round-robin across branches to separate same-branch students */
  var ordered = [];
  var maxLen = Math.max.apply(null, branches.map(function (b) { return branchMap[b].length; }));
  for (var i = 0; i < maxLen; i++) {
    branches.forEach(function (b) {
      if (branchMap[b][i]) ordered.push(branchMap[b][i]);
    });
  }

  var seats = [];
  var count = Math.min(ordered.length, capacity);
  for (var j = 0; j < count; j++) {
    seats.push({
      seatNo:    j + 1,
      roll:      ordered[j].roll,
      name:      ordered[j].name,
      branch:    ordered[j].branch,
      examId:    exam.id,
      examName:  exam.subject,
      examDate:  exam.date,
      shiftId:   shift.id,
      shiftName: shift.name,
      hall:      hallName
    });
  }

  saveData(SEATING_KEY, seats);
  return { seats: seats, overflow: ordered.length > capacity ? ordered.length - capacity : 0 };
}

function renderSeatingTable(seats) {
  var container = $("seatingOutput");
  if (!container) return;
  container.innerHTML = "";

  if (!seats || seats.length === 0) {
    container.textContent = "No seating plan generated yet.";
    return;
  }

  var table = document.createElement("table");
  var thead = document.createElement("thead");
  var hrow  = document.createElement("tr");
  ["Seat #", "Roll No", "Name", "Branch", "Exam", "Date", "Shift", "Hall"].forEach(function (h) {
    var th = document.createElement("th");
    th.textContent = h;
    hrow.appendChild(th);
  });
  thead.appendChild(hrow);
  table.appendChild(thead);

  var tbody = document.createElement("tbody");
  seats.forEach(function (s) {
    var tr = document.createElement("tr");
    [s.seatNo, s.roll, s.name, s.branch, s.examName, s.examDate, s.shiftName, s.hall].forEach(function (v) {
      var td = document.createElement("td");
      td.textContent = v;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  container.appendChild(table);
}

function populateSeatingDropdowns() {
  var examSel  = $("seatingExam");
  var shiftSel = $("seatingShift");
  if (!examSel || !shiftSel) return;

  examSel.innerHTML  = '<option value="">-- Select Exam --</option>';
  shiftSel.innerHTML = '<option value="">-- Select Shift --</option>';

  loadData(EXAMS_KEY).forEach(function (ex) {
    var opt = document.createElement("option");
    opt.value = ex.id;
    opt.textContent = ex.id + " – " + ex.subject + " (" + ex.date + ")";
    examSel.appendChild(opt);
  });

  loadData(SHIFTS_KEY).forEach(function (sh) {
    var opt = document.createElement("option");
    opt.value = sh.id;
    opt.textContent = sh.id + " – " + sh.name + " (" + sh.start + " – " + sh.end + ")";
    shiftSel.appendChild(opt);
  });
}

var seatingForm = $("seatingForm");
if (seatingForm) {
  populateSeatingDropdowns();

  /* Restore last saved plan on page load */
  var saved = loadData(SEATING_KEY);
  if (saved.length > 0) renderSeatingTable(saved);

  seatingForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError("errHallName");
    clearError("errHallCapacity");
    clearError("errSeatingExam");
    clearError("errSeatingShift");

    var hallName = $("hallName").value.trim();
    var capacity = parseInt($("hallCapacity").value);
    var examId   = $("seatingExam").value;
    var shiftId  = $("seatingShift").value;
    var valid    = true;

    if (!hallName) { setError("errHallName", "Hall name is required."); valid = false; }
    if (!capacity || capacity < 1) { setError("errHallCapacity", "Capacity must be at least 1."); valid = false; }
    if (!examId)  { setError("errSeatingExam", "Please select an exam."); valid = false; }
    if (!shiftId) { setError("errSeatingShift", "Please select a shift."); valid = false; }
    if (!valid) return;

    var result = generateSeatingPlan(hallName, capacity, examId, shiftId);
    if (result.error) { showToast(result.error, "danger"); return; }

    renderSeatingTable(result.seats);
    seatingForm.reset();
    var msg = "Seating plan generated: " + result.seats.length + " seat(s) assigned.";
    if (result.overflow > 0) msg += " " + result.overflow + " student(s) could not be seated (capacity exceeded).";
    showToast(msg);
  });
}
