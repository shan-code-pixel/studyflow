// Find the Weekly and Monthly buttons
const analyticsTabs = document.querySelectorAll(".analytics-tab");

// Find the date selector
const rangeSelect = document.getElementById("analytics-range");

// Start with Weekly selected
let analyticsPeriod = "weekly";

// Change the date options
function updateRangeOptions() {

    // Clear the previous options
    rangeSelect.textContent = "";

    // Choose the correct words
    const labels = analyticsPeriod === "weekly"
        ? ["This week", "Last week"]
        : ["This month", "Last month"];

    // Create each dropdown option
    labels.forEach(function (label, index) {

        const option = document.createElement("option");

        option.value = String(index);
        option.textContent = label;

        rangeSelect.appendChild(option);
    });
}

// Connect each tab
analyticsTabs.forEach(function (tab) {

    tab.addEventListener("click", function () {

        // Remove the highlight from all tabs
        analyticsTabs.forEach(function (item) {
            item.classList.remove("active-tab");
        });

        // Highlight the clicked tab
        tab.classList.add("active-tab");

        // Remember the selected period
        analyticsPeriod = tab.dataset.period;

        // Update the date selector
        updateRangeOptions();

        // Refresh statistics for the selected period
updateAnalyticsStats();
    });

});

// Set the initial date options
updateRangeOptions();

// Display the statistics
updateAnalyticsStats();

// Update the four analytics cards
function updateAnalyticsStats() {

    // Get today's date
    const today = new Date();

    // Get the selected period offset
    // 0 means this period, 1 means the previous period
    const offset = Number(rangeSelect.value);

    let start;
    let end;

    if (analyticsPeriod === "weekly") {

        // Find Monday of the selected week
        start = new Date(today);

        start.setDate(
            today.getDate() - (today.getDay() + 6) % 7
            - offset * 7
        );

        start.setHours(0, 0, 0, 0);

        // Find the beginning of the next week
        end = new Date(start);
        end.setDate(start.getDate() + 7);

    } else {

        // Find the first day of the selected month
        start = new Date(
            today.getFullYear(),
            today.getMonth() - offset,
            1
        );

        // Find the beginning of the next month
        end = new Date(
            start.getFullYear(),
            start.getMonth() + 1,
            1
        );
    }

    // Check whether a saved date is in this period
    function isInPeriod(dateText) {

        if (!dateText) return false;

        const date = new Date(dateText + "T00:00:00");

        return date >= start && date < end;
    }

    // Load saved study sessions
    const sessions = JSON.parse(
        localStorage.getItem("sessions") || "[]"
    );

    // Load saved tasks
    const tasks = JSON.parse(
        localStorage.getItem("assignments") || "[]"
    );

    // Find completed sessions in the selected period
    const completedSessions = sessions.filter(function (session) {
        return session.completed && isInPeriod(session.date);
    });

    // Add the completed study minutes
    let totalMinutes = 0;

    completedSessions.forEach(function (session) {
        totalMinutes += Number(session.duration) || 0;
    });

    // Convert minutes into hours
    const hours = totalMinutes / 60;

    // Find tasks with deadlines in this period
    const periodTasks = tasks.filter(function (task) {
        return isInPeriod(task.date);
    });

    // Count completed tasks among those tasks
    const completedTasks = periodTasks.filter(function (task) {
        return task.completed === true;
    });

    // Calculate the task completion percentage
    let productivity = 0;

    if (periodTasks.length > 0) {
        productivity = Math.round(
            completedTasks.length / periodTasks.length * 100
        );
    }

    // Update the four cards
    document.getElementById("analytics-hours").textContent =
        hours.toFixed(1) + " h";

    document.getElementById("analytics-sessions").textContent =
        completedSessions.length;

    document.getElementById("analytics-tasks").textContent =
        completedTasks.length;

    document.getElementById("analytics-productivity").textContent =
        productivity + "%";

    // Update the study hours chart
drawStudyHoursChart(start, end, sessions);

// Update the productivity trend chart
drawProductivityTrend(start, end, tasks);

// Update subject performance
drawSubjectPerformance(start, end, sessions, tasks);

// Update the goals card
drawAnalyticsGoals(start, end, sessions, tasks);

// Return the statistics for the export report
return {
    start: start.toLocaleDateString(),
    hours: hours.toFixed(1),
    sessions: completedSessions.length,
    completedTasks: completedTasks.length,
    productivity: productivity
};

}

// Update statistics when the date selection changes
rangeSelect.addEventListener("change", function () {
    updateAnalyticsStats();
});

// Draw the study hours chart
function drawStudyHoursChart(start, end, sessions) {

    // Find the chart container
    const chart = document.getElementById("study-hours-chart");

    // Clear the previous chart
    chart.textContent = "";

    // Check whether Weekly or Monthly is selected
    const isWeekly = analyticsPeriod === "weekly";

    // Weekly uses 7 days
    // Monthly uses 5 groups of days
    const labels = isWeekly
        ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        : ["1–7", "8–14", "15–21", "22–28", "29–31"];

    // Start every group at zero hours
    const currentHours = labels.map(function () {
        return 0;
    });

    const previousHours = labels.map(function () {
        return 0;
    });

    // Find the beginning of the previous period
    const previousStart = new Date(start);

    if (isWeekly) {
        previousStart.setDate(previousStart.getDate() - 7);
    } else {
        previousStart.setMonth(previousStart.getMonth() - 1);
    }

    // Check each saved session
    sessions.forEach(function (session) {

        // Only count completed sessions with dates
        if (!session.completed || !session.date) {
            return;
        }

        const date = new Date(session.date + "T00:00:00");

        // Convert minutes to hours
        const hours = (Number(session.duration) || 0) / 60;

        // Find the correct chart group
        const index = isWeekly
            ? (date.getDay() + 6) % 7
            : Math.floor((date.getDate() - 1) / 7);

        if (date >= start && date < end) {
            currentHours[index] += hours;
        } else if (date >= previousStart && date < start) {
            previousHours[index] += hours;
        }
    });

    // Find the largest value to size the bars
    const maximum = Math.max(
        1,
        ...currentHours,
        ...previousHours
    );

    // Create one pair of bars for each group
    labels.forEach(function (label, index) {

        const group = document.createElement("div");
        group.className = "hours-group";

        const bars = document.createElement("div");
        bars.className = "hours-bars";

        // Previous period bar
        const previousBar = document.createElement("div");
        previousBar.className = "hours-bar previous";

        previousBar.style.height =
            (previousHours[index] / maximum) * 90 + "%";

        previousBar.title =
            previousHours[index].toFixed(1) + " hours previously";

        // Selected period bar
        const currentBar = document.createElement("div");
        currentBar.className = "hours-bar current";

        currentBar.style.height =
            (currentHours[index] / maximum) * 90 + "%";

        currentBar.title =
            currentHours[index].toFixed(1) + " hours";

        // Put both bars together
        bars.appendChild(previousBar);
        bars.appendChild(currentBar);

        // Create the label below the bars
        const dayLabel = document.createElement("small");
        dayLabel.textContent = label;

        group.appendChild(bars);
        group.appendChild(dayLabel);

        chart.appendChild(group);
    });

    // Find the group with the most study hours
    const highest = Math.max(...currentHours);

    const note = document.getElementById("chart-note");

    if (highest === 0) {
        note.textContent = "No completed study sessions in this period.";
    } else {
        const bestIndex = currentHours.indexOf(highest);

        note.textContent =
            labels[bestIndex] + " has the most study hours: " +
            highest.toFixed(1) + " h.";
    }
}

// Draw the productivity trend
function drawProductivityTrend(start, end, tasks) {

    // Find the chart elements
    const line = document.getElementById("trend-line");
    const labels = document.getElementById("trend-labels");
    const value = document.getElementById("trend-value");

    // Choose daily or monthly groups
    const names = analyticsPeriod === "weekly"
        ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        : ["1–7", "8–14", "15–21", "22–28", "29–31"];

    // Store tasks in each group
    const totals = names.map(function () {
        return 0;
    });

    const completed = names.map(function () {
        return 0;
    });

    // Check every saved task
    tasks.forEach(function (task) {

        if (!task.date) return;

        const date = new Date(task.date + "T00:00:00");

        // Only count tasks in the selected period
        if (date < start || date >= end) return;

        const index = analyticsPeriod === "weekly"
            ? (date.getDay() + 6) % 7
            : Math.floor((date.getDate() - 1) / 7);

        totals[index]++;

        if (task.completed) {
            completed[index]++;
        }
    });

    // Create points for the purple line
    const points = [];

    names.forEach(function (name, index) {

        // Calculate the completion percentage
        const percent = totals[index] > 0
            ? completed[index] / totals[index] * 100
            : 0;

        // Position each point inside the chart
        const x = 5 + index * (290 / (names.length - 1));
        const y = 115 - percent * 1.1;

        points.push(x + "," + y);
    });

    // Draw the line when tasks exist
    line.setAttribute(
        "points",
        totals.some(function (count) { return count > 0; })
            ? points.join(" ")
            : ""
    );

    // Display the labels
    labels.textContent = "";

    names.forEach(function (name) {
        const label = document.createElement("span");
        label.textContent = name;
        labels.appendChild(label);
    });

    // Display the overall completion rate
    const total = totals.reduce(function (a, b) {
        return a + b;
    }, 0);

    const done = completed.reduce(function (a, b) {
        return a + b;
    }, 0);

    value.textContent = (
        total > 0 ? Math.round(done / total * 100) : 0
    ) + "%";
}

// Display subject performance
function drawSubjectPerformance(start, end, sessions, tasks) {

    // Find the table body
    const tableBody = document.getElementById("performance-body");

    // Load saved subjects
    const subjects = JSON.parse(
        localStorage.getItem("subjects") || "[]"
    );

    // Clear the previous rows
    tableBody.textContent = "";

    // Check whether a date belongs to the selected period
    function isInPeriod(dateText) {

        if (!dateText) return false;

        const date = new Date(dateText + "T00:00:00");

        return date >= start && date < end;
    }

    // Create a row for each subject
    subjects.forEach(function (subject) {

        let minutes = 0;

        // Count completed study minutes for this subject
        sessions.forEach(function (session) {

            if (
                session.subject === subject &&
                session.completed &&
                isInPeriod(session.date)
            ) {
                minutes += Number(session.duration) || 0;
            }

        });

        // Convert minutes into hours
        const hours = minutes / 60;

        // Find tasks for this subject and period
        const subjectTasks = tasks.filter(function (task) {

            return task.subject === subject &&
                isInPeriod(task.date);

        });

        // Count completed tasks
        const completed = subjectTasks.filter(function (task) {
            return task.completed === true;
        }).length;

        // Calculate task completion percentage
        const percent = subjectTasks.length > 0
            ? Math.round(completed / subjectTasks.length * 100)
            : 0;

        // Create a table row
        const row = document.createElement("tr");

        // Subject name
        const nameCell = document.createElement("td");
        nameCell.textContent = subject;

        // Study hours
        const hoursCell = document.createElement("td");
        hoursCell.textContent = hours.toFixed(1) + " h";

        // Progress cell
        const progressCell = document.createElement("td");

        const progress = document.createElement("div");
        progress.className = "performance-progress";

        // Create the progress bar
        const track = document.createElement("div");
        track.className = "performance-track";

        const fill = document.createElement("div");
        fill.className = "performance-fill";
        fill.style.width = percent + "%";

        track.appendChild(fill);

        // Show the percentage
        const percentage = document.createElement("span");
        percentage.textContent = percent + "%";

        progress.appendChild(track);
        progress.appendChild(percentage);

        progressCell.appendChild(progress);

        // Add cells to the row
        row.appendChild(nameCell);
        row.appendChild(hoursCell);
        row.appendChild(progressCell);

        // Show the row
        tableBody.appendChild(row);

    });
}

// Update the goals card
function drawAnalyticsGoals(start, end, sessions, tasks) {

    // Get today's date
    const today = new Date();

    // Find the beginning of this week
    const monday = new Date(today);

    monday.setDate(
        today.getDate() - (today.getDay() + 6) % 7
    );

    monday.setHours(0, 0, 0, 0);

    // Find the beginning of next week
    const nextMonday = new Date(monday);
    nextMonday.setDate(monday.getDate() + 7);

    // Count completed study minutes this week
    let weeklyMinutes = 0;

    sessions.forEach(function (session) {

        if (!session.completed || !session.date) return;

        const date = new Date(session.date + "T00:00:00");

        if (date >= monday && date < nextMonday) {
            weeklyMinutes += Number(session.duration) || 0;
        }
    });

    // Convert minutes into hours
    const weeklyHours = weeklyMinutes / 60;

    // Weekly study goal
    const goal = 25;

    const goalPercent = Math.min(
        weeklyHours / goal * 100, 100
    );

    // Update the weekly goal
    document.getElementById("analytics-goal-hours").textContent =
        weeklyHours.toFixed(1) + " / " + goal + " h";

    document.getElementById("analytics-goal-fill").style.width =
        goalPercent + "%";

    // Find tasks due during the selected period
    const periodTasks = tasks.filter(function (task) {

        if (!task.date) return false;

        const date = new Date(task.date + "T00:00:00");

        return date >= start && date < end;
    });

    // Count completed tasks
    const completed = periodTasks.filter(function (task) {
        return task.completed === true;
    }).length;

    // Calculate task progress
    const taskPercent = periodTasks.length > 0
        ? Math.round(completed / periodTasks.length * 100)
        : 0;

    // Update task progress
    document.getElementById("analytics-goal-tasks").textContent =
        completed + " / " + periodTasks.length;

    document.getElementById("analytics-task-fill").style.width =
        taskPercent + "%";

    // Find the first day of this month
    const monthStart = new Date(
        today.getFullYear(), today.getMonth(), 1
    );

    // Find the first day of next month
    const monthEnd = new Date(
        today.getFullYear(), today.getMonth() + 1, 1
    );

    // Find completed sessions this month
    const monthSessions = sessions.filter(function (session) {

        if (!session.completed || !session.date) return false;

        const date = new Date(session.date + "T00:00:00");

        return date >= monthStart && date < monthEnd;
    });

    // Add the monthly minutes
    let monthMinutes = 0;

    monthSessions.forEach(function (session) {
        monthMinutes += Number(session.duration) || 0;
    });

    // Display the monthly hours
    document.getElementById("month-study-hours").textContent =
        (monthMinutes / 60).toFixed(1) + " hours";

    document.getElementById("month-summary").textContent =
        monthSessions.length + " completed sessions";
}

// Find the Export report button
const exportButton = document.getElementById("export-report");

// Download a report when clicked
exportButton.addEventListener("click", function () {

    // Get statistics for the selected period
    const stats = updateAnalyticsStats();

    // Create the CSV report
    const csv =
        "StudyFlow Analytics Report\n" +
        "Period start," + stats.start + "\n" +
        "Study hours," + stats.hours + "\n" +
        "Focus sessions," + stats.sessions + "\n" +
        "Tasks completed," + stats.completedTasks + "\n" +
        "Productivity," + stats.productivity + "%";

    // Create a downloadable file
    const file = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    // Create a temporary download link
    const link = document.createElement("a");
    const fileURL = URL.createObjectURL(file);

    link.href = fileURL;
    link.download = "studyflow-report.csv";

    // Start the download
    document.body.appendChild(link);
    link.click();

    // Remove the temporary link
    link.remove();
    URL.revokeObjectURL(fileURL);
});

// Load saved tasks for the header
const headerTasks = JSON.parse(
    localStorage.getItem("assignments") || "[]"
);

// Display today's date
document.getElementById("current-date").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });

// Find the profile menu
const analyticsProfileButton = document.getElementById("profile-button");
const analyticsProfileMenu = document.getElementById("profile-menu");

// Open or close the profile menu
analyticsProfileButton.addEventListener("click", function () {
    analyticsProfileMenu.hidden = !analyticsProfileMenu.hidden;

    analyticsProfileButton.setAttribute(
        "aria-expanded",
        String(!analyticsProfileMenu.hidden)
    );
});

// Close the profile menu
document.getElementById("close-profile").addEventListener("click", function () {
    analyticsProfileMenu.hidden = true;
    analyticsProfileButton.setAttribute("aria-expanded", "false");
});

// Find the notification elements
const analyticsBell = document.getElementById("notification-button");
const analyticsPanel = document.getElementById("notification-panel");
const analyticsList = document.getElementById("notification-list");

// Open or close notifications
analyticsBell.addEventListener("click", function () {
    analyticsPanel.hidden = !analyticsPanel.hidden;

    analyticsBell.setAttribute(
        "aria-expanded",
        String(!analyticsPanel.hidden)
    );

    // Clear old notifications
    analyticsList.textContent = "";

    // Find unfinished tasks
    const pending = headerTasks.filter(function (task) {
        return !task.completed;
    });

    if (pending.length === 0) {
        analyticsList.textContent = "No pending tasks.";
    }

    // Show each pending task
    pending.forEach(function (task) {
        const item = document.createElement("div");
        item.className = "notification-item";
        item.textContent = task.title + " · Due " + task.date;
        analyticsList.appendChild(item);
    });
});

// Close both menus when clicking outside
document.addEventListener("click", function (event) {
    if (!event.target.closest(".profile-wrapper")) {
        analyticsProfileMenu.hidden = true;
        analyticsProfileButton.setAttribute("aria-expanded", "false");
    }

    if (!event.target.closest(".notification-wrapper")) {
        analyticsPanel.hidden = true;
        analyticsBell.setAttribute("aria-expanded", "false");
    }
});

// Find the search input and results popup
const analyticsSearch = document.getElementById("planner-search");
const analyticsResults = document.getElementById(
    "planner-search-results"
);

// Search when the user types
analyticsSearch.addEventListener("input", function () {

    // Get the search text
    const query = analyticsSearch.value.trim().toLowerCase();

    // Clear previous results
    analyticsResults.textContent = "";

    // Hide results when the search is empty
    analyticsResults.hidden = query === "";

    if (!query) return;

    // Load saved tasks
    const tasks = JSON.parse(
        localStorage.getItem("assignments") || "[]"
    );

    // Find matching task names
    const matches = tasks.filter(function (task) {
        return (task.title || "").toLowerCase().includes(query);
    });

    // Show a message if nothing matches
    if (matches.length === 0) {
        analyticsResults.textContent = "No matching tasks.";
        return;
    }

    // Display matching tasks
    matches.forEach(function (task) {

        const item = document.createElement("div");

        item.className = "planner-search-item";
        item.textContent = task.title;

        analyticsResults.appendChild(item);
    });
});

// Close results when clicking outside
document.addEventListener("click", function (event) {

    if (!event.target.closest(".planner-search")) {
        analyticsResults.hidden = true;
    }
});