
// Start with the Month view
let currentView = "month";
// Start with today selected
let selectedDate = new Date();
// Load study sessions saved on the dashboard
const plannerSessions = JSON.parse(
    localStorage.getItem("sessions") || "[]"
);
// Find all three planner tabs
const plannerTabs = document.querySelectorAll(".planner-tab");

// Go through each tab
plannerTabs.forEach(function (tab) {

    // Run when a tab is clicked
    tab.addEventListener("click", function () {

        // Remove the active style from every tab
        plannerTabs.forEach(function (item) {
            item.classList.remove("active-tab");
        });

        // Highlight the clicked tab
        tab.classList.add("active-tab");

        // Remember the selected tab
currentView = tab.dataset.view;

// Display the selected calendar view
renderPlannerView();

    });

});

// Find the subject dropdown
const plannerSubjectFilter = document.getElementById(
    "planner-subject-filter"
);

// Load subjects saved on the dashboard
const plannerSubjects = JSON.parse(
    localStorage.getItem("subjects") || "[]"
);

// Add each saved subject to the dropdown
plannerSubjects.forEach(function (subject) {

    // Create a dropdown option
    const option = document.createElement("option");

    // Set the subject name
    option.value = subject;
    option.textContent = subject;

    // Add the option to the dropdown
    plannerSubjectFilter.appendChild(option);
});

// Remember which month is being displayed
let calendarDate = new Date();

// Create the calendar
function renderCalendar() {

    // Find the calendar elements
    const grid = document.getElementById("calendar-grid");
    const heading = document.getElementById("calendar-month");

    // Clear the previous dates
    grid.textContent = "";

    // Get the displayed year and month
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    // Display the month and year
    heading.textContent = calendarDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });

    // Find the weekday of the first date
    const firstDay = new Date(year, month, 1);

    // Convert the weekday so Monday is 0
    const start = (firstDay.getDay() + 6) % 7;

    // Get today's date for highlighting
    const today = new Date();

    // Create six rows of seven dates
    for (let i = 0; i < 42; i++) {

        // JavaScript handles dates in nearby months automatically
        const date = new Date(year, month, i - start + 1);

        // Create a calendar box
        // Make each calendar date clickable
const cell = document.createElement("button");
cell.type = "button";
        cell.className = "calendar-cell";

        // Display the date number
        cell.textContent = date.getDate();

        // Format the calendar date
const yearText = date.getFullYear();
const monthText = String(date.getMonth() + 1).padStart(2, "0");
const dayText = String(date.getDate()).padStart(2, "0");

const dateString = `${yearText}-${monthText}-${dayText}`;

// Find sessions for this date and selected subject
const daySessions = plannerSessions.filter(function (session) {
    return session.date === dateString &&
        (!plannerSubjectFilter.value ||
         session.subject === plannerSubjectFilter.value);
});

// Show a counter when there are multiple sessions
if (daySessions.length > 1) {

    const counter = document.createElement("span");

    counter.className = "session-counter";

    counter.textContent = daySessions.length + " study sessions";

    cell.appendChild(counter);

} else if (daySessions.length === 1) {

    // Show the subject name for a single session
    const label = document.createElement("span");

    label.className = "calendar-session";

    const subjectIndex = plannerSubjects.indexOf(
        daySessions[0].subject
    );

    label.classList.add(
        "subject-color-" + (Math.max(subjectIndex, 0) % 4)
    );

    label.textContent = daySessions[0].subject;

    cell.appendChild(label);
}
        // Fade dates belonging to another month
        if (date.getMonth() !== month) {
            cell.classList.add("outside-month");
        }

        // Highlight today's date
        if (date.toDateString() === today.toDateString()) {
            cell.classList.add("is-today");
        }
        // Highlight the selected date
if (date.toDateString() === selectedDate.toDateString()) {
    cell.classList.add("is-selected");
}

cell.addEventListener("click", function () {

    // Remember the clicked date
    selectedDate = date;

    // Refresh the calendar highlight
    renderCalendar();

    // Show sessions for this date
    showSelectedDay();
     // Update the weekly summary
    showWeekSummary();
});

        // Put the box inside the calendar
        grid.appendChild(cell);
    }
}

// Display the calendar when the page opens
renderCalendar();







// Refresh the current view when the subject changes
plannerSubjectFilter.addEventListener("change", function () {
    renderPlannerView();
     // Update the daily sessions panel
    showSelectedDay();
});

// Display sessions for the selected date
function showSelectedDay() {

    const heading = document.getElementById("selected-day-title");
    const list = document.getElementById("selected-day-sessions");

    // Display the selected date
    heading.textContent = selectedDate.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric"
    });

    // Format the date to match saved sessions
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
    const day = String(selectedDate.getDate()).padStart(2, "0");

    const dateString = `${year}-${month}-${day}`;

    // Clear the previous sessions
    list.textContent = "";

    // Find sessions for the selected date and subject
const matches = plannerSessions.filter(function (session) {
    return session.date === dateString &&
        (!plannerSubjectFilter.value ||
         session.subject === plannerSubjectFilter.value);
});

    // Show a message if there are no sessions
    if (matches.length === 0) {
        list.textContent = "No study sessions scheduled.";
        return;
    }

    // Display each session
    matches.forEach(function (session) {

        const card = document.createElement("div");
        card.className = "selected-session";

        const title = document.createElement("h3");
        title.textContent = session.subject;

        const details = document.createElement("p");
        details.textContent = session.time + " · " +
            session.duration + " min";

        card.appendChild(title);
        card.appendChild(details);

        // Create the Delete button
const deleteButton = document.createElement("button");

deleteButton.type = "button";
deleteButton.textContent = "Delete";
deleteButton.className = "delete-session";

// Delete the selected session
deleteButton.addEventListener("click", function () {

    // Ask before deleting
    if (!confirm("Delete this study session?")) {
        return;
    }

    // Find the session in the saved list
    const index = plannerSessions.indexOf(session);

    if (index !== -1) {

        // Remove the session
        plannerSessions.splice(index, 1);

        // Save the updated list
        localStorage.setItem(
            "sessions",
            JSON.stringify(plannerSessions)
        );

        // Update the calendar and session panels
        refreshPlanner();
    }
});

// Add the button to the session card
card.appendChild(deleteButton);

// Create the Complete button
const completeButton = document.createElement("button");
completeButton.type = "button";
completeButton.className = "complete-session";

// Show the current session status
completeButton.textContent = session.completed
    ? "Completed"
    : "Complete";

// Disable the button if already completed
completeButton.disabled = session.completed === true;

// Complete the session when clicked
completeButton.addEventListener("click", function () {

    // Mark the session as completed
    session.completed = true;

    // Save the updated sessions
    localStorage.setItem(
        "sessions",
        JSON.stringify(plannerSessions)
    );

    // Refresh the planner
    refreshPlanner();
});

// Add the button to the session card
card.appendChild(completeButton);

        list.appendChild(card);
    });
}

// Show today's sessions when the page opens
showSelectedDay();

// Display study hours for the selected week
function showWeekSummary() {

    const summary = document.getElementById("week-summary");
    const range = document.getElementById("week-range");

    // Clear the previous summary
    summary.textContent = "";

    // Find Monday of the selected week
    const monday = new Date(selectedDate);
    const daysBack = (monday.getDay() + 6) % 7;

    monday.setDate(monday.getDate() - daysBack);

    // Find Sunday
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    // Display the date range
    const format = { month: "short", day: "numeric" };

    range.textContent =
        monday.toLocaleDateString("en-US", format) + " – " +
        sunday.toLocaleDateString("en-US", format);

    // Create one summary for each day
    for (let i = 0; i < 7; i++) {

        const date = new Date(monday);
        date.setDate(monday.getDate() + i);

        // Format the date for matching saved sessions
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const dateText = `${year}-${month}-${day}`;

        // Find sessions for this day
        const matches = plannerSessions.filter(function (session) {
            return session.date === dateText;
        });

        // Add up the minutes
        let minutes = 0;

        matches.forEach(function (session) {
            minutes += Number(session.duration);
        });

        // Create the day's information
        const card = document.createElement("div");
        card.className = "week-day";

        const dayName = document.createElement("small");
        dayName.textContent = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const hours = document.createElement("strong");
        hours.textContent = Number((minutes / 60).toFixed(1)) + "h";

        const count = document.createElement("small");
        count.textContent = matches.length + " sessions";

        // Put everything together
        card.appendChild(dayName);
        card.appendChild(hours);
        card.appendChild(count);

        summary.appendChild(card);
    }
}

// Show the summary when the page opens
showWeekSummary();

// Switch between Month, Week and Day
function renderPlannerView() {

    // Find the calendar containers
    const monthView = document.getElementById("month-view");
    const alternateView = document.getElementById("alternate-view");

    // Show or hide each container
    monthView.hidden = currentView !== "month";
    alternateView.hidden = currentView === "month";

    // Clear the previous view
    alternateView.textContent = "";

    // Show the monthly calendar
    if (currentView === "month") {
        renderCalendar();
        return;
    }

    // Find the calendar heading
const calendarHeading = document.getElementById("calendar-month");

if (currentView === "week") {

    // Find Monday of the selected week
    const monday = new Date(selectedDate);
    monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);

    // Find Sunday of the same week
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    // Choose a short date format
    const options = {
        month: "short",
        day: "numeric"
    };

    // Display the week range, including both years if needed
    const startYear = monday.getFullYear() !== sunday.getFullYear()
        ? ", " + monday.getFullYear()
        : "";

    calendarHeading.textContent =
        monday.toLocaleDateString("en-US", options) + startYear +
        " – " +
        sunday.toLocaleDateString("en-US", options) + ", " +
        sunday.getFullYear();

} else if (currentView === "day") {

    // Display the selected day
    calendarHeading.textContent = selectedDate.toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        }
    );
}

    // Start with the selected date
    const start = new Date(selectedDate);

    // Find Monday for Week view
    if (currentView === "week") {
        const daysBack = (start.getDay() + 6) % 7;
        start.setDate(start.getDate() - daysBack);
    }

    // Week shows 7 days, Day shows 1
    const numberOfDays = currentView === "week" ? 7 : 1;

    for (let i = 0; i < numberOfDays; i++) {

        // Calculate this day's date
        const date = new Date(start);
        date.setDate(start.getDate() + i);

        // Create a day card
        const card = document.createElement("div");
        card.className = "planner-view-day";

        // Create the date heading
        const heading = document.createElement("h3");

        heading.textContent = date.toLocaleDateString("en-US", {
            weekday: "long",
            month: "short",
            day: "numeric"
        });

        card.appendChild(heading);

        // Format the date to match saved sessions
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        const dateText = `${year}-${month}-${day}`;

        // Find sessions for this date
        const matches = plannerSessions.filter(function (session) {
            return session.date === dateText &&
                (!plannerSubjectFilter.value ||
                 session.subject === plannerSubjectFilter.value);
        });

        // Display each session
        matches.forEach(function (session) {

            const item = document.createElement("p");
            item.className = "calendar-session";

            item.textContent = session.time + " · " + session.subject;

            card.appendChild(item);
        });

        // Show a message if there are no sessions
        if (matches.length === 0) {
            const message = document.createElement("small");
            message.textContent = "No sessions scheduled.";
            card.appendChild(message);
        }

        alternateView.appendChild(card);
    }
}

// Refresh all planner sections
function refreshPlanner() {

    // Update the monthly calendar
    renderCalendar();

    // Show the selected view
    renderPlannerView();

    // Update the daily panel
    showSelectedDay();

    // Update the weekly summary
    showWeekSummary();
}


// Move forward or backward
function movePlanner(direction) {

    // Copy the selected date
    const newDate = new Date(selectedDate);

    if (currentView === "month") {

        // Move one month
        newDate.setDate(1);
        newDate.setMonth(newDate.getMonth() + direction);

    } else if (currentView === "week") {

        // Move seven days
        newDate.setDate(newDate.getDate() + 7 * direction);

    } else if (currentView === "day") {

        // Move one day
        newDate.setDate(newDate.getDate() + direction);
    }

    // Remember the new date
    selectedDate = newDate;
    calendarDate = new Date(newDate);

    // Refresh the planner
    refreshPlanner();
}


// Previous button
document.getElementById("previous-month")
    .addEventListener("click", function () {
        movePlanner(-1);
    });


// Next button
document.getElementById("next-month")
    .addEventListener("click", function () {
        movePlanner(1);
    });


// Today button
document.getElementById("today-button")
    .addEventListener("click", function () {

        // Return to today's date
        selectedDate = new Date();
        calendarDate = new Date();

        // Refresh the planner
        refreshPlanner();
    });

    // Find the Add session button
const plannerOpenButton = document.getElementById("open-session");

// Find the session popup
const plannerDialog = document.getElementById("session-dialog");

// Find the session form
const plannerForm = document.getElementById("session-form");

// Find the Close button
const plannerCloseButton = document.getElementById("close-session");

// Open the popup
plannerOpenButton.addEventListener("click", function () {

    // Find the subject dropdown
    const subjectInput = document.getElementById("subject");

    // Clear old options
    subjectInput.textContent = "";

    // Create the first option
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select a subject";

    subjectInput.appendChild(placeholder);

    // Add saved subjects
    plannerSubjects.forEach(function (subject) {
        const option = document.createElement("option");

        option.value = subject;
        option.textContent = subject;

        subjectInput.appendChild(option);
    });

    // Use the date selected on the calendar
const year = selectedDate.getFullYear();
const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
const day = String(selectedDate.getDate()).padStart(2, "0");

// Fill the date field
document.getElementById("session-date").value =
    `${year}-${month}-${day}`;

    // Open the popup
    plannerDialog.showModal();
});

// Close the popup
plannerCloseButton.addEventListener("click", function () {
    plannerDialog.close();
});

// Save a new planner session
plannerForm.addEventListener("submit", function (event) {

    // Stop the page from refreshing
    event.preventDefault();

    // Collect the form information
    const session = {
        subject: document.getElementById("subject").value,
        date: document.getElementById("session-date").value,
        time: document.getElementById("session-time").value,
        duration: document.getElementById("duration").value,
        completed: false
    };

    // Add the session to the existing list
    plannerSessions.push(session);

    // Save sessions in the browser
    localStorage.setItem(
        "sessions",
        JSON.stringify(plannerSessions)
    );

    // Clear the form
    plannerForm.reset();

    // Close the popup
    plannerDialog.close();

    // Update the calendar and summary
    refreshPlanner();
});

// Find the upcoming assignments container
const horizonList = document.getElementById("horizon-list");

// Load assignments saved on the dashboard
const horizonAssignments = JSON.parse(
    localStorage.getItem("assignments") || "[]"
);

// Display upcoming assignments
function showHorizon() {

    // Get today's local date
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find upcoming assignments that are not completed
    const upcoming = horizonAssignments.filter(function (assignment) {

        const deadline = new Date(assignment.date + "T00:00:00");

        return !assignment.completed && deadline >= today;
    });

    // Put the closest deadline first
    upcoming.sort(function (a, b) {
        return a.date.localeCompare(b.date);
    });

    // Show only the first two assignments
    const nearest = upcoming.slice(0, 5);

    // Clear the old list
    horizonList.textContent = "";

    // Show a message if the list is empty
    if (nearest.length === 0) {
        horizonList.textContent = "No upcoming deadlines.";
        return;
    }

    // Display each assignment
    nearest.forEach(function (assignment) {

        const card = document.createElement("div");
        card.className = "horizon-item";

        // Display the deadline date
        const date = document.createElement("small");

        date.textContent = new Date(
            assignment.date + "T00:00:00"
        ).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric"
        });

        // Display the assignment name
        const title = document.createElement("h3");
        title.textContent = assignment.title;

        // Put the information together
        card.appendChild(date);
        card.appendChild(title);

        // Add it to the card
        horizonList.appendChild(card);
    });
}

// Show assignments when Planner opens
showHorizon();

// Find the subject legend container
const subjectLegend = document.getElementById("subject-legend");

// Display the subject colors
function showSubjectLegend() {

    // Clear the old legend
    subjectLegend.textContent = "";

    // Go through each saved subject
    plannerSubjects.forEach(function (subject, index) {

        // Create a container for the subject
        const item = document.createElement("div");
        item.className = "legend-item";

        // Create a colored dot
        const dot = document.createElement("span");
        dot.className = "legend-dot";

        // Use the same color as the calendar
        const colorIndex = index % 4;

        // Match the calendar color
        const colors = ["#7051df", "#326db4", "#218568", "#a66c20"];
        dot.style.backgroundColor = colors[colorIndex];

        // Create the subject name
        const name = document.createElement("span");
        name.textContent = subject;

        // Put the dot and name together
        item.appendChild(dot);
        item.appendChild(name);

        // Show the subject in the legend
        subjectLegend.appendChild(item);
    });
}

// Show the legend when the page opens
showSubjectLegend();

// Find the notification elements
const notificationButton = document.getElementById("notification-button");
const notificationPanel = document.getElementById("notification-panel");
const notificationList = document.getElementById("notification-list");

// Open or close notifications
notificationButton.addEventListener("click", function () {

    notificationPanel.hidden = !notificationPanel.hidden;

    notificationButton.setAttribute(
        "aria-expanded",
        String(!notificationPanel.hidden)
    );

    // Clear old notifications
    notificationList.textContent = "";

    // Use assignments already loaded in Planner
    const pending = horizonAssignments.filter(function (assignment) {
        return !assignment.completed;
    });

    // Show a message if there are no pending assignments
    if (pending.length === 0) {
        notificationList.textContent = "No pending assignments.";
        return;
    }

    // Display pending assignments
    pending.forEach(function (assignment) {

        const item = document.createElement("div");
        item.className = "notification-item";

        item.textContent = assignment.title + " · Due " + assignment.date;

        notificationList.appendChild(item);
    });
});

// Close notifications when clicking outside
document.addEventListener("click", function (event) {

    const wrapper = document.querySelector(".notification-wrapper");

    if (!wrapper.contains(event.target)) {
        notificationPanel.hidden = true;
        notificationButton.setAttribute("aria-expanded", "false");
    }
});

// Find the search input
const plannerSearch = document.getElementById("planner-search");

// Find the results popup
const searchResults = document.getElementById(
    "planner-search-results"
);

// Search whenever the user types
plannerSearch.addEventListener("input", function () {

    // Get the search text
    const searchText = plannerSearch.value.trim().toLowerCase();

    // Clear previous results
    searchResults.textContent = "";

    // Hide results when the search is empty
    if (searchText === "") {
        searchResults.hidden = true;
        return;
    }

    // Show the results popup
    searchResults.hidden = false;

    // Start the result count
    let count = 0;

    // Create a reusable result
    function addResult(text) {
        const item = document.createElement("div");

        item.className = "planner-search-item";
        item.textContent = text;

        searchResults.appendChild(item);
        count++;
    }

    // Search saved subjects
    plannerSubjects.forEach(function (subject) {

        if (subject.toLowerCase().includes(searchText)) {
            addResult("Subject · " + subject);
        }

    });

    // Search saved study sessions
    plannerSessions.forEach(function (session) {

        if (session.subject.toLowerCase().includes(searchText)) {
            addResult(
                "Session · " + session.subject +
                " · " + (session.date || "No date")
            );
        }

    });

    // Search saved assignments
    horizonAssignments.forEach(function (assignment) {

        if (assignment.title.toLowerCase().includes(searchText)) {
            addResult(
                "Assignment · " + assignment.title
            );
        }

    });

    // Show a message if nothing matches
    if (count === 0) {
        searchResults.textContent = "No results found.";
    }

});

// Close search results when clicking outside
document.addEventListener("click", function (event) {

    const searchWrapper = document.querySelector(".planner-search");

    if (!searchWrapper.contains(event.target)) {
        searchResults.hidden = true;
    }

});

// Find the profile elements
const profileButton = document.getElementById("profile-button");
const profileMenu = document.getElementById("profile-menu");
const closeProfile = document.getElementById("close-profile");

// Open or close the profile menu
profileButton.addEventListener("click", function () {

    profileMenu.hidden = !profileMenu.hidden;

    profileButton.setAttribute(
        "aria-expanded",
        String(!profileMenu.hidden)
    );
});

// Close the menu using the Close button
closeProfile.addEventListener("click", function () {

    profileMenu.hidden = true;
    profileButton.setAttribute("aria-expanded", "false");
});

// Close the menu when clicking outside
document.addEventListener("click", function (event) {

    const wrapper = document.querySelector(".profile-wrapper");

    if (!wrapper.contains(event.target)) {
        profileMenu.hidden = true;
        profileButton.setAttribute("aria-expanded", "false");
    }
});


// Find the header date
const plannerHeaderDate = document.getElementById("current-date");

// Get today's date
const plannerToday = new Date();

// Choose the date format
const plannerDateOptions = {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
};

// Display today's date in the header
plannerHeaderDate.textContent = plannerToday.toLocaleDateString(
    "en-US",
    plannerDateOptions
);