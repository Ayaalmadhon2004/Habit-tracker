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
