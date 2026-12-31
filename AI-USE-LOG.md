# AI use log

## 2026-12-31 - Claude (Anthropic), stage 1: review and bug fixes
Request: review my earlier Habit-tracker project and prepare it for the assignment.

Found in the original code:
- stats screen imported react-native-chart-kit, which was not installed
- each screen called useHabits() and got its own copy of the data
- 5 TypeScript errors, 1 failing test
- dates used toISOString() (UTC day, not local day)
- "this week" rate counted all completions ever

Changed by the AI:
- shared HabitsProvider (React Context)
- streak and completedToday derived from completedDates; 3-day grace period kept
- chart replaced with a simple 7-day bar view (no new dependency)
- unused Expo template files removed; tests and README updated

AI mistake during review: it first reported the 3-day grace period as a bug.
The test names showed it was intentional, so it was kept.

Checked: tsc passes, 11 tests pass, Android bundle exports.
Not yet checked: running on a real phone.

My own notes (what I checked, changed or disagreed with):
- 

## 2026-12-31 - Claude (an AI subagent), stage 2: MVVM refactor
Written by Claude:
- pure model functions and a reducer in `models/`, with tests
- one view model hook per screen in `viewmodels/`
- screens now only render and forward events; Stats screen moved to `screens/`

Checked: tsc and jest pass.
Not verified: not run on a phone or emulator; screens and view models have no render tests.

My own notes (what I checked, changed or disagreed with):
- 

## 2026-12-31 - Claude (an AI subagent), stage 3: offline-first repository
Written by Claude:
- `HabitRepository` in `data/`, with AsyncStorage as the source of truth (replaces `utils/storage.ts`)
- a fake in-memory remote that can be offline or failing; pending changes are retried
- simple one-device sync (push the latest local snapshot, never pull), with tests

Checked: tsc and jest pass (AsyncStorage is mocked in tests).
Not verified: not run on a phone or emulator, so loading real old data, app restart and
foreground retry were not tried on a device. There is no real server.

My own notes (what I checked, changed or disagreed with):
- 

## 2026-12-31 - Claude (an AI subagent), stage 4: dependency injection
Written by Claude:
- the repository is now provided through React Context and created only in `app/_layout.tsx`
- an in-memory fake repository and view model tests, including offline then sync

Checked: tsc and jest pass.
Not verified: not run on a phone or emulator; the screens and the wiring in
`app/_layout.tsx` are not covered by a render test.

My own notes (what I checked, changed or disagreed with):
- 

## 2026-12-31 - Claude, review of the three refactors
A second AI subagent reviewed the code and found:
- a narrow sync race: a change saved as a sync was ending stayed unsent (fixed, test added)
- in the earlier code, leaving the title field renamed a habit to its ID. Stage 2 fixed it
  without saying so. Titles already damaged this way cannot be restored.
- the in-memory test fake kept the "All" category (fixed)
- HabitItem still works out "today" itself, so after midnight a row can disagree with the
  rest until the app returns to the foreground (not fixed)

My own notes (what I checked, changed or disagreed with):
- 
