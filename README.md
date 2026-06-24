# IntelliSeat – Exam Seating Management System

Automates exam hall seating by assigning students to seats based on room capacity while separating same-branch students. Manages student records, exam schedules, shift timings, and generates seating plans using a greedy round-robin algorithm.

---

## Requirements

### To run the Frontend (no installation needed)

| Requirement | Details |
|---|---|
| Any modern web browser | Chrome 90+, Firefox 88+, Edge 90+, Safari 14+ |
| No server needed | Open `Frontend/index.html` directly in the browser |
| JavaScript enabled | Required for all interactive features |

### To compile and run the C Backend modules

| Requirement | Details |
|---|---|
| GCC (MinGW on Windows) | Version 6.x or higher |
| Windows / Linux / macOS | Any OS with a C99-compatible compiler |
| Standard C library | `stdio.h`, `stdlib.h`, `string.h`, `ctype.h` (all included by default) |

Install GCC on Windows via [MinGW](https://www.mingw-w64.org/) or [MSYS2](https://www.msys2.org/).

### To set up the Database (optional)

| Requirement | Details |
|---|---|
| MySQL 8.0+ | Or MariaDB 10.5+ |
| MySQL client CLI | `mysql` command available in PATH |

---

## Project Structure

```
IntelliSeat-Exam-Seating-Management-System/
│
├── Frontend/               # Static HTML/CSS/JS web interface
│   ├── index.html          # Dashboard / home page
│   ├── students.html       # Add, search, delete students
│   ├── exams.html          # Add, search, delete exams
│   ├── shifts.html         # Add, search, delete shifts
│   ├── seating.html        # Generate and view seating plans
│   ├── style.css           # Global stylesheet
│   └── script.js           # All frontend logic (localStorage-backed)
│
├── Backend/                # Standalone C CLI modules
│   ├── db.c                # Generic key-value in-memory store
│   ├── student.c           # Student management (insert, delete, search)
│   ├── exam.c              # Exam management + student-exam mapping
│   ├── seating.c           # Seat assignment management
│   └── shift.c             # Shift management
│
├── cgi-bin/                # Pre-compiled CGI executables (Windows)
│   ├── exam.exe
│   └── student.exe
│
├── database/
│   └── schema.sql          # MySQL schema for all tables
│
└── README.md
```

---

## How to Run

### 1. Frontend (Recommended – no setup required)

Simply open the dashboard in your browser:

```
Frontend/index.html
```

Or from the command line:

```cmd
start "" "Frontend\index.html"
```

**Features available in the browser:**
- Add / delete students with validation
- Add / delete exams with date picker
- Add / delete shifts with time validation
- Generate seating plans (round-robin, branch-separated)
- Search/filter across all tables
- All data persisted in browser `localStorage`

---

### 2. Backend C Modules

Each `.c` file is a self-contained CLI program. Compile and run individually.

**Compile all modules:**

```cmd
gcc Backend\db.c      -o db.exe
gcc Backend\student.c -o student.exe
gcc Backend\exam.c    -o exam.exe
gcc Backend\seating.c -o seating.exe
gcc Backend\shift.c   -o shift.exe
```

**Run a module:**

```cmd
student.exe
```

Each module presents an interactive menu. Follow the on-screen prompts.

| Module | Menu Options |
|---|---|
| `student.exe` | Insert, Delete, Search by Roll, Search by Name, Display All |
| `exam.exe` | Add Exam, Map Student to Exam, Sort by Date, Display |
| `seating.exe` | Assign Seat, Search Seat, Display Seating Plan |
| `shift.exe` | Add Shift, Search Shift, Display All Shifts |
| `db.exe` | Insert, Update, Delete, Search, Display (key-value store) |

---

### 3. Database Setup (MySQL)

```cmd
mysql -u root -p < database\schema.sql
```

This creates the `exam_seating_db` database with the following tables:

| Table | Description |
|---|---|
| `students` | Student master records |
| `exams` | Exam subject and schedule |
| `shifts` | Shift timing configurations |
| `student_exam_map` | Many-to-many student ↔ exam mapping |
| `seating` | Final seat assignments |
| `db_records` | Generic key-value store (mirrors `db.c`) |

---

## Algorithms Used

| Feature | Algorithm | Complexity |
|---|---|---|
| Seating generation | Greedy round-robin (branch interleaving) | O(n) |
| Exam sorting | `qsort` (introsort) | O(n log n) |
| Student/seat search | Linear search | O(n) |
| Insert with duplicate check | Linear scan + amortized append | O(n) insert, O(1) amortized append |
| Delete with shift | Linear scan + array shift | O(n) |

---

## Data Validation Rules

| Field | Rule |
|---|---|
| Roll Number / IDs | Positive integers only |
| Student Name / Branch | Letters and spaces only |
| Subject Name | Letters and spaces only |
| Exam Date | Valid calendar date (YYYY-MM-DD) |
| Shift Time | HH:MM 24-hour format; end must be after start |
| Hall Capacity | Positive integer ≥ 1 |

---

## Notes

- The frontend stores all data in the browser's `localStorage`. Clearing browser data will reset all records.
- The C backend modules are in-memory only — data is lost when the program exits. For persistence, connect them to the MySQL schema.
- Pre-compiled `.exe` files in `cgi-bin/` are for Windows x86 only and may not run on all systems. Recompile from source if needed.
