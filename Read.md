Qgenii Platform Documentation
=============================

This document explains how the **Courses** and **Contests** parts of the Qgenii platform work, from an admin/mentor point of view and from a learner/user point of view.

## 1. Roles Overview

- **Super Admin / Admin**
	- Manages users, categories, skills, and global settings.
	- Approves mentors and their courses.
	- Can create and manage courses and contests.
- **Mentor**
	- Creates and manages their own courses (modules, lessons, problems).
	- Creates and manages their own contests (questions, participants, reviews).
- **User / Learner**
	- Browses and enrolls in courses.
	- Attempts problems, modules, and assessments.
	- Participates in programming contests.

---

## 2. Courses

### 2.1. Course Creation (Admin / Mentor)

1. **Access manage area**
	 - Admin: `Dashboard → Courses` (route: `/dashboard/courses`).
	 - Mentor: `Mentor → Courses` (route: `/mentor/courses/create`, `/mentor/courses/:courseId/manage`).

2. **Create a course**
	 - Backend: `Course` model (title, slug/path, description, level, price, tags, category, etc.).
	 - Frontend: `CourseCreate` page (`src/Pages/manage/CourseCreate.jsx`).
	 - Typical fields:
		 - Course title, short description, detailed description.
		 - Category and skills covered.
		 - Difficulty level (Beginner / Intermediate / Advanced).
		 - Thumbnail image and promo media.

3. **Edit & manage course**
	 - Use `CourseManageDashboard` (`/mentor/courses/:courseId/manage`).
	 - Actions typically available:
		 - Update course metadata (title, description, tags, difficulty).
		 - Publish / unpublish course.
		 - View enrollments and progress.

### 2.2. Modules & Content

Courses are structured into **modules**, and each module contains multiple **content items** (lessons, problems, quizzes, etc.).

1. **Modules**
	 - Backend: `CourseModule` model.
	 - Frontend: `CourseModuleManager` (`/mentor/courses/:courseId/modules`).
	 - Features:
		 - Add, edit, delete modules.
		 - Reorder modules to control course flow.

2. **Content items (lessons, problems, quizzes)**
	 - Backend: `CourseContent` model.
	 - Frontend:
		 - `ContentCreate` (`/mentor/modules/:moduleId/content/create`).
		 - `ContentEdit` (`/mentor/content/:contentId/edit`).
	 - Supported content types include:
		 - Theory / reading material.
		 - Coding problems with integrated code editor.
		 - MCQ / quiz questions.
	 - Each content item can have:
		 - Title, body/content, attachments.
		 - Difficulty and estimated completion time.

3. **Problems & Online Judge**
	 - In-course problems use the shared **code execution** and **submission** backend.
	 - Users can:
		 - Write, compile, and run code in supported languages (JavaScript, Python, etc.).
		 - Submit their solutions and see verdicts based on test cases.

### 2.3. Enrollment & Progress

1. **Enrollment**
	 - Backend: `Enrollment` model.
	 - Users enroll via course detail page (`/courses/course-detail` or dynamic catalog routes).
	 - Admin/Mentor can view enrollments via `EnrollmentsManager`.

2. **Tracking progress**
	 - Backend: `ContentProgress` model.
	 - Each completed content item updates the learner's progress.
	 - Used to show completion percentage and unlock subsequent modules/tests.

3. **Assessments & Tests**
	 - Some modules end with a test (e.g. Python tests, output-print tests).
	 - Results can be used for certification or unlocking advanced content.

---

## 3. Contests

Contests provide timed programming competitions similar to coding platforms.

### 3.1. Contest Types & Status

- Contest status values:
	- `UPCOMING`: Scheduled but not started yet.
	- `ONGOING`: Currently open for participation.
	- `ENDED`: Finished; results and history are available.

- User-facing contest pages:
	- Contest catalog: `/contests` (component: `ContestsCatalog`).
	- Ongoing contest detail: `/contest/ongoing/:contestId`.
	- Past contest detail: `/contest/history/:contestId`.
	- Upcoming contest practice / info: `/contest/upcoming/:contestId`.

### 3.2. Creating Contests (Admin / Mentor)

1. **Access contest creation**
	 - Route: `/contests/create` (protected via `ProtectedRoute`).
	 - Components: `ContestCreate` page, backed by `Contest` model in backend.

2. **Contest fields**
	 - Title, description, tags.
	 - Difficulty and divisions (Div-1, Div-2, Div-3, Div-4 based on rating).
	 - Start time and end time (or duration in minutes).
	 - Maximum participants (optional).

3. **Manage existing contests**
	 - Route: `/manage/contests`.
	 - Component: `ContestManageDashboard`.
	 - Features:
		 - Sidebar with own contests sorted by status: **ONGOING → UPCOMING → ENDED**.
		 - Overview tab: contest info, timing, capacity, difficulty, tags.
		 - Participants tab: list and manage participants.
		 - Reviews tab: view and respond to contest reviews.
		 - Questions tab: open question manager for that contest.

4. **Questions management**
	 - Route: `/manage/contests/:contestId/questions`.
	 - Component: `ContestQuestionsManager`.
	 - Backend models: `ContestQuestion`, `SkillQuestion` (depending on question source).
	 - Supported question types:
		 - `CODING`: full coding problems with code editor and test cases.
		 - `MCQ`: multiple-choice questions.
		 - `CODING_MCQ`: questions combining code snippet and MCQ.
	 - Features:
		 - Add, edit, delete questions.
		 - Reorder questions within a contest.

### 3.3. Contest Listing & Navigation

1. **Contest catalog page (`/contests`)**
	 - Tabs by status: `UPCOMING`, `ONGOING`, `ENDED`.
	 - Uses `listContests` API with status filter.
	 - Shows general contest cards with description, timing, participants, rating.

2. **My Contests section (`/contests`)**
	 - Uses `listMyContests` API.
	 - Shows contests created by the logged-in mentor/admin.
	 - Sorted by status: **ONGOING → UPCOMING → ENDED**, then by earliest start time.
	 - Each card has a **Manage** button:
		 - Navigates to `/manage/contests` with `state: { contestId }` so that contest opens directly in the manage dashboard.

3. **User contest entry points**
	 - Ongoing contest: `/contest/ongoing/:contestId` → details.
	 - Start page: `/contest/ongoing/:contestId/start` → rules, timer before starting.
	 - Assessment: `/contest/ongoing/:contestId/assessment` → questions and code editor.
	 - Summary: `/contest/ongoing/:contestId/summary` → attempted/unattempted summary and final submit.
	 - Results: `/contest/ongoing/:contestId/results` → final score and ranking.

### 3.4. Contest Participation Flow (User)

1. **View contest and start**
	 - User opens contest detail or start page.
	 - On `/contest/ongoing/:contestId/start`:
		 - Contest details and rules are shown.
		 - System checks if user has already participated (via `/contests/:id/my-participation`).
		 - User must agree to terms and wait until start time (timer reaches 0) to enable **Start Assessment**.

2. **Assessment page**
	 - Route: `/contest/ongoing/:contestId/assessment`.
	 - Behaviors:
		 - Automatically joins contest (POST `/contests/:id/participate`) if not already participating.
		 - Fetches playable questions with safe data (no answers) from `/contests/:id/playable-questions`.
		 - Runs a countdown based on contest end time.
		 - Supports MCQ, Coding, and Coding-MCQ questions with code editor and run/submit.
		 - Saves state (answers, code, submissions) into `localStorage` (`contest_{id}_state`) so the summary page can read it.
		 - The **Submit Contest** button navigates to summary with `autoConfirm` flag.

3. **Leaving the assessment / confirmation**
	 - When user clicks **Submit Contest** or the top back arrow from assessment:
		 - Navigation goes to summary: `/contest/ongoing/:contestId/summary` with `state: { autoConfirm: true }`.
	 - On summary page, if `autoConfirm` is true:
		 - A confirmation popup appears:
			 > Are you sure, You want to end the Assessment?
		 - **Yes** → `submitContest` API is called with all answers, and user is redirected to `/contest/ongoing/:contestId/results`.
		 - **No** → popup closes and user remains in contest flow.
	 - You can reuse this pattern for any other navigation (e.g. navbar back to home) by navigating through summary with `autoConfirm: true`.

4. **Summary and submission**
	 - Route: `/contest/ongoing/:contestId/summary`.
	 - Shows counts of attempted and unattempted questions.
	 - Has two main actions:
		 - **Back To Assessment** → return to `/contest/ongoing/:contestId/assessment?q=0`.
		 - **Submit and Finish** → opens the confirmation popup and, on Yes, finalizes the contest.

5. **Results**
	 - Route: `/contest/ongoing/:contestId/results` (component: `ContestResultsPage`).
	 - Shows final score, ranking, and possibly per-question breakdown.
	 - Backend uses `ContestSubmission` / leaderboard endpoints to compute ranking.

### 3.5. Past & Upcoming Contests Pages

1. **Past contests**
	 - Components: `PastContestDetailsPage`, `PastContestDivisionPage`.
	 - Detail route: `/contest/history/:contestId`.
	 - Shows:
		 - Contest info (duration, start/end time) using stored `Contest` data.
		 - Static description, rules, and division-based entry paths.

2. **Upcoming contests**
	 - Components: `UpcomingContestDetails`, `UpcomingContestDivisionPage`.
	 - Routes under `/contest/upcoming/:contestId`.
	 - Show schedule and practice-related links.
	 - `PastContestDetailsPage` and sidebar widgets also fetch upcoming contests to display “Contest Starts In” tables.

---

## 4. APIs Used (High Level)

The frontend uses a typed `contestApi` and other services under `src/lib`.

Key contest APIs:

- `GET /contests` – List contests (with optional `status`, `limit`, pagination params).
- `GET /contests/mine` – List contests created by the logged-in mentor/admin.
- `GET /contests/:id` – Get contest details.
- `POST /contests` – Create a new contest.
- `PATCH /contests/:id` – Update contest.
- `DELETE /contests/:id` – Delete contest.
- `POST /contests/:id/participate` – Join a contest.
- `GET /contests/:id/playable-questions` – Get participant-safe questions.
- `POST /contests/:id/submit` – Submit full contest answers.
- `GET /contests/:id/leaderboard` – Get leaderboard for contest.

Course-related APIs follow a similar pattern (list, get, create, update, delete) for `Course`, `CourseModule`, `CourseContent`, `Enrollment`, and progress.

---

## 5. How to Extend

- **Add new course types**: extend `CourseContent` to support new content types (e.g. projects) and update creation/edit forms.
- **Add new contest question types**: extend question models and `ContestAssessmentPage` rendering logic.
- **Custom navigation on leaving contests**: anywhere you want a “submit before leaving” prompt, navigate through the summary page with `state: { autoConfirm: true }`.

This document is a high-level guide; for implementation details, refer directly to the source files mentioned above.

