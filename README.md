# 2-Hour JavaScript Promises & Async Programming Class

## Contents

- `JavaScript-Promises-and-Async-Programming-2-Hour-Lecture.md` — Full 120-minute plan, detailed explanations, code samples, output predictions, exercises, full project code, quiz, glossary and further learning.
- `weather-app/index.html` — Weather App markup.
- `weather-app/style.css` — Responsive styling.
- `weather-app/script.js` — Fetch, Promises, async/await, DOM rendering, cancellation and errors.
- `practice/Practice-Exercises.md` — Student exercises and expected learning outcomes.

## Run the weather app

Open `index.html` directly in a browser. A local web server is preferred for classroom consistency. The app needs internet access to retrieve live weather.

## API and attribution

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`
- Documentation: <https://open-meteo.com/en/docs> and <https://open-meteo.com/en/docs/geocoding-api>

The provided educational, non-commercial usage requires no API key. Review Open-Meteo's terms and attribution requirements before public/commercial deployment. The app footer includes an Open-Meteo credit.

## Browser compatibility

Modern Chrome, Edge, Safari, or Firefox with JavaScript and network access enabled. The UI uses standard browser APIs: `fetch`, `URLSearchParams`, `AbortController`, `Intl.DateTimeFormat`, and DOM methods.

## Optional previews

The `weather-app-desktop-preview.png` and `weather-app-mobile-preview.png` images show the app using simulated example weather data. The running app requests current data from Open-Meteo.
