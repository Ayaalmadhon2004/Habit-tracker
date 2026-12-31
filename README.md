# Habit Tracker

React Native (Expo) app: add habits, group them by category, mark them done each day,
and see streaks and last-7-days statistics. Data is stored on the device (AsyncStorage).

A streak continues if the gap between completions is 3 days or less.

## Run
    npm install
    npx expo start

## Check
    npx tsc --noEmit
    npm test
