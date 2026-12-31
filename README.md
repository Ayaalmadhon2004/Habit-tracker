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

## Run
    npm install
    npx expo start

## Check
    npx tsc --noEmit
    npm test
