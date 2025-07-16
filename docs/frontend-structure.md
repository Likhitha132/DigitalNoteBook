# Frontend Architecture

## Pages (src/app/)
- /dashboard – Main notebook list
- /notebooks/[id] – Open a specific notebook (shows chapters, notes)
- /notebooks/new – Add a new notebook
- /notebooks/[id]/chapters/new – Add a chapter to a notebook
- /notebooks/[id]/notes/new – Add a new note to a notebook
- /notes/[id] – Single note view with annotation and AI tools
- /calendar – Calendar and tests
- /calendar/tests/new – Add a new test
- /ai/flashcards/setup – Flashcards setup
- /ai/flashcards – Flashcards study session
- /ai/flashcards/complete – Flashcards session results
- /ai/summary/setup – AI summarizer setup
- /ai/summary – AI summary results
- /ai/quiz/setup – Quiz setup
- /ai/quiz – Quiz session
- /ai/quiz/complete – Quiz results
- /ai/quiz/review – Individual question review
- /profile – User profile

## Reusable Components (src/components/)
- Header – Top bar with back/cancel/add, appears on nearly every page
- NotebookCard – Represents a notebook in the dashboard
- ChapterCard – Represents a chapter in a notebook
- NoteCard – For note listings inside chapters
- BottomNav – Mobile tab navigation (Dashboard, Search, Calendar, Profile)
- ActionButton – For form actions (Save, Start, etc.)
- InputField – For text/date/number entry
- QuizQuestionCard – Each quiz question block
- Flashcard – For the flashcard study UI
- Modal – Pop-up overlays for confirms/errors

## Data Structure

- Notebook: { id, title, dateStarted }
- Chapter: { id, notebookId, title, dateStarted }
- Note: { id, chapterId, title, imageUrls: [string], createdAt }
   - imageUrls: links or paths to note images taken by the user (can be mock URLs in frontend-only version; in production, points to uploaded files in storage)
- Test: { id, subject, date, chapters: [id], type }
- Flashcard: { id, question, answer, chapterId }
- QuizResult: { id, quizId, score, questions: [object] }
- User: { id, name, email, profilePic }

