// Find the HTML element that displays the date
const dateElement = document.getElementById("current-date");

// Get today's date and time
const today = new Date();

// Choose how the date should look
const options = {
    weekday: "short",  // Example: Mon
    month: "short",    // Example: Dec
    day: "numeric",    // Example: 28
    year: "numeric"    // Example: 2026
};

// Format the date and display it in the header
dateElement.textContent = today.toLocaleDateString("en-US", options);

// Find the search input
const searchInput = document.getElementById("dashboard-search");

// Find all study session rows
const sessions = document.querySelectorAll(".session");

// Search the dashboard when the user types
searchInput.addEventListener("input", function () {

    // Get the search text
    const searchText = searchInput.value.toLowerCase().trim();

    // Find sessions, subjects and assignments
    const items = document.querySelectorAll(
        ".session, .subject-item, #assignment-list .deadline"
    );

    // Check each item
    items.forEach(function (item) {

        // Get the item's text
        const itemText = item.textContent.toLowerCase();

        // Show matching items
        if (itemText.includes(searchText)) {
            item.style.display = "";
        } else {
            // Hide items that do not match
            item.style.display = "none";
        }

    });

});

// Find the button that opens the popup
const openButton = document.getElementById("open-session");

// Find the popup
const sessionDialog = document.getElementById("session-dialog");

// Find the close button
const closeButton = document.getElementById("close-session");

// Open the popup when the button is clicked
// Run when Add study session is clicked
openButton.addEventListener("click", function () {

    // Get today's date
    const now = new Date();

    // Get year, month and day
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    // Put today's date in the date input
    document.getElementById("session-date").value =
        `${year}-${month}-${day}`;

    // Load saved subjects before opening the popup
loadSubjectOptions();    

    // Open the popup
    sessionDialog.showModal();
});

// Close the popup when Close is clicked
closeButton.addEventListener("click", function () {
    sessionDialog.close();
});

// Find the session form
const sessionForm = document.getElementById("session-form");



// Load saved sessions, or start with an empty list
const savedSessions = JSON.parse(localStorage.getItem("sessions") || "[]");

// Find the schedule card
const scheduleCard = document.querySelector(".schedule-card");

// Create a session row on the dashboard
function displaySession(session) {
        // Get today's local date
    const today = new Date();

    // Get year, month and day
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    // Format today's date
    const todayDate = `${year}-${month}-${day}`;

    // Hide sessions that are not scheduled for today
    if (session.date !== todayDate) {
        return;
    }
    const row = document.createElement("div");
    row.className = "session";

    const time = document.createElement("span");
    time.className = "time";
    time.textContent = session.time;

    const info = document.createElement("div");
    info.className = "session-info";

    const title = document.createElement("h3");
    title.textContent = session.subject;

    const details = document.createElement("p");
    details.textContent = session.duration + " min";

    // Put the elements together
    info.appendChild(title);
    info.appendChild(details);
    row.appendChild(time);
    row.appendChild(info);
// Create a delete button
const deleteButton = document.createElement("button");

// Set the button text
deleteButton.textContent = "Delete";

// Add a CSS class for styling
deleteButton.className = "delete-session";

// Run when the button is clicked
deleteButton.addEventListener("click", function () {

    // Find this session in the saved list
    const index = savedSessions.indexOf(session);

    // Remove the session if it exists
    if (index !== -1) {
        savedSessions.splice(index, 1);

        // Update browser storage
        localStorage.setItem("sessions", JSON.stringify(savedSessions));
    }

    // Remove the session row from the page
    row.remove();
    // Update the goal after deleting
updateGoal();
    // Update the dashboard count after deleting
updateCompletedCount();

    // Update the hours after deleting a session
updateStudyHours();

// Refresh the weekly chart
updateWeeklyChart();
});

// Add the button to the session row
row.appendChild(deleteButton); 

// Create a button to complete the session
const completeButton = document.createElement("button");

// Set the button text
completeButton.textContent = session.completed ? "Completed" : "Complete";

// Give the button a CSS class
completeButton.className = "complete-session";

// Disable the button if already completed
completeButton.disabled = session.completed === true;

// Run when the button is clicked
completeButton.addEventListener("click", function () {

    // Mark this session as completed
    session.completed = true;

    // Update the goal circle
updateGoal();
    // Update the dashboard count
updateCompletedCount();

// Update the chart
updateWeeklyChart();

    // Save the updated sessions
    localStorage.setItem("sessions", JSON.stringify(savedSessions));

    // Change the button text
    completeButton.textContent = "Completed";

    // Prevent clicking it again
    completeButton.disabled = true;
});

// Add the button to the session row
row.appendChild(completeButton);
    scheduleCard.appendChild(row);
}

// Calculate the total duration of saved sessions
function updateStudyHours() {

    // Start with zero minutes
    let totalMinutes = 0;

    // Go through each saved session
    savedSessions.forEach(function (session) {

        // Convert duration from text to a number
        totalMinutes += Number(session.duration);

    });

    // Convert minutes into hours
    const totalHours = totalMinutes / 60;

    // Find the Study hours number in HTML
    const hoursElement = document.getElementById("study-hours");

    // Display the total with one decimal place
    hoursElement.textContent = totalHours.toFixed(1) + " h";
}

// Update the dashboard when the page loads
updateStudyHours();

// Show previously saved sessions when the page opens
savedSessions.forEach(displaySession);

// Run when Save session is clicked
sessionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Collect the session information
const session = {
    subject: document.getElementById("subject").value,

    // Save the selected date
    date: document.getElementById("session-date").value,

    time: document.getElementById("session-time").value,
    duration: document.getElementById("duration").value
};

    // Add the session to the list
    savedSessions.push(session);

    // Save the list in the browser
    localStorage.setItem("sessions", JSON.stringify(savedSessions));

    // Show the new session
    displaySession(session);
    // Update the hours after saving a session
updateStudyHours();

    // Clear and close the popup
    sessionForm.reset();
    sessionDialog.close();
});

// Count how many sessions are completed
function updateCompletedCount() {

    // Start the count at zero
    let count = 0;

    // Check every saved session
    savedSessions.forEach(function (session) {

        // If the session is completed, add 1
        if (session.completed === true) {
            count++;
        }

    });

    // Find the number in HTML
    const countElement = document.getElementById("completed-count");

    // Stop if the old completed sessions card was removed
if (!countElement) {
    return;
}

    

    // Display the count
    countElement.textContent = count;
}
// Show the saved count when the page loads
updateCompletedCount();

// Update the study goal
// Calculate this week's completed study hours
function updateGoal() {

    // Get today's date
    const today = new Date();

    // Find Monday of this week
    const monday = new Date(today);
    const daysBack = (today.getDay() + 6) % 7;

    monday.setDate(today.getDate() - daysBack);
    monday.setHours(0, 0, 0, 0);

    // Find the start of next week
    const nextMonday = new Date(monday);
    nextMonday.setDate(monday.getDate() + 7);

    let minutes = 0;

    // Check every saved session
    savedSessions.forEach(function (session) {

        // Skip sessions without dates or completion
        if (!session.date || !session.completed) {
            return;
        }

        // Turn the saved date into a local date
        const sessionDate = new Date(session.date + "T00:00:00");

        // Count only sessions from this week
        if (sessionDate >= monday && sessionDate < nextMonday) {
            minutes += Number(session.duration);
        }
    });

    // Convert minutes into hours
    const hours = minutes / 60;

    // Set the weekly goal
    const goal = 25;

    // Calculate progress, up to 100%
    const percent = Math.min(Math.round(hours / goal * 100), 100);

    // Update the text
    document.getElementById("goal-percent").textContent = percent + "%";

    document.getElementById("goal-hours").textContent =
        hours.toFixed(1) + " / 25 hours";

    // Calculate remaining hours
    const remaining = Math.max(goal - hours, 0);

    document.getElementById("goal-remaining").textContent =
        remaining.toFixed(1) + " hours remaining";

    // Update the purple circle
    document.getElementById("goal-ring").style.background =
        `conic-gradient(#7051df ${percent}%, #e7e2f6 ${percent}%)`;
}
// Update the goal when the page loads
updateGoal();
// Show the saved goal progress
updateGoal();

// Update the weekly productivity chart
function updateWeeklyChart() {

    // Get today's date
    const today = new Date();

    // Find Monday of this week
    const monday = new Date(today);
    const day = today.getDay();
    const daysBack = (day + 6) % 7;

    monday.setDate(today.getDate() - daysBack);
    monday.setHours(0, 0, 0, 0);

    // Store hours for Monday through Sunday
    const dailyHours = [0, 0, 0, 0, 0, 0, 0];

    // Check each saved session
    savedSessions.forEach(function (session) {

        // Skip sessions without dates or completion
        if (!session.date || !session.completed) {
            return;
        }

        // Find which day of this week the session belongs to
        for (let i = 0; i < 7; i++) {

            const date = new Date(monday);
            date.setDate(monday.getDate() + i);

            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const dayNumber = String(date.getDate()).padStart(2, "0");

            // Format the date like 2026-12-28
            const dateText = `${year}-${month}-${dayNumber}`;

            if (session.date === dateText) {
                // Convert minutes into hours
                dailyHours[i] += Number(session.duration) / 60;
            }
        }
    });

    // Find the seven chart bars
    const bars = document.querySelectorAll(".chart .bar");

    // Update each bar's height
    bars.forEach(function (bar, index) {

        // Use 6 hours as the full chart height
        const percent = Math.min((dailyHours[index] / 6) * 100, 100);

        bar.style.height = percent + "%";
    });

    // Add up all hours for this week
    let total = 0;

    dailyHours.forEach(function (hours) {
        total += hours;
    });

    // Display the weekly total
    document.getElementById("weekly-hours").textContent =
        total.toFixed(1) + " hours";
}

// Update the chart when the page opens
updateWeeklyChart();

// Load saved subjects from the browser
const savedSubjects = JSON.parse(
    localStorage.getItem("subjects") || "[]"
);

// Find the Add subject button
const addSubjectButton = document.getElementById("add-subject");

// Update the Total subjects card
function updateSubjectCount() {

    // Find the number in HTML
    const subjectCount = document.getElementById("subject-count");

    // Show how many subjects are saved
    subjectCount.textContent = savedSubjects.length;
}

// Run when the page opens
updateSubjectCount();

// Run when Add subject is clicked
addSubjectButton.addEventListener("click", function () {

    // Ask the user to enter a subject name
    const subjectName = prompt("Enter your subject name:");

    // Stop if the user cancels or enters an empty name
    if (!subjectName || !subjectName.trim()) {
        return;
    }

    // Add the subject to the list
    savedSubjects.push(subjectName.trim());
    // Show the new subject immediately
displaySubjects();

    // Save the list in the browser
    localStorage.setItem("subjects", JSON.stringify(savedSubjects));

    // Update the dashboard number
    updateSubjectCount();

});

// Find the subject list in HTML
const subjectList = document.getElementById("subject-list");

// Display all saved subjects
function displaySubjects() {

    // Clear the previous list
    subjectList.textContent = "";

    // Go through each saved subject
    savedSubjects.forEach(function (subject) {

        // Create a subject row
        const row = document.createElement("div");
        row.className = "subject-item";

        // Create the subject name
        const name = document.createElement("span");
        name.textContent = subject;

        // Put the name inside the row
        row.appendChild(name);

        // Create a Delete button
const deleteButton = document.createElement("button");

// Set the button text and style class
deleteButton.textContent = "Delete";
deleteButton.className = "delete-session";

// Run when the button is clicked
deleteButton.addEventListener("click", function () {

    // Find this subject in the saved list
    const index = savedSubjects.indexOf(subject);

    if (index !== -1) {

        // Remove the subject from the list
        savedSubjects.splice(index, 1);

        // Save the updated list
        localStorage.setItem(
            "subjects",
            JSON.stringify(savedSubjects)
        );

        // Update the dashboard count
        updateSubjectCount();

        // Refresh the subject list
        displaySubjects();
    }
});

// Put the Delete button inside the subject row
row.appendChild(deleteButton);

        // Show the row on the dashboard
        subjectList.appendChild(row);

    });
}

// Display subjects when the page opens
displaySubjects();

// Fill the subject dropdown with saved subjects
function loadSubjectOptions() {

    // Find the dropdown
    const dropdown = document.getElementById("subject");

    // Clear old options
    dropdown.textContent = "";

    // Create the default option
    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select a subject";

    // Add the default option
    dropdown.appendChild(defaultOption);

    // Go through each saved subject
    savedSubjects.forEach(function (subject) {

        // Create an option
        const option = document.createElement("option");

        // Set the subject name
        option.value = subject;
        option.textContent = subject;

        // Add the subject to the dropdown
        dropdown.appendChild(option);

    });
}

// Find the schedule date in HTML
const scheduleDate = document.getElementById("schedule-date");

// Get today's date
const currentDate = new Date();

// Choose the date format
const scheduleOptions = {
    weekday: "long", // Monday
    month: "long",   // December
    day: "numeric"   // 28
};

// Format the date
const formattedDate = currentDate.toLocaleDateString(
    "en-US",
    scheduleOptions
);

// Display the date in uppercase
scheduleDate.textContent = formattedDate.toUpperCase();

// Find the Add assignment button
const assignmentButton = document.getElementById("open-assignment");

// Find the assignment popup
const assignmentDialog = document.getElementById("assignment-dialog");

// Find the Close button
const closeAssignment = document.getElementById("close-assignment");

// Open the popup when clicked
assignmentButton.addEventListener("click", function () {
    assignmentDialog.showModal();
});

// Close the popup when clicked
closeAssignment.addEventListener("click", function () {
    assignmentDialog.close();
});

// Find the assignment form
const assignmentForm = document.getElementById("assignment-form");

// Find the assignment list
const assignmentList = document.getElementById("assignment-list");

// Load saved assignments from the browser
const savedAssignments = JSON.parse(
    localStorage.getItem("assignments") || "[]"
);

// Display saved assignments
function displayAssignments() {

    updateCompletedTasks();

    // Update the productivity card
    updateProductivity();

    // Clear the old list
    assignmentList.textContent = "";

    // Show each saved assignment
    // Copy the saved assignments
const sortedAssignments = [...savedAssignments];

// Sort by nearest deadline first
sortedAssignments.sort(function (a, b) {
    return a.date.localeCompare(b.date);
});

// Display assignments in sorted order
// Get the start of today
const today = new Date();
today.setHours(0, 0, 0, 0);

// Keep upcoming, unfinished tasks
const upcoming = sortedAssignments.filter(function (task) {

    const deadline = new Date(task.date + "T00:00:00");

    return !task.completed && deadline >= today;
});

// Show only the first 3 deadlines
const nearest = upcoming.slice(0, 2);

// Display the deadlines
nearest.forEach(function (assignment) {

        // Create a row
        const row = document.createElement("div");
        row.className = "deadline";

        // Create the assignment name
        const title = document.createElement("h3");
        title.textContent = assignment.title;

        // Create the deadline text
        const date = document.createElement("p");
        date.textContent = "Due: " + assignment.date;

        // Put the information together
        row.appendChild(title);
        row.appendChild(date);
        // Get today's date
const today = new Date();

// Turn the deadline into a date
const deadline = new Date(assignment.date + "T23:59:59");

// Create a status label
const status = document.createElement("span");

// Check if the assignment is completed first
if (assignment.completed === true) {
    status.textContent = "Completed";
    status.className = "deadline-completed";

// Check if the deadline has passed
} else if (deadline < today) {
    status.textContent = "Overdue";
    status.className = "deadline-overdue";

} else {
    status.textContent = "Upcoming";
    status.className = "deadline-upcoming";
}

// Add the label to the assignment row
row.appendChild(status);

        // Create the Delete button
const deleteButton = document.createElement("button");

// Set the button text and style
deleteButton.textContent = "Delete";
deleteButton.className = "delete-session";

// Run when Delete is clicked
deleteButton.addEventListener("click", function () {

    // Find the assignment in the saved list
    const index = savedAssignments.indexOf(assignment);

    if (index !== -1) {

        // Remove the assignment
        savedAssignments.splice(index, 1);

        // Save the updated list
        localStorage.setItem(
            "assignments",
            JSON.stringify(savedAssignments)
        );

        // Refresh the assignment list
        displayAssignments();
    }
});

// Add the button to the assignment row
row.appendChild(deleteButton);
// Create a Complete button
const completeButton = document.createElement("button");
completeButton.textContent = "Mark as done";

// Give the button a CSS class
completeButton.className = "assignment-complete";

// Hide the button if already completed
completeButton.hidden = assignment.completed === true;

// Mark the assignment as completed
completeButton.addEventListener("click", function () {

    // Change the completion status
    assignment.completed = true;

    // Save the updated assignments
    localStorage.setItem(
        "assignments",
        JSON.stringify(savedAssignments)
    );

    // Refresh the assignment list
    displayAssignments();
});

// Add the button to the row
row.appendChild(completeButton);

        // Show the row
        assignmentList.appendChild(row);
    });
}

// Show assignments when the page opens
displayAssignments();

// Save when the form is submitted
assignmentForm.addEventListener("submit", function (event) {

    // Prevent the page from refreshing
    event.preventDefault();

    // Get the form values
    const assignment = {
        title: document.getElementById("assignment-title").value,
        date: document.getElementById("assignment-date").value
    };

    // Add the assignment to the list
    savedAssignments.push(assignment);

    // Save it in the browser
    localStorage.setItem(
        "assignments",
        JSON.stringify(savedAssignments)
    );

    // Display the updated list
    displayAssignments();

    // Clear the form and close the popup
    assignmentForm.reset();
    assignmentDialog.close();
});

// Calculate assignment completion percentage
function updateProductivity() {

    // Count all saved assignments
    const total = savedAssignments.length;

    // Start with zero completed assignments
    let completed = 0;

    // Check each assignment
    savedAssignments.forEach(function (assignment) {

        if (assignment.completed === true) {
            completed++;
        }

    });

    // Start the percentage at zero
    let percent = 0;

    // Calculate only when assignments exist
    if (total > 0) {
        percent = Math.round((completed / total) * 100);
    }

    // Display the percentage on the dashboard
    document.getElementById("productivity-score").textContent =
        percent + "%";
}

// Update the score when the page loads
updateProductivity();

// Find the semester popup and form
const semesterDialog = document.getElementById("semester-dialog");
const semesterForm = document.getElementById("semester-form");

// Find the input fields
const totalTopics = document.getElementById("total-topics");
const completedTopics = document.getElementById("completed-topics");

// Load saved progress
let semesterData = JSON.parse(
    localStorage.getItem("semester-progress") || "null"
);

// Update the progress bar
function updateSemesterProgress() {

    // Stop if the user hasn't saved progress yet
    if (!semesterData) {
        return;
    }

    // Calculate the percentage
    const percent = Math.round(
        (semesterData.completed / semesterData.total) * 100
    );

    // Update the text
    document.getElementById("semester-text").textContent =
        semesterData.completed + " of " +
        semesterData.total + " topics completed";

    // Update the percentage
    document.getElementById("semester-percent").textContent =
        percent + "% complete";

    // Update the purple bar
    document.getElementById("semester-fill").style.width =
        percent + "%";
}

// Show saved progress when the page opens
updateSemesterProgress();

// Open the popup
document.getElementById("edit-semester")
    .addEventListener("click", function () {

    // Fill in the previous numbers
    if (semesterData) {
        totalTopics.value = semesterData.total;
        completedTopics.value = semesterData.completed;
    }

    semesterDialog.showModal();
});

// Close the popup
document.getElementById("close-semester")
    .addEventListener("click", function () {

    semesterDialog.close();
});

// Save the progress
semesterForm.addEventListener("submit", function (event) {

    // Prevent page refresh
    event.preventDefault();

    // Convert input values into numbers
    const total = Number(totalTopics.value);
    const completed = Number(completedTopics.value);

    // Prevent completed topics from exceeding total topics
    if (completed > total) {
        alert("Completed topics cannot exceed total topics.");
        return;
    }

    // Store the numbers
    semesterData = {
        total: total,
        completed: completed
    };

    // Save in the browser
    localStorage.setItem(
        "semester-progress",
        JSON.stringify(semesterData)
    );

    // Refresh the progress bar
    updateSemesterProgress();

    // Close the popup
    semesterDialog.close();
});

// Find the bell and popup
const notificationButton = document.getElementById("notification-button");
const notificationPanel = document.getElementById("notification-panel");
const notificationList = document.getElementById("notification-list");

// Open or close the popup
notificationButton.addEventListener("click", function () {

    // Reverse the current visibility
    notificationPanel.hidden = !notificationPanel.hidden;

    // Tell screen readers whether the popup is open
    notificationButton.setAttribute(
        "aria-expanded",
        String(!notificationPanel.hidden)
    );

    // Clear old notifications
    notificationList.textContent = "";

    // Find assignments that are still pending
    const pending = savedAssignments.filter(function (assignment) {
        return !assignment.completed;
    });

    // Show a message if there are no pending assignments
    if (pending.length === 0) {
        notificationList.textContent = "No pending assignments.";
        return;
    }

    // Display each pending assignment
    pending.forEach(function (assignment) {

        const item = document.createElement("div");
        item.className = "notification-item";

        item.textContent = assignment.title + " · Due " + assignment.date;

        notificationList.appendChild(item);
    });
});

// Close notifications when clicking outside
document.addEventListener("click", function (event) {

    // Find the bell and popup container
    const wrapper = document.querySelector(".notification-wrapper");

    // Check if the click happened outside the container
    if (!wrapper.contains(event.target)) {

        // Hide the popup
        notificationPanel.hidden = true;

        // Update the button's accessibility state
        notificationButton.setAttribute("aria-expanded", "false");
    }
});

// Close notifications when Escape is pressed
document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" && !notificationPanel.hidden) {

        // Hide the popup
        notificationPanel.hidden = true;

        notificationButton.setAttribute("aria-expanded", "false");

        // Return keyboard focus to the bell
        notificationButton.focus();
    }
});

// Find the profile button and popup
const profileButton = document.getElementById("profile-button");
const profileMenu = document.getElementById("profile-menu");
const closeProfile = document.getElementById("close-profile");

// Open or close the profile popup
profileButton.addEventListener("click", function () {
    profileMenu.hidden = !profileMenu.hidden;

    profileButton.setAttribute(
        "aria-expanded",
        String(!profileMenu.hidden)
    );
});

// Close the popup
closeProfile.addEventListener("click", function () {
    profileMenu.hidden = true;
    profileButton.setAttribute("aria-expanded", "false");
});

// Close when clicking outside
document.addEventListener("click", function (event) {

    // Find the profile container
    const wrapper = document.querySelector(".profile-wrapper");

    if (!wrapper.contains(event.target)) {
        profileMenu.hidden = true;
        profileButton.setAttribute("aria-expanded", "false");
    }
});

// Count completed tasks
function updateCompletedTasks() {

    // Find tasks marked as completed
    const completedTasks = savedAssignments.filter(function (task) {
        return task.completed === true;
    });

    // Show the count on the Dashboard
    document.getElementById("completed-task-total").textContent =
        completedTasks.length;
}
