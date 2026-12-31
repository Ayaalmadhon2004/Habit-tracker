# Habit Tracker

React Native (Expo) app: add habits, group them by category, mark them done each day,
and see streaks and last-7-days statistics. Data is stored on the device (AsyncStorage).

A streak continues if the gap between completions is 3 days or less.

## Architecture (MVVM, one-way data flow)

    screens/ (View)  --events-->  viewmodels/  --actions-->  models/habitsReducer
         ^                             ^                            |
         +------ ready-to-render ------+------- shared state -------+
                                                 (hooks/useHabits)

- `models/`: pure functions and the reducer (filtering, stats, state changes).
- `viewmodels/`: one hook per screen; returns what to show and what can be done.
- `screens/`: only render and forward events. Animation stays here because it is visual.

## Data (offline-first)

`data/` holds the only code that knows where data lives (`HabitRepository`).

- AsyncStorage on the device is the source of truth; the UI only reads local data.
- A change is saved locally first, then pushed to a remote data source.
- If the push fails it stays marked as pending and is retried on the next change,
  on app start and when the app returns to the foreground.
- Data saved by older versions uses the same keys and still loads.
- If loading fails, nothing is saved, so stored data is not overwritten.

The remote is a **fake** in memory (`FakeRemoteDataSource`): nothing leaves the phone
and there is no backup. It can be set to offline or failing in tests, not in the UI.

Sync is deliberately simple: for one device it pushes the latest local snapshot and
never pulls, so deletions cannot come back. It does not handle several devices or
restoring data after a reinstall.

## Dependency injection

The repository is provided through React Context. `app/_layout.tsx` is the only place
that creates the real one; the state and view models only know the `HabitRepository`
interface. Tests pass in `InMemoryHabitRepository` or a repository with an offline remote.

## Run
    npm install
    npx expo start

## Check
    npx tsc --noEmit
    npm test
