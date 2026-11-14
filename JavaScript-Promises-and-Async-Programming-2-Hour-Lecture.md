# JavaScript Promises & Asynchronous Programming

> **Audience:** Students who already know variables, functions, arrays, objects, basic DOM methods, and events.
>
> **Goal:** By the end, students can explain async JavaScript, use callbacks and Promises, write `async/await`, handle errors, call a real API with `fetch()`, and build a working Weather App with HTML, CSS, and JavaScript.

---

## The exact 120-minute lesson plan

| Time        | Topic                         | Action                         | Student action            |
| ----------- | ----------------------------- | ------------------------------ | ------------------------- |
| 00:00–00:10 | Sync vs async                 | Show blocking and timers       | Predict output            |
| 00:10–00:25 | Callbacks, timers, event loop | Trace task and microtask order | Solve callback exercise   |
| 00:25–00:45 | Promises                      | Build, settle, chain and catch | Write first Promise       |
| 00:45–01:00 | `async/await`                 | Convert chaining to async code | Add `try/catch`           |
| 01:00–01:10 | Promise helper methods        | Compare six helpers            | Identify the right helper |
| 01:10–01:20 | Fetch, HTTP, JSON             | Read a live API response       | Inspect the Network tab   |
| 01:20–01:55 | Weather App                   | Build & run in guided steps    | Implement and test search |
| 01:55–02:00 | Quiz and wrap-up              | Review tricky concepts         | Answer five questions     |

### Learning objectives

After this lecture, students should be able to:

1. Explain why JavaScript uses asynchronous operations for timers and network requests.
2. Tell the difference between a synchronous result, a callback, and a Promise.
3. Explain `pending`, `fulfilled`, and `rejected` Promise states.
4. Use `.then()`, `.catch()`, `.finally()`, and Promise chaining.
5. Write `async/await` and handle errors with `try/catch/finally`.
6. Choose between `Promise.all()`, `.allSettled()`, `.race()`, and `.any()`.
7. Request data with `fetch()`, check `response.ok`, parse JSON, and update the DOM.
8. Handle loading, bad city names, network failures, and multiple user searches.

---

# MODULE 1 — Synchronous vs Asynchronous JavaScript (10 minutes)

## 1.1 What does synchronous mean?

**Simple meaning:** Work happens one step after another. JavaScript finishes the current task before it starts the next line in the same call stack.

**Real-life example:** You are at a ticket counter. The worker completes one person's request before handling the next request.

```javascript
console.log("1. Wake up");
console.log("2. Brush teeth");
console.log("3. Eat breakfast");
```

**Expected output:**

```text
1. Wake up
2. Brush teeth
3. Eat breakfast
```

### Step-by-step explanation

1. JavaScript runs the first `console.log()`.
2. That call finishes, and JavaScript runs the second one.
3. JavaScript runs the third one.
4. The messages appear in the same order as the statements.

## 1.2 What does asynchronous mean?

**Simple meaning:** Some work takes time, such as waiting for a server. JavaScript can arrange for that work to finish later, and keep running other code now.

**Real-life example:** You order food at a restaurant and receive an order number. While the kitchen prepares your food, you can talk to friends. The restaurant notifies you when the order is ready.

```javascript
console.log("1. Place an order");

setTimeout(() => {
  console.log("2. Food is ready");
}, 2000); // Run this callback after at least about 2 seconds.

console.log("3. Talk to friends");
```

**Expected output:**

```text
1. Place an order
3. Talk to friends
2. Food is ready
```

**Explain it like this:** `setTimeout()` registers a callback for later. It does not make JavaScript wait for two seconds before running the next statement.

> **Important:** JavaScript's normal execution of code is synchronous. Browser APIs, queues, and the event loop help us handle asynchronous operations. `async` does **not** mean every line runs in parallel.

## 1.3 Blocking code vs non-blocking waiting

```javascript
console.log("Start");

// The browser can do other work while this timer waits.
setTimeout(() => console.log("Timer finished"), 1000);

console.log("End");
```

**Expected:** `Start`, `End`, then `Timer finished`.

Contrast that with a long, CPU-heavy `for` loop: it occupies the main JavaScript thread and can freeze the page. A Promise or `async/await` does not automatically move heavy calculations to another thread. For that, browsers can use Web Workers.

**Ask students:** "Will a timer with `0` milliseconds print before normal code?" No — the current synchronous code finishes first.

---

# MODULE 2 — Callbacks, Timers & the Event Loop (15 minutes)

## 2.1 Callback function

A **callback** is a function that we give to another function so that it can call it later or at an appropriate moment. A callback itself is not always asynchronous.

```javascript
function greetStudent(name, callback) {
  console.log(`Hello, ${name}!`);
  callback(); // The function received as an argument is called here.
}

function startClass() {
  console.log("Class is starting.");
}

greetStudent("Ali", startClass);
```

**Expected output:**

```text
Hello, Ali!
Class is starting.
```

Here the callback happens synchronously. Now compare an asynchronous callback:

```javascript
setTimeout(() => {
  console.log("This callback runs later.");
}, 1000);
```

## 2.2 `setTimeout()` vs `setInterval()`

- `setTimeout(callback, delay)`: schedules a callback once after **at least** the delay.
- `setInterval(callback, delay)`: schedules a callback repeatedly, with timing affected by the event loop.
- `clearTimeout(id)`: cancels a scheduled timeout.
- `clearInterval(id)`: stops an interval.

```javascript
let count = 0;

const intervalId = setInterval(() => {
  count++;
  console.log(`Tick ${count}`);

  if (count === 3) {
    clearInterval(intervalId); // Stop after three ticks.
  }
}, 1000);
```

**Expected:** `Tick 1`, `Tick 2`, `Tick 3`, roughly one second apart.

## 2.3 Callback hell: the motivation for Promises

Imagine we must complete four tasks in order, and each task takes time.

```javascript
function doTask(name, callback) {
  setTimeout(() => {
    console.log(`${name} completed`);
    callback();
  }, 500);
}

doTask("Create account", () => {
  doTask("Verify email", () => {
    doTask("Load profile", () => {
      doTask("Open dashboard", () => {
        console.log("Everything is ready!");
      });
    });
  });
});
```

**Problem:** The code moves further and further to the right. Error handling and new steps become hard to manage. This nested pattern is often called **callback hell**. Callbacks are still useful; the problem is excessive nesting and complex control flow.

## 2.4 How the browser event loop works

```text
                 JavaScript Call Stack
                 ┌───────────────────┐
                 │ Run sync code     │
                 └─────────┬─────────┘
                           │
             Browser APIs / timer / fetch
                           │
                ready callbacks/results
                           │
       ┌───────────────────┴───────────────────┐
       │                                       │
┌──────▼─────────┐                      ┌──────▼────────┐
│ Microtask queue│                      │ Task queue    │
│ Promise .then  │                      │ setTimeout    │
│ await resume   │                      │ DOM events    │
└──────┬─────────┘                      └──────┬────────┘
       │                                       │
       └──────────── Event loop ───────────────┘
              (runs when stack is clear)
```

**Easy explanation:**

1. Normal JavaScript statements run on the call stack.
2. Browser APIs handle timers or network waiting outside the stack.
3. When synchronous code is finished, queued microtasks (including Promise reactions) run before the next ordinary task.
4. A timer's delay is a _minimum wait_, not a guarantee that the callback runs at the exact millisecond.

### Predict the output — very important interview-style example

```javascript
console.log("A");

setTimeout(() => console.log("B: timer"), 0);

Promise.resolve().then(() => console.log("C: promise"));

console.log("D");
```

**Answer:**

```text
A
D
C: promise
B: timer
```

**Why?** `A` and `D` are synchronous. `C` is a Promise microtask. `B` is a timer task. After the current script finishes, the microtask runs before the timer task.

### Mini practice (2 minutes)

```javascript
console.log("One");
setTimeout(() => console.log("Two"), 100);
console.log("Three");
```

**Question:** Write the order in your notebook. **Answer:** One → Three → Two.

---

# MODULE 3 — JavaScript Promises (20 minutes)

## 3.1 What is a Promise?

A **Promise** is a JavaScript object that represents the result of an asynchronous operation. The operation might succeed and give us a value, or fail and give us a reason.

**Real-life example:** A restaurant gives you an order receipt. The receipt represents a future result: your order may be ready or the restaurant may cancel it. A JavaScript Promise is similar: it represents a result we may receive later.

### Three states

```text
                  ┌── fulfilled (success: has a value)
                  │
Pending (waiting) ├── rejected  (failure: has a reason)
                  │
                  └── cannot return to pending after settling
```

- **Pending:** Not settled yet.
- **Fulfilled:** Completed successfully; now it has a fulfillment value.
- **Rejected:** Failed; now it has a rejection reason.
- **Settled:** Either fulfilled or rejected.

> A Promise settles only once. Calling `resolve()` or `reject()` again cannot change a settled Promise. `resolve(value)` can also adopt another Promise's eventual state; the simple beginner examples below resolve with ordinary values.

## 3.2 Create your first Promise

```javascript
const foodOrder = new Promise((resolve, reject) => {
  const foodAvailable = true;

  setTimeout(() => {
    if (foodAvailable) {
      resolve("Your biryani is ready!"); // Success.
    } else {
      reject(new Error("Sorry, biryani is sold out.")); // Failure.
    }
  }, 1000);
});

console.log(foodOrder); // At this moment, the Promise may still be pending.
```

**Line-by-line explanation:**

1. `new Promise(...)` creates a Promise object.
2. The **executor** function receives `resolve` and `reject`.
3. The executor runs **immediately** and synchronously when the Promise is constructed.
4. Our timer schedules work for later.
5. `resolve()` fulfills the Promise if food is available; `reject()` rejects it otherwise.

## 3.3 `.then()` handles success

```javascript
foodOrder.then((message) => {
  console.log("SUCCESS:", message);
});
```

**Expected after about one second:** `SUCCESS: Your biryani is ready!`

`.then()` registers what to do when the Promise fulfills. Even for an already fulfilled Promise, the `.then()` callback runs asynchronously as a microtask.

## 3.4 `.catch()` handles failure

```javascript
const failedOrder = Promise.reject(new Error("Kitchen is closed"));

failedOrder.catch((error) => {
  console.log("ERROR:", error.message);
});
```

**Expected:** `ERROR: Kitchen is closed`.

Do not leave rejected Promises without a handler; browsers may warn about **unhandled Promise rejections**.

## 3.5 `.finally()` runs during cleanup

```javascript
Promise.resolve("Order accepted")
  .then((message) => console.log(message))
  .catch((error) => console.log(error.message))
  .finally(() => console.log("Hide loading spinner"));
```

**Expected:**

```text
Order accepted
Hide loading spinner
```

A `finally()` handler runs after success or failure. It does **not** receive the fulfilled value or rejection reason. Unless it throws or returns a rejected Promise, it normally passes through the earlier result.

## 3.6 Promise chaining (one step after another)

```javascript
function addTwo(number) {
  return Promise.resolve(number + 2);
}

addTwo(5)
  .then((result) => {
    console.log("Step 1:", result); // 7
    return result * 2; // Pass 14 to the next .then().
  })
  .then((result) => {
    console.log("Step 2:", result); // 14
    return addTwo(result); // Return another Promise.
  })
  .then((result) => {
    console.log("Step 3:", result); // 16
  })
  .catch((error) => console.error(error));
```

**Key rule:** `.then()` returns a **new Promise**. The value you `return` goes to the next `.then()`. If you return a Promise, the chain waits for it. If you `throw`, the chain becomes rejected until handled.

## 3.7 The common mistake: forgetting `return`

**Wrong:**

```javascript
Promise.resolve(10)
  .then((value) => {
    value * 2; // Missing return!
  })
  .then((result) => console.log(result)); // undefined
```

**Correct:**

```javascript
Promise.resolve(10)
  .then((value) => {
    return value * 2; // Now the next .then() receives 20.
  })
  .then((result) => console.log(result)); // 20
```

## 3.8 Errors travel down the chain

```javascript
Promise.resolve(100)
  .then((number) => {
    throw new Error("Something went wrong while processing " + number);
  })
  .then(() => {
    console.log("Skipped because the previous step failed");
  })
  .catch((error) => {
    console.log("Handled:", error.message);
    return "Recovered"; // A catch can recover the chain.
  })
  .then((message) => console.log(message));
```

**Expected:**

```text
Handled: Something went wrong while processing 100
Recovered
```

## 3.9 Classroom exercise: Student admission

**Task:** Create a Promise that takes 500 ms and fulfills with `"Admission approved"` when `marks >= 50`, or rejects with `"Admission rejected"` otherwise. Handle both outcomes and log `"Request completed"` in `finally()`.

**Solution:**

```javascript
const marks = 65;

const admission = new Promise((resolve, reject) => {
  setTimeout(() => {
    if (marks >= 50) resolve("Admission approved");
    else reject(new Error("Admission rejected"));
  }, 500);
});

admission
  .then((message) => console.log(message))
  .catch((error) => console.log(error.message))
  .finally(() => console.log("Request completed"));
```

---

# MODULE 4 — Async / Await (15 minutes)

## 4.1 Why do we use `async/await`?

Promise chaining works, but a long chain can be harder to read. `async/await` lets us write Promise-based code that looks more like ordinary step-by-step code.

**Important:** `async/await` does not replace Promises. It is a cleaner way of _working with_ them.

## 4.2 What does `async` do?

`async` declares an asynchronous function. **An async function always returns a Promise**, even if you return a plain value.

```javascript
async function sayHello() {
  return "Hello, students!";
}

console.log(sayHello()); // Promise object, NOT the plain string.

sayHello().then((message) => console.log(message));
// Hello, students!
```

## 4.3 What does `await` do?

`await` waits for a Promise to settle, and gives its fulfilled value. It suspends **the current async function**, not the whole browser. If the Promise rejects, `await` throws the rejection reason.

```javascript
function prepareTea() {
  return new Promise((resolve) => {
    setTimeout(() => resolve("Tea is ready"), 1000);
  });
}

async function serveTea() {
  console.log("Preparing tea...");
  const message = await prepareTea(); // Resume here after Promise fulfills.
  console.log(message);
  console.log("Serve the tea!");
}

serveTea();
console.log("I can do other work while the tea is prepared.");
```

**Expected:**

```text
Preparing tea...
I can do other work while the tea is prepared.
Tea is ready
Serve the tea!
```

## 4.4 `.then()` versus `async/await`

**With `.then()`:**

```javascript
function getNumber() {
  return Promise.resolve(5);
}

getNumber()
  .then((number) => number * 10)
  .then((answer) => console.log(answer)); // 50
```

**With `async/await`:**

```javascript
async function calculate() {
  const number = await getNumber();
  const answer = number * 10;
  console.log(answer); // 50
}

calculate();
```

Both use the same Promise result. Choose the version that makes the logic easiest to follow.

## 4.5 Handle errors using `try/catch/finally`

```javascript
function checkLogin(password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (password === "12345") resolve("Welcome back!");
      else reject(new Error("Incorrect password"));
    }, 500);
  });
}

async function login() {
  console.log("Checking login...");

  try {
    const message = await checkLogin("wrong-password");
    console.log(message);
  } catch (error) {
    console.log("Login failed:", error.message);
  } finally {
    console.log("Stop loading spinner");
  }
}

login();
```

**Expected:**

```text
Checking login...
Login failed: Incorrect password
Stop loading spinner
```

**Note:** Only use `await` inside an `async` function or in supported top-level module contexts. If you call an async function without `await` or `.then()`, you receive a Promise, not its eventual value.

## 4.6 Sequential work vs parallel work

**Sequential (about 2 seconds):**

```javascript
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function sequential() {
  console.time("sequential");
  await wait(1000); // Wait for first task.
  await wait(1000); // Then start second task.
  console.timeEnd("sequential"); // Approximately 2000 ms.
}

sequential();
```

**Concurrent waiting (about 1 second):**

```javascript
async function parallel() {
  console.time("parallel");
  const first = wait(1000); // Start first timer.
  const second = wait(1000); // Start second timer immediately.
  await Promise.all([first, second]);
  console.timeEnd("parallel"); // Approximately 1000 ms.
}

parallel();
```

The timing is approximate; the browser and computer may add delays. `Promise.all()` does not create new JavaScript threads. It is useful when operations, like two independent network requests, can make progress while we wait.

---

# MODULE 5 — Promise Utility Methods (10 minutes)

Sometimes we work with _many_ Promises. JavaScript gives us these useful helpers:

| Method                      | What it does                                                                      | Good use case                                    |
| --------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------ |
| `Promise.resolve(value)`    | Creates an already-fulfilled Promise for an ordinary value (or adopts a thenable) | Quick demonstrations / Promise-compatible return |
| `Promise.reject(reason)`    | Creates an already-rejected Promise                                               | Simulate an error                                |
| `Promise.all([...])`        | Fulfills with all results when all fulfill; rejects as soon as one rejects        | All data is required                             |
| `Promise.allSettled([...])` | Waits until every input settles, whether success or failure                       | Show every result                                |
| `Promise.race([...])`       | Settles according to the first settled input                                      | First result/timeout pattern                     |
| `Promise.any([...])`        | Fulfills with first fulfilled result; rejects with `AggregateError` if all reject | First successful result                          |

### 5.1 `Promise.resolve()` and `Promise.reject()`

```javascript
Promise.resolve("Everything worked").then((message) => console.log(message));

Promise.reject(new Error("Something failed")).catch((error) =>
  console.log(error.message),
);
```

### 5.2 `Promise.all()` — need _every_ result

```javascript
const profile = Promise.resolve({ name: "Ayesha" });
const notifications = Promise.resolve(["New message", "Course update"]);

Promise.all([profile, notifications])
  .then(([user, messages]) => {
    console.log(user.name); // Ayesha
    console.log(messages.length); // 2
  })
  .catch((error) => console.error(error));
```

If one input rejects, `Promise.all()` rejects. **It does not automatically cancel the other operations.**

### 5.3 `Promise.allSettled()` — collect success and failure

```javascript
Promise.allSettled([
  Promise.resolve("Student A passed"),
  Promise.reject(new Error("Student B record missing")),
]).then((results) => console.log(results));
```

**Expected structure:**

```text
[
  { status: "fulfilled", value: "Student A passed" },
  { status: "rejected", reason: Error("Student B record missing") }
]
```

### 5.4 `Promise.race()` — first to settle (success _or_ failure)

```javascript
const fast = new Promise((resolve) => setTimeout(() => resolve("Fast"), 300));
const slow = new Promise((resolve) => setTimeout(() => resolve("Slow"), 1000));

Promise.race([fast, slow]).then(console.log); // Fast
```

### 5.5 `Promise.any()` — first successful result

```javascript
Promise.any([
  Promise.reject(new Error("Server A failed")),
  Promise.resolve("Server B worked"),
  Promise.resolve("Server C worked"),
]).then(console.log); // Server B worked
```

If _every_ input rejects, `Promise.any()` rejects with an `AggregateError` containing the errors.

### Quick comparison question

1. "Show user data only if _both_ profile and orders succeed." → `Promise.all()`.
2. "Show the results of five requests, even if some fail." → `Promise.allSettled()`.
3. "Take the first successful server." → `Promise.any()`.
4. "Use whichever operation settles first." → `Promise.race()`.

---

# MODULE 6 — APIs, HTTP, JSON & `fetch()` (10 minutes)

## 6.1 What is an API?

An **API** is a way for one program to request information or services from another program. A weather app asks a weather provider for temperature, humidity, and forecasts.

```text
Browser (our Weather App)
        │
        │  HTTP GET request
        ▼
Weather API server
        │
        │  JSON response
        ▼
JavaScript reads the data and updates HTML
```

## 6.2 What is JSON?

**JSON** means JavaScript Object Notation. It is a common text format used to send structured data between applications.

```json
{
  "city": "Karachi",
  "temperature": 29,
  "conditions": "Sunny"
}
```

This is JSON text. After parsing, JavaScript can access values like `data.city`.

## 6.3 Your first `fetch()` request

```javascript
async function loadPost() {
  try {
    // This is a public sample API used for teaching.
    const response = await fetch(
      "https://jsonplaceholder.typicode.com/posts/1",
    );

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const post = await response.json(); // Parse the body into a JavaScript object.
    console.log("Post title:", post.title);
  } catch (error) {
    console.error("Could not load the post:", error.message);
  }
}

loadPost();
```

**Step by step:**

1. `fetch(url)` starts a request and returns a Promise for a `Response` object.
2. `await` gets that Response.
3. `response.ok` checks for HTTP status 200–299.
4. `response.json()` asynchronously parses the response body.
5. We read a property from the parsed JavaScript object.
6. `catch` handles rejected requests, parse failures, or errors we throw.

**Critical interview point:** HTTP 404/500 responses usually do **not** reject `fetch()` by themselves. Always check `response.ok` when HTTP errors should count as failures.

## 6.4 Preview the Weather APIs

We use two Open-Meteo endpoints, with no API key required for the non-commercial classroom example. Internet access is required. Check the provider's current terms before deploying commercially.

**A. Turn a city name into coordinates:**

```text
https://geocoding-api.open-meteo.com/v1/search?name=Karachi&count=1&language=en&format=json
```

The response includes a `results` array with `name`, `latitude`, `longitude`, `country`, and other location fields (when available).

**B. Request weather for those coordinates:**

```text
https://api.open-meteo.com/v1/forecast?latitude=24.86&longitude=67.01&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5
```

The coordinates shown above are illustrative. Our program obtains actual coordinates from the city search instead of hard-coding them.

**The dependency:** We must find the city's coordinates _before_ requesting that city's weather. That is why the two API requests in our final app use sequential `await` statements.

### Demonstration (DevTools)

1. Open Chrome DevTools → **Network** → **Fetch/XHR**.
2. Run the `fetch()` code.
3. Click the request. Show **Headers**, **Response**, and **Status Code**.
4. Switch to the **Console** to see JavaScript output.

**Official documentation**

- Forecast API: <https://open-meteo.com/en/docs>
- Geocoding API: <https://open-meteo.com/en/docs/geocoding-api>
- WMO weather codes: see the weather-code section of the forecast documentation.

---

# FINAL LIVE PROJECT — Build the Weather App (35 minutes)

## What we are building

**Cloudline:** A modern weather dashboard with a city search field, current temperature, weather icon and description, feels-like temperature, humidity, wind speed, precipitation, and a five-day forecast.

The project is built with **HTML, CSS, and plain JavaScript** — no React, framework, API key, or build tools required.

### Recommended 35-minute classroom split

| Minute | Work                                                   |
| ------ | ------------------------------------------------------ |
| 00–05  | Explore files and explain HTML structure               |
| 05–10  | Walk through the provided CSS and responsive layout    |
| 10–15  | Get city coordinates with `fetch()` and `await`        |
| 15–22  | Fetch forecast and show current weather                |
| 22–28  | Render five-day forecast and wire form submission      |
| 28–32  | Loading state, `try/catch/finally`, bad-city test      |
| 32–35  | Run final test and explain how Promises connect it all |

**Tip:** For this short block, copy the provided `index.html` and `style.css` to every student's laptop before class. Students should type and understand key JavaScript functions rather than spending most of the time on styling.

## Project structure

```text
weather-app/
├── index.html       # Page layout and UI elements
├── style.css        # Colors, cards, responsive layout and animations
└── script.js        # Events, async API calls, errors, DOM updates
```

## Step 1 — Create the project folder

Create a folder named `weather-app` and put the three files into it. You can copy the complete source from the next sections, or use the already-completed project in this ZIP.

## Step 2 — Understand the HTML

The important elements are:

- `#searchForm`: submits the city without reloading the page.
- `#cityInput`: where students type a city.
- `#statusMessage`: displays loading and error messages.
- `#emptyState`: shown before the first successful search.
- `#weatherPanel`: hidden until we have weather data.
- `#temperature`, `#humidity`, and similar IDs: where JavaScript writes text.
- `#forecastList`: the container into which JavaScript adds five forecast cards.

Try this simple DOM update in the Console after opening the page:

```javascript
document.querySelector("#main-heading").textContent = "My first Weather App";
```

The heading changes immediately. This is the same idea we use to display weather data later.

## Step 3 — Understand the CSS

The stylesheet is separated into numbered sections: design tokens, reset, atmospheric background, search, status, current-weather card, metrics, forecast, and responsive layouts. Students can edit variables such as `--page` or `--violet` to personalize the colors.

## Step 4 — Connect the Geocoding API

Start with this **small teaching version**:

```javascript
async function findCity(cityName) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`;
  const response = await fetch(url);

  if (!response.ok) throw new Error("City search failed");

  const data = await response.json();
  if (!data.results?.length) throw new Error("City not found");

  return data.results[0];
}

// Try in the Console (top-level await works in many browser DevTools consoles):
// await findCity("Karachi");
```

**Explain:** `encodeURIComponent()` handles characters such as spaces in the name. In the final application we use `URLSearchParams`, which also safely builds query parameters.

## Step 5 — Fetch the weather

We need the coordinates from Step 4:

```javascript
async function getSimpleWeather(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`;
  const response = await fetch(url);

  if (!response.ok) throw new Error("Weather request failed");

  return response.json();
}

async function demoWeather() {
  try {
    const city = await findCity("Karachi");
    const weather = await getSimpleWeather(city.latitude, city.longitude);
    console.log("City:", city.name);
    console.log("Temperature:", weather.current.temperature_2m);
  } catch (error) {
    console.error(error.message);
  }
}

demoWeather();
```

**Discussion:** The second request depends on the first one. If `findCity()` fails, the code jumps to `catch` and does not request weather.

## Step 6 — Write results on the page

The full app uses this pattern:

```javascript
// Pretend the API returned 29 degrees Celsius.
const temperatureFromAPI = 29;
document.querySelector("#temperature").textContent = `${temperatureFromAPI}°`;
```

We also display city name, country, humidity, wind, precipitation, and the weather description. The complete implementation is shown in `script.js` below.

## Step 7 — Draw the five forecast cards

Open-Meteo returns arrays such as:

```javascript
const exampleDaily = {
  time: ["2026-11-13", "2026-11-14"],
  temperature_2m_max: [31, 30],
  temperature_2m_min: [22, 21],
};

exampleDaily.time.forEach((date, index) => {
  console.log(date, exampleDaily.temperature_2m_max[index]);
});
```

**Expected:**

```text
2026-11-13 31
2026-11-14 30
```

**Explain:** Each array index belongs to the same day. Index `0` represents the first day, index `1` the second, and so on. The final JavaScript file uses `document.createElement()` and `append()` to create forecast cards safely.

## Step 8 — Add loading, errors and cancellation

The final `searchWeather()` function:

1. Trims the input and checks for empty text.
2. Cancels an earlier unfinished search using `AbortController`.
3. Shows a loading message and disables the search button.
4. `await`s the city and weather requests.
5. Updates the UI on success.
6. Uses `catch` for network errors and unknown cities.
7. Uses `finally` to stop the spinner.

### What is `AbortController`?

If a user searches for Karachi and immediately searches for Lahore, the Karachi request may finish later than Lahore. Without protection, the older result could overwrite the newer one. `AbortController` lets us ask `fetch()` to cancel the old request.

```javascript
const controller = new AbortController();

// Pass the signal to a request:
// fetch(url, { signal: controller.signal });

// Later, if the user starts another search:
controller.abort();
```

Cancellation is a small advanced feature already provided in the final project. It is not a Promise method, and not every asynchronous operation supports cancellation.

## Step 9 — Run and test

Open a terminal inside the `weather-app` folder and run either command:

```bash
# If Python is installed:
python3 -m http.server 5500
```

or

```bash
# If you have Node.js:
npx serve .
```

With the Python command, visit <http://localhost:5500> in Chrome. With `npx serve`, use the URL printed in the terminal.

### Manual test checklist

- [ ] On page load, Karachi is searched automatically.
- [ ] Searching `Lahore` displays a temperature and location.
- [ ] Searching `London` updates the five-day forecast.
- [ ] Searching `not-a-real-city-zzzzzz` displays a friendly error.
- [ ] The loading message appears while a request is pending.
- [ ] The page works at a mobile-sized browser width.
- [ ] Rapidly searching two cities does not display an older result over a newer one.
- [ ] Browser DevTools Network tab shows requests to both Open-Meteo endpoints.

**If the app is not loading:** Check your internet connection, browser console, the Network tab, spelling of URL parameters, and whether Open-Meteo is reachable. Browser extensions or network restrictions can also block calls.

---

# COMPLETE FINAL PROJECT SOURCE CODE

> The next three sections reproduce the working files supplied in `weather-app/`. Students can copy them as-is. In class, walk through the important parts rather than reading every CSS declaration out loud.

## HTML: structure and accessible search — `index.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#10152d" />
    <meta
      name="description"
      content="Search current weather and a five-day forecast for cities worldwide."
    />
    <title>Cloudline — Your Weather, Beautifully Simple</title>
    <link rel="stylesheet" href="style.css" />
    <script src="script.js" defer></script>
  </head>
  <body data-theme="day">
    <div class="background-orb orb-one" aria-hidden="true"></div>
    <div class="background-orb orb-two" aria-hidden="true"></div>

    <div class="app-shell">
      <header class="site-header">
        <a class="brand" href="./index.html" aria-label="Cloudline home">
          <span class="brand-symbol" aria-hidden="true">☁</span>
          <span>cloudline<span class="brand-period">.</span></span>
        </a>
        <span class="header-note"
          ><span class="live-dot" aria-hidden="true"></span> LIVE WEATHER</span
        >
      </header>

      <main>
        <section class="intro" aria-labelledby="main-heading">
          <p class="eyebrow">YOUR SKY, AT A GLANCE</p>
          <h1 id="main-heading">
            A little clarity,<br /><em>whatever the weather.</em>
          </h1>
          <p class="intro-description">
            Real-time conditions and a simple five-day forecast, for wherever
            life takes you.
          </p>

          <form id="searchForm" class="search-form" role="search">
            <label for="cityInput" class="visually-hidden">City name</label>
            <span class="search-icon" aria-hidden="true">⌕</span>
            <input
              id="cityInput"
              name="city"
              type="search"
              placeholder="Search a city, e.g. Karachi"
              autocomplete="off"
              maxlength="80"
            />
            <button id="searchButton" class="search-button" type="submit">
              <span id="searchButtonText">Get weather</span>
              <span
                id="searchSpinner"
                class="button-spinner"
                hidden
                aria-hidden="true"
              ></span>
              <span aria-hidden="true">↗</span>
            </button>
          </form>

          <div class="suggestions" aria-label="Try a popular city">
            <span class="suggestions-label">TRY:</span>
            <button type="button" class="city-chip" data-city="Karachi">
              Karachi
            </button>
            <button type="button" class="city-chip" data-city="Lahore">
              Lahore
            </button>
            <button type="button" class="city-chip" data-city="Islamabad">
              Islamabad
            </button>
            <button type="button" class="city-chip" data-city="London">
              London
            </button>
          </div>
        </section>

        <div
          id="statusMessage"
          class="status-message"
          role="status"
          aria-live="polite"
          hidden
        ></div>

        <section
          id="emptyState"
          class="empty-state"
          aria-label="Weather search instructions"
        >
          <span class="empty-icon" aria-hidden="true">🌤️</span>
          <p>Search for a city to see its weather.</p>
        </section>

        <div id="weatherPanel" class="weather-panel" hidden>
          <section class="today-card" aria-labelledby="current-heading">
            <div class="today-left">
              <div class="today-topline">
                <span class="today-tag">CURRENT CONDITIONS</span
                ><span class="today-separator">/</span
                ><span id="localTime">Local time</span>
              </div>
              <h2 id="current-heading" class="city-heading">—</h2>
              <p id="countryName" class="country-name">—</p>
              <div class="temperature-line">
                <span id="temperature" class="temperature">--°</span>
                <span
                  id="weatherIcon"
                  class="weather-emoji"
                  role="img"
                  aria-label="Weather icon"
                  >☀️</span
                >
              </div>
              <p id="weatherDescription" class="weather-description">—</p>
              <p class="feels-like">
                Feels like <strong id="feelsLike">—</strong>
              </p>
            </div>
            <div class="today-right" aria-hidden="true">
              <div class="sun-disc"></div>
              <div class="cloud cloud-back"></div>
              <div class="cloud cloud-front"></div>
              <span class="scene-tiny-star star-one">✦</span>
              <span class="scene-tiny-star star-two">✧</span>
            </div>
            <div class="today-bottom">
              <span class="weather-bullet"></span>
              <span id="conditionSummary">Your weather, right now</span>
            </div>
          </section>

          <section class="metrics" aria-label="Weather measurements">
            <article class="metric-card">
              <span class="metric-icon humidity" aria-hidden="true">◒</span
              ><span class="metric-label">Humidity</span
              ><strong id="humidity" class="metric-value">—</strong
              ><span class="metric-footnote">Relative humidity</span>
            </article>
            <article class="metric-card">
              <span class="metric-icon wind" aria-hidden="true">≋</span
              ><span class="metric-label">Wind speed</span
              ><strong id="windSpeed" class="metric-value">—</strong
              ><span class="metric-footnote">At 10 metres</span>
            </article>
            <article class="metric-card">
              <span class="metric-icon precipitation" aria-hidden="true">♢</span
              ><span class="metric-label">Precipitation</span
              ><strong id="precipitation" class="metric-value">—</strong
              ><span class="metric-footnote">Current amount</span>
            </article>
          </section>

          <section class="forecast-section" aria-labelledby="forecast-heading">
            <div class="section-heading">
              <div>
                <p class="eyebrow">LOOKING AHEAD</p>
                <h2 id="forecast-heading">The next five days</h2>
              </div>
              <span class="forecast-subtitle">Daily highs &amp; lows</span>
            </div>
            <div
              id="forecastList"
              class="forecast-list"
              aria-label="Five-day forecast"
            ></div>
          </section>
        </div>
      </main>

      <footer class="site-footer">
        <span>Made for learning async JavaScript.</span
        ><span
          >Weather data by
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noopener noreferrer"
            >Open-Meteo</a
          ></span
        >
      </footer>
    </div>
  </body>
</html>
```

## CSS: modern responsive design — `style.css`

```css
/* 01. Design tokens: edit these colors to make the app your own. */
:root {
  color-scheme: dark;
  --page: #0c1023;
  --panel: #171d37;
  --panel-soft: #1b2340;
  --text: #f4f5ff;
  --muted: #aab3ce;
  --stroke: rgba(255, 255, 255, 0.12);
  --violet: #b5a4ff;
  --accent: #debcff;
  --error-bg: #3f202f;
  --error-text: #ffd5dd;
  font-family:
    Inter,
    ui-sans-serif,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
}

/* 02. Global reset. */
* {
  box-sizing: border-box;
}
html {
  scroll-behavior: smooth;
}
body {
  min-height: 100vh;
  margin: 0;
  background: var(--page);
  color: var(--text);
  overflow-x: hidden;
}
button,
input {
  font: inherit;
}
button {
  cursor: pointer;
}
a {
  color: inherit;
}
[hidden] {
  display: none !important;
}
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
button:focus-visible,
input:focus-visible,
a:focus-visible {
  outline: 3px solid #d3c5ff;
  outline-offset: 3px;
}

/* 03. Atmospheric background. */
.background-orb {
  position: fixed;
  z-index: -1;
  width: 620px;
  height: 620px;
  filter: blur(120px);
  pointer-events: none;
  opacity: 0.17;
  border-radius: 50%;
}
.orb-one {
  top: -300px;
  right: -180px;
  background: #9e76ff;
}
.orb-two {
  top: 300px;
  left: -400px;
  background: #367eb0;
}
.app-shell {
  width: min(1100px, calc(100% - 48px));
  margin: 0 auto;
}
.site-header {
  padding: 32px 0 36px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-size: 25px;
  font-weight: 800;
  letter-spacing: -1.2px;
  text-decoration: none;
}
.brand-symbol {
  width: 39px;
  height: 39px;
  display: grid;
  place-items: center;
  font-size: 28px;
  border-radius: 13px;
  background: #ddd0ff;
  color: #493d80;
}
.brand-period {
  color: #bcaaff;
}
.header-note,
.eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2.6px;
  color: #bcb0ff;
}
.header-note {
  display: flex;
  align-items: center;
  gap: 10px;
}
.live-dot {
  width: 7px;
  height: 7px;
  background: #a0ecba;
  border-radius: 50%;
  box-shadow: 0 0 0 4px rgba(160, 236, 186, 0.13);
}

/* 04. Intro and accessible search form. */
.intro {
  max-width: 740px;
  margin: 12px auto 42px;
  text-align: center;
}
.eyebrow {
  margin: 0 0 14px;
}
h1 {
  font-size: clamp(36px, 5.5vw, 63px);
  font-weight: 790;
  letter-spacing: -3.3px;
  line-height: 1.12;
  margin: 0;
}
h1 em {
  color: #b7aeed;
  font-style: normal;
}
.intro-description {
  font-size: 15px;
  color: var(--muted);
  line-height: 1.7;
  margin: 18px 0 27px;
}
.search-form {
  display: flex;
  align-items: center;
  width: min(610px, 100%);
  margin: 0 auto;
  padding: 7px 7px 7px 18px;
  background: rgba(255, 255, 255, 0.085);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 18px;
  box-shadow: 0 14px 45px rgba(0, 0, 0, 0.12);
}
.search-form:focus-within {
  border-color: #b9adff;
  box-shadow: 0 0 0 3px rgba(185, 173, 255, 0.12);
}
.search-icon {
  flex: 0 0 auto;
  color: #a8acc5;
  font-size: 29px;
  margin-right: 10px;
  line-height: 1;
  transform: rotate(-15deg);
}
.search-form input {
  flex: 1;
  min-width: 0;
  border: 0;
  color: white;
  background: transparent;
  outline: none;
  font-size: 14px;
  padding: 12px 0;
}
.search-form input::placeholder {
  color: #abb0ca;
}
.search-form input::-webkit-search-cancel-button {
  cursor: pointer;
}
.search-button {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 13px;
  min-height: 44px;
  padding: 0 21px;
  background: #d7c6ff;
  color: #292148;
  border: 0;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 800;
  transition:
    transform 0.15s ease,
    background 0.15s ease;
}
.search-button:hover {
  background: #e3d6ff;
  transform: translateY(-1px);
}
.search-button:disabled {
  opacity: 0.68;
  cursor: wait;
  transform: none;
}
.button-spinner {
  width: 12px;
  height: 12px;
  border: 2px solid rgba(41, 33, 72, 0.25);
  border-top-color: #292148;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.suggestions {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 16px;
}
.suggestions-label {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.4px;
  color: #98a2c2;
  margin-right: 3px;
}
.city-chip {
  border: 1px solid var(--stroke);
  background: rgba(255, 255, 255, 0.035);
  color: #c9cde3;
  border-radius: 99px;
  padding: 8px 13px;
  font-size: 12px;
}
.city-chip:hover {
  border-color: #bba9f2;
  color: white;
  background: rgba(255, 255, 255, 0.09);
}

/* 05. Loading and error states. */
.status-message {
  border: 1px solid rgba(189, 171, 255, 0.4);
  background: rgba(165, 143, 255, 0.11);
  padding: 15px 18px;
  color: #e5dbff;
  border-radius: 15px;
  margin: 0 0 18px;
  font-size: 14px;
}
.status-message.is-error {
  background: var(--error-bg);
  color: var(--error-text);
  border-color: rgba(255, 126, 153, 0.35);
}
.empty-state {
  min-height: 250px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
  border: 1px dashed rgba(255, 255, 255, 0.2);
  border-radius: 22px;
  color: var(--muted);
}
.empty-icon {
  font-size: 54px;
}
.empty-state p {
  font-size: 14px;
}

/* 06. Current conditions hero card. */
.weather-panel {
  animation: fade-in 0.3s ease both;
}
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.today-card {
  min-height: 370px;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  position: relative;
  overflow: hidden;
  border-radius: 25px;
  border: 1px solid rgba(217, 202, 255, 0.25);
  background: linear-gradient(122deg, #4d507f 0%, #7971a9 50%, #aea3c8 100%);
  box-shadow: 0 28px 80px rgba(9, 11, 29, 0.27);
}
body[data-theme="night"] .today-card {
  background: linear-gradient(120deg, #252d5c, #4a4e83 54%, #737caa);
}
.today-left {
  padding: 38px 44px 72px;
  position: relative;
  z-index: 2;
}
.today-topline {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.82);
  font-weight: 700;
  letter-spacing: 1.8px;
}
.today-separator {
  opacity: 0.6;
}
.city-heading {
  margin: 25px 0 4px;
  font-size: clamp(29px, 4vw, 42px);
  letter-spacing: -1.8px;
  font-weight: 760;
}
.country-name {
  margin: 0;
  color: rgba(255, 255, 255, 0.78);
  font-size: 13px;
}
.temperature-line {
  display: flex;
  align-items: center;
  gap: 25px;
  margin: 13px 0 -8px;
}
.temperature {
  font-size: clamp(85px, 10vw, 128px);
  font-weight: 720;
  letter-spacing: -9px;
  line-height: 1.18;
}
.weather-emoji {
  font-size: 59px;
  filter: drop-shadow(0 8px 12px rgba(22, 28, 72, 0.22));
}
.weather-description {
  margin: 0 0 7px;
  font-size: 20px;
  font-weight: 600;
}
.feels-like {
  margin: 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
}
.feels-like strong {
  color: white;
}
.today-right {
  position: relative;
  min-height: 290px;
  overflow: hidden;
}
.sun-disc {
  position: absolute;
  width: 245px;
  height: 245px;
  right: 18%;
  top: 57px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 30%,
    #fff4e1,
    #f5ddb9 60%,
    #e7c5b1 100%
  );
  box-shadow:
    0 0 65px rgba(255, 238, 199, 0.45),
    0 0 145px rgba(255, 255, 255, 0.2);
}
body[data-theme="night"] .sun-disc {
  width: 185px;
  height: 185px;
  top: 77px;
  background: #e6e7ff;
  box-shadow:
    0 0 50px rgba(208, 213, 255, 0.47),
    0 0 120px rgba(255, 255, 255, 0.1);
}
.cloud {
  position: absolute;
  width: 250px;
  height: 91px;
  background: rgba(255, 255, 255, 0.37);
  border-radius: 999px;
  filter: blur(2px);
}
.cloud::before,
.cloud::after {
  content: "";
  position: absolute;
  background: inherit;
  border-radius: 50%;
}
.cloud::before {
  width: 125px;
  height: 125px;
  left: 35px;
  top: -56px;
}
.cloud::after {
  width: 95px;
  height: 95px;
  left: 135px;
  top: -38px;
}
.cloud-back {
  right: 15%;
  bottom: 52px;
  opacity: 0.6;
  transform: scale(0.8);
}
.cloud-front {
  right: -65px;
  bottom: 13px;
  opacity: 0.75;
}
.scene-tiny-star {
  position: absolute;
  font-size: 28px;
  opacity: 0.6;
}
.star-one {
  top: 24%;
  left: 15%;
}
.star-two {
  top: 50%;
  right: 8%;
}
.today-bottom {
  position: absolute;
  z-index: 3;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 10px;
  align-items: center;
  height: 48px;
  padding: 0 44px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
  background: rgba(15, 19, 50, 0.13);
  border-top: 1px solid rgba(255, 255, 255, 0.18);
}
.weather-bullet {
  background: #d3ffc7;
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

/* 07. Three metric cards. */
.metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin: 18px 0 39px;
}
.metric-card {
  min-height: 155px;
  padding: 22px 23px;
  border: 1px solid var(--stroke);
  background: rgba(255, 255, 255, 0.045);
  border-radius: 19px;
  display: grid;
  grid-template-columns: auto 1fr;
  align-content: start;
  column-gap: 12px;
}
.metric-icon {
  grid-row: span 3;
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  background: rgba(195, 168, 255, 0.12);
  border-radius: 12px;
  color: #cabbff;
  font-size: 22px;
}
.metric-label {
  align-self: center;
  color: #b6bdd7;
  font-size: 12px;
}
.metric-value {
  margin-top: 12px;
  font-size: 30px;
  line-height: 1.25;
  font-weight: 740;
  letter-spacing: -1px;
}
.metric-footnote {
  margin-top: 4px;
  font-size: 11px;
  color: #8e9bb9;
}

/* 08. Five-day forecast. */
.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 16px;
  margin-bottom: 18px;
}
.section-heading .eyebrow {
  margin-bottom: 8px;
}
.section-heading h2 {
  margin: 0;
  font-size: 26px;
  letter-spacing: -1px;
}
.forecast-subtitle {
  font-size: 12px;
  color: var(--muted);
  padding-bottom: 4px;
}
.forecast-list {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
}
.forecast-day {
  border-radius: 19px;
  border: 1px solid var(--stroke);
  background: rgba(255, 255, 255, 0.045);
  padding: 22px 13px;
  text-align: center;
  transition: background 0.15s ease;
}
.forecast-day:first-child {
  border-color: rgba(200, 176, 255, 0.5);
  background: rgba(196, 169, 255, 0.09);
}
.forecast-day:hover {
  background: rgba(255, 255, 255, 0.085);
}
.forecast-name {
  color: #e8ebfb;
  font-size: 13px;
  font-weight: 700;
  margin: 0;
}
.forecast-date {
  color: #9ca7c4;
  font-size: 11px;
  margin: 5px 0 17px;
}
.forecast-icon {
  font-size: 38px;
  margin: 0 0 12px;
}
.forecast-condition {
  color: #aeb7d1;
  font-size: 11px;
  min-height: 30px;
  margin: 0 0 17px;
}
.forecast-temps {
  display: flex;
  justify-content: center;
  gap: 12px;
  align-items: baseline;
  font-size: 18px;
  font-weight: 750;
}
.forecast-low {
  color: #9aa5c6;
  font-size: 15px;
  font-weight: 500;
}

/* 09. Footer + mobile layouts. */
.site-footer {
  margin: 64px 0 25px;
  padding-top: 19px;
  border-top: 1px solid var(--stroke);
  display: flex;
  justify-content: space-between;
  gap: 16px;
  color: #8d99bb;
  font-size: 11px;
}
.site-footer a {
  text-decoration: underline;
  text-underline-offset: 3px;
}
@media (max-width: 760px) {
  .app-shell {
    width: min(100% - 30px, 610px);
  }
  .site-header {
    padding: 23px 0 28px;
  }
  .intro {
    margin: 14px auto 30px;
  }
  h1 {
    letter-spacing: -1.6px;
  }
  .today-card {
    grid-template-columns: 1fr;
    min-height: 380px;
  }
  .today-left {
    padding: 29px 27px 68px;
  }
  .today-right {
    position: absolute;
    width: 50%;
    height: 75%;
    right: -4%;
    bottom: 18px;
    min-height: 0;
    opacity: 0.65;
  }
  .sun-disc {
    width: 175px;
    height: 175px;
    top: 60px;
    right: -15px;
  }
  .today-bottom {
    padding: 0 27px;
  }
  .city-heading {
    margin-top: 30px;
  }
  .temperature-line {
    gap: 14px;
  }
  .temperature {
    font-size: 88px;
  }
  .weather-emoji {
    font-size: 44px;
  }
  .metrics {
    gap: 10px;
  }
  .metric-card {
    padding: 15px 12px;
    grid-template-columns: 1fr;
    min-height: 150px;
  }
  .metric-icon {
    grid-row: auto;
    width: 30px;
    height: 30px;
    margin-bottom: 9px;
  }
  .metric-value {
    font-size: 23px;
  }
  .forecast-list {
    grid-template-columns: repeat(5, minmax(145px, 1fr));
    overflow-x: auto;
    padding-bottom: 8px;
    scroll-snap-type: x mandatory;
  }
  .forecast-day {
    scroll-snap-align: start;
  }
}
@media (max-width: 480px) {
  .header-note {
    font-size: 9px;
    letter-spacing: 1.2px;
  }
  .brand {
    font-size: 22px;
  }
  .intro-description {
    font-size: 13px;
  }
  .search-form {
    padding-left: 11px;
  }
  .search-form input {
    font-size: 12px;
  }
  .search-button {
    padding: 0 12px;
    gap: 7px;
    font-size: 11px;
  }
  .search-icon {
    margin-right: 4px;
  }
  .today-card {
    min-height: 355px;
  }
  .today-topline {
    font-size: 9px;
  }
  .temperature {
    font-size: 78px;
  }
  .today-right {
    opacity: 0.4;
  }
  .metrics {
    grid-template-columns: 1fr;
  }
  .metric-card {
    display: grid;
    grid-template-columns: 40px 1fr;
    min-height: 96px;
    padding: 14px;
  }
  .metric-icon {
    grid-row: span 3;
  }
  .metric-value {
    margin-top: 5px;
  }
  .forecast-subtitle {
    display: none;
  }
  .site-footer {
    flex-direction: column;
  }
}
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

## JavaScript: asynchronous API requests and DOM updates — `script.js`

```javascript
"use strict";

// STEP 1: Select HTML elements once, so we can update them later.
const searchForm = document.querySelector("#searchForm");
const cityInput = document.querySelector("#cityInput");
const searchButton = document.querySelector("#searchButton");
const searchButtonText = document.querySelector("#searchButtonText");
const searchSpinner = document.querySelector("#searchSpinner");
const statusMessage = document.querySelector("#statusMessage");
const emptyState = document.querySelector("#emptyState");
const weatherPanel = document.querySelector("#weatherPanel");
const forecastList = document.querySelector("#forecastList");

// If the student searches again before a request finishes, cancel the old one.
let activeController = null;

// STEP 2: Make a reusable helper for JSON requests.
async function fetchJSON(url, signal) {
  // fetch() returns a Promise. await pauses THIS async function (not the whole page).
  const response = await fetch(url, { signal });

  // fetch() does not reject automatically for HTTP 404 or 500 responses.
  if (!response.ok) {
    throw new Error(
      `Server returned HTTP ${response.status}. Please try again.`,
    );
  }

  // Reading and parsing the JSON body is also asynchronous.
  return response.json();
}

// STEP 3: Search for a city's coordinates using the Geocoding API.
async function findCity(cityName, signal) {
  // URLSearchParams safely encodes city names, including spaces and special characters.
  const params = new URLSearchParams({
    name: cityName,
    count: "1",
    language: "en",
    format: "json",
  });
  const url = `https://geocoding-api.open-meteo.com/v1/search?${params}`;
  const data = await fetchJSON(url, signal);

  // Some searches return an object without a 'results' field.
  if (!Array.isArray(data.results) || data.results.length === 0) {
    throw new Error(
      `No city found for “${cityName}”. Please check the spelling.`,
    );
  }

  // For this beginner project, take the first matching city.
  return data.results[0];
}

// STEP 4: Request current conditions AND the five-day forecast.
async function getWeather(latitude, longitude, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto", // Use the city's local time zone.
    forecast_days: "5", // Today plus the next four days.
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
  });
  const url = `https://api.open-meteo.com/v1/forecast?${params}`;
  const weatherData = await fetchJSON(url, signal);

  // Validate the fields that our UI needs before using them.
  if (
    !weatherData.current ||
    !weatherData.daily ||
    !Array.isArray(weatherData.daily.time)
  ) {
    throw new Error("Weather data is unavailable right now. Please try later.");
  }

  return weatherData;
}

// STEP 5: Convert numeric WMO weather codes to human-friendly text and emoji.
// Reference: https://open-meteo.com/en/docs (WMO Weather interpretation codes)
function getWeatherInfo(code, isDay = true) {
  if (code === 0)
    return { description: "Clear sky", icon: isDay ? "☀️" : "🌙" };
  if (code === 1)
    return { description: "Mainly clear", icon: isDay ? "🌤️" : "🌙" };
  if (code === 2) return { description: "Partly cloudy", icon: "⛅" };
  if (code === 3) return { description: "Overcast", icon: "☁️" };
  if ([45, 48].includes(code)) return { description: "Foggy", icon: "🌫️" };
  if ([51, 53, 55, 56, 57].includes(code))
    return { description: "Drizzle", icon: "🌦️" };
  if ([61, 63, 65, 66, 67].includes(code))
    return { description: "Rainy", icon: "🌧️" };
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return { description: "Snowy", icon: "❄️" };
  if ([80, 81, 82].includes(code))
    return { description: "Rain showers", icon: "🌦️" };
  if ([95, 96, 99].includes(code))
    return { description: "Thunderstorm", icon: "⛈️" };
  return { description: "Weather conditions", icon: "🌤️" };
}

// Format daily dates at local midday to avoid date shifts across time zones.
function formatForecastDate(dateString, options) {
  return new Intl.DateTimeFormat("en-US", options).format(
    new Date(`${dateString}T12:00:00`),
  );
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message; // textContent is safer than innerHTML for user data.
  statusMessage.classList.toggle("is-error", isError);
  statusMessage.hidden = !message;
}

function setLoading(isLoading) {
  searchButton.disabled = isLoading;
  searchButtonText.textContent = isLoading ? "Loading..." : "Get weather";
  searchSpinner.hidden = !isLoading;
  searchForm.setAttribute("aria-busy", String(isLoading));
}

function setText(selector, value) {
  document.querySelector(selector).textContent = value;
}

// STEP 6: Convert the API's JSON objects into visible HTML text.
function showWeather(city, data) {
  const current = data.current;
  const isDay = current.is_day === 1;
  const condition = getWeatherInfo(current.weather_code, isDay);

  // Current weather.
  setText("#current-heading", city.name);
  setText(
    "#countryName",
    [city.admin1, city.country].filter(Boolean).join(", "),
  );
  setText("#localTime", `${(current.time || "").split("T")[1] || "Now"} local`);
  setText("#temperature", `${Math.round(current.temperature_2m)}°`);
  setText("#weatherDescription", condition.description);
  setText("#feelsLike", `${Math.round(current.apparent_temperature)}°C`);
  setText(
    "#conditionSummary",
    `${condition.description} in ${city.name} today`,
  );
  setText("#humidity", `${Math.round(current.relative_humidity_2m)}%`);
  setText("#windSpeed", `${Math.round(current.wind_speed_10m)} km/h`);
  setText("#precipitation", `${current.precipitation} mm`);
  setText("#weatherIcon", condition.icon);
  document
    .querySelector("#weatherIcon")
    .setAttribute("aria-label", condition.description);
  document.body.dataset.theme = isDay ? "day" : "night";

  // Daily forecast: create DOM nodes (rather than inserting untrusted HTML).
  forecastList.replaceChildren();
  const days = data.daily.time;
  days.forEach((date, index) => {
    const info = getWeatherInfo(data.daily.weather_code[index]);
    const article = document.createElement("article");
    article.className = "forecast-day";

    const dayName = document.createElement("p");
    dayName.className = "forecast-name";
    dayName.textContent =
      index === 0 ? "Today" : formatForecastDate(date, { weekday: "short" });

    const calendarDate = document.createElement("p");
    calendarDate.className = "forecast-date";
    calendarDate.textContent = formatForecastDate(date, {
      month: "short",
      day: "numeric",
    });

    const icon = document.createElement("p");
    icon.className = "forecast-icon";
    icon.textContent = info.icon;
    icon.setAttribute("role", "img");
    icon.setAttribute("aria-label", info.description);

    const description = document.createElement("p");
    description.className = "forecast-condition";
    description.textContent = info.description;

    const temps = document.createElement("div");
    temps.className = "forecast-temps";
    const high = document.createElement("span");
    high.textContent = `${Math.round(data.daily.temperature_2m_max[index])}°`;
    const low = document.createElement("span");
    low.className = "forecast-low";
    low.textContent = `${Math.round(data.daily.temperature_2m_min[index])}°`;
    temps.append(high, low);

    article.append(dayName, calendarDate, icon, description, temps);
    forecastList.append(article);
  });

  emptyState.hidden = true;
  weatherPanel.hidden = false;
}

// STEP 7: The main async function connects all of the steps.
async function searchWeather(cityName) {
  const cleanCity = cityName.trim();
  if (!cleanCity) {
    setStatus("Please enter a city name.", true);
    cityInput.focus();
    return;
  }

  // Abort an old request to prevent an older result replacing the new search.
  if (activeController) activeController.abort();
  const controller = new AbortController();
  activeController = controller;

  setLoading(true);
  setStatus(`Finding weather for ${cleanCity}...`);

  try {
    // These requests are sequential: get coordinates first, then use them.
    const city = await findCity(cleanCity, controller.signal);
    const weather = await getWeather(
      city.latitude,
      city.longitude,
      controller.signal,
    );
    showWeather(city, weather);
    setStatus("");
  } catch (error) {
    // A canceled search is normal: do not display an error for it.
    if (error.name !== "AbortError") {
      setStatus(
        error.message || "Something went wrong. Please try again.",
        true,
      );
    }
  } finally {
    // An older request must not switch off the new request's loading state.
    if (activeController === controller) {
      setLoading(false);
      activeController = null;
    }
  }
}

// STEP 8: Listen to form submission and suggested-city clicks.
searchForm.addEventListener("submit", (event) => {
  event.preventDefault(); // Prevent the browser from reloading the page.
  searchWeather(cityInput.value);
});

document.querySelectorAll(".city-chip").forEach((button) => {
  button.addEventListener("click", () => {
    cityInput.value = button.dataset.city;
    searchWeather(cityInput.value);
  });
});

// Optional starter experience: show Karachi when the page first loads.
cityInput.value = "Karachi";
searchWeather("Karachi");
```

---

# FINAL RECAP & QUICK QUIZ (5 minutes)

Ask students to answer without running code first.

**Question 1:** What is the output?

```javascript
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```

**Answer:** `A`, `C`, `B`.

**Question 2:** What are the three Promise states?

**Answer:** Pending, fulfilled, rejected.

**Question 3:** Does an `async` function return a Promise if it returns a number?

**Answer:** Yes. `async function answer() { return 42; }` returns a Promise fulfilled with `42`.

**Question 4:** When is `Promise.all()` a good choice?

**Answer:** When we need all independent operations to succeed before continuing.

**Question 5:** Why do we check `response.ok` after `fetch()`?

**Answer:** Because an HTTP 404 or 500 normally still produces a fulfilled `fetch()` Promise with a Response object. `response.ok` helps us treat a bad HTTP status as an error.

### Five key takeaways

1. Synchronous statements finish before queued async callbacks run.
2. A callback is a function passed into another function; it is not always async.
3. A Promise represents a future success or failure.
4. `async/await` makes Promise-based code easier to read; use `try/catch` for errors.
5. `fetch()` and Promise-based APIs let us build useful real-world applications like our Weather App.

---

# HOMEWORK & CLASSROOM CHALLENGES

## Beginner (15–30 minutes)

1. Change the Weather App's default city from Karachi to your own city.
2. Add a suggested-city button for Multan, Peshawar, or a city you choose.
3. Change the accent colors in `style.css`.
4. Show `"Please enter a city"` when the input is empty.
5. Create a Promise that resolves after 2 seconds with `"Homework submitted!"`.

## Intermediate (30–60 minutes)

1. Add a Celsius/Fahrenheit button, and update the units displayed. Decide whether to convert locally or request a different API unit.
2. Save the last searched city using `localStorage`. Load it on the next visit.
3. Add a forecast for tomorrow at the top of the page.
4. Add a **Retry** button that repeats the last failed search.
5. Create two independent timed Promises and measure sequential vs `Promise.all()` execution.

## Advanced (optional)

1. Add a country selector or show multiple geocoding results to handle ambiguous city names.
2. Add a six-hour hourly forecast using the documented hourly variables.
3. Add unit tests for `getWeatherInfo()` and the request-validation logic.
4. Build a shared `fetchJSON()` helper that handles a request timeout using `AbortController`.
5. Explain why `Promise.race()` with a timeout Promise does **not** automatically cancel the original `fetch()`.

---

# OPTIONAL SELF-STUDY APPENDIX (NOT PART OF THE 2-HOUR CLASS)

## A. `Promise` executor vs `.then()` callback timing

```javascript
console.log("Before Promise");

const promise = new Promise((resolve) => {
  console.log("Executor runs immediately");
  resolve("Done");
});

promise.then((value) => console.log("Then callback:", value));
console.log("After Promise");
```

**Expected order:** Before Promise → Executor runs immediately → After Promise → Then callback: Done.

**Why?** The executor runs synchronously, but the reaction registered with `.then()` executes in a microtask.

## B. Microtasks can schedule more microtasks

```javascript
console.log("Start");

Promise.resolve().then(() => {
  console.log("Microtask 1");
  Promise.resolve().then(() => console.log("Microtask 2"));
});

setTimeout(() => console.log("Timer task"), 0);
console.log("End");
```

**Expected order:** Start → End → Microtask 1 → Microtask 2 → Timer task.

JavaScript drains the microtask queue before moving to the next task, subject to the host environment's event loop rules.

## C. `await` and `Promise.resolve()`

```javascript
async function example() {
  console.log("Inside, before await");
  await Promise.resolve("ready");
  console.log("Inside, after await");
}

example();
console.log("Outside");
```

**Expected:** Inside, before await → Outside → Inside, after await.

Even `await` on an already-fulfilled Promise resumes asynchronously.

## D. Timeout patterns and canceling `fetch()`

For example, if a network request takes too long, use an `AbortController` with a timer:

```javascript
async function fetchWithTimeout(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timerId); // Avoid a timer firing after the request completes.
  }
}
```

`AbortController` can cancel a browser `fetch()` request. It does not automatically cancel arbitrary Promises.

## E. `forEach()` does not await async callbacks

**Often surprising:**

```javascript
const ids = [1, 2, 3];

ids.forEach(async (id) => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  console.log("Finished", id);
});

console.log("Loop returned already");
```

The `forEach()` method does not wait for the returned Promises. The last log appears before those delayed logs.

**Sequential alternative:**

```javascript
async function processOneByOne() {
  for (const id of [1, 2, 3]) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    console.log("Finished", id);
  }
}

processOneByOne();
```

**Concurrent alternative:**

```javascript
async function processTogether() {
  const tasks = [1, 2, 3].map(async (id) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return `Finished ${id}`;
  });

  console.log(await Promise.all(tasks));
}

processTogether();
```

## F. Async iteration with `for await...of`

The `for await...of` loop reads values from an async iterable one at a time.

```javascript
async function* countdown() {
  yield 3;
  await new Promise((resolve) => setTimeout(resolve, 300));
  yield 2;
  await new Promise((resolve) => setTimeout(resolve, 300));
  yield 1;
}

async function runCountdown() {
  for await (const number of countdown()) {
    console.log(number);
  }
}

runCountdown();
```

## G. Async programming does not automatically mean parallel CPU processing

- Timers and network I/O let the application continue without blocking while waiting.
- Promise combinators coordinate multiple asynchronous results.
- JavaScript execution on the browser's main thread is still subject to blocking by expensive synchronous computations.
- Web Workers can run JavaScript in a separate worker thread when CPU-heavy work is necessary.

## H. Common mistakes to avoid

| Mistake                                          | Why it happens                            | How to fix                                         |
| ------------------------------------------------ | ----------------------------------------- | -------------------------------------------------- |
| Expecting `setTimeout(fn, 0)` to run immediately | Timers enter a future task                | Remember synchronous code and microtasks run first |
| Forgetting `return` in `.then()`                 | Next handler receives `undefined`         | Return the value or Promise                        |
| Forgetting to `await`                            | You use a Promise where a value is needed | `await` it in an async function                    |
| Missing `try/catch`                              | Rejection is not handled                  | Add `try/catch` or a `.catch()` handler            |
| Checking only `fetch()` rejection                | HTTP errors still return a Response       | Check `response.ok`                                |
| Using `forEach(async ...)` as if it waits        | `forEach` ignores returned Promises       | Use `for...of` or `Promise.all()`                  |
| Starting every async task sequentially           | Independent tasks wait unnecessarily      | Use `Promise.all()` when appropriate               |
| Assuming `Promise.all()` cancels other tasks     | It does not                               | Use explicit cancellation if supported             |
| Showing an earlier network result                | Requests can finish out of order          | Abort old requests or check a request ID           |
| Using `innerHTML` for untrusted input            | It can introduce HTML injection           | Prefer `textContent` and DOM creation methods      |

---

# GLOSSARY — Plain-English Definitions

- **Asynchronous:** An operation can finish later while other JavaScript work continues.
- **Blocking:** Code occupies the thread and prevents other work on that thread from continuing.
- **Callback:** A function passed to other code to be called at the right time.
- **Call stack:** Where JavaScript tracks running function calls.
- **Event loop:** The host mechanism that schedules queued work after current execution.
- **Task:** A unit of work such as a timer callback or an event handler.
- **Microtask:** High-priority queued work, including Promise reactions.
- **Promise:** An object representing an eventual fulfillment value or rejection reason.
- **Pending:** A Promise that has not settled yet.
- **Fulfilled:** A Promise that finished successfully.
- **Rejected:** A Promise that finished with an error or rejection reason.
- **`resolve()`:** A function used to resolve a Promise with a value or adopt another Promise/thenable.
- **`reject()`:** A function used to reject a Promise.
- **`.then()`:** Registers a handler for fulfillment and returns a new Promise.
- **`.catch()`:** Registers a rejection handler and returns a new Promise.
- **`.finally()`:** Registers a handler for cleanup after settlement.
- **`async`:** Marks a function whose return value is a Promise.
- **`await`:** Suspends an async function until the awaited value is available or rejected.
- **`fetch()`:** Browser function for HTTP requests; it returns a Promise for a Response.
- **API:** Interface through which programs exchange data or functionality.
- **HTTP:** Protocol used by browsers and servers to communicate.
- **JSON:** Text format for structured data.
- **`AbortController`:** Web API that can request cancellation of supported operations such as `fetch()`.

---

# REFERENCES

- MDN: Using Promises — <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises>
- MDN: Async functions — <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function>
- MDN: Promise reference — <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise>
- MDN: Event loop — <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model>
- MDN: Using the Fetch API — <https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch>
- MDN: AbortController — <https://developer.mozilla.org/en-US/docs/Web/API/AbortController>
- Open-Meteo Weather API — <https://open-meteo.com/en/docs>
- Open-Meteo Geocoding API — <https://open-meteo.com/en/docs/geocoding-api>

**Course complete.** Students can now explain Promises and async JavaScript, use a real weather API, and build a responsive application with loading and error handling.
