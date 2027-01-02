
// Remember which subject is being edited
let editingSubject = null;
// Load saved subjects
const savedSubjects = JSON.parse(
    localStorage.getItem("subjects") || "[]"
);

// Show the number of subjects
document.getElementById("active-subjects").textContent =
    savedSubjects.length;

// Load existing semester progress
const semesterProgress = JSON.parse(
    localStorage.getItem("semester-progress") || "null"
);

// Show saved topic counts
if (semesterProgress) {
    document.getElementById("topics-completed").textContent =
        semesterProgress.completed + " / " + semesterProgress.total;
}

// Load study sessions
const subjectSessions = JSON.parse(
    localStorage.getItem("sessions") || "[]"
);

// Find Monday of this week
const today = new Date();
const monday = new Date(today);

monday.setDate(today.getDate() - (today.getDay() + 6) % 7);
monday.setHours(0, 0, 0, 0);

// Find next Monday
const nextMonday = new Date(monday);
nextMonday.setDate(monday.getDate() + 7);

// Start with zero minutes
let weeklyMinutes = 0;

// Count completed sessions this week
subjectSessions.forEach(function (session) {

    if (!session.date || !session.completed) return;

    const date = new Date(session.date + "T00:00:00");

    if (date >= monday && date < nextMonday) {
        weeklyMinutes += Number(session.duration) || 0;
    }
});

// Convert minutes into hours
const weeklyHours = weeklyMinutes / 60;

// Display study hours
document.getElementById("subject-study-hours").textContent =
    weeklyHours.toFixed(1) + " h";

// Display the current year
document.getElementById("semester-label").textContent =
    "Academic year " + today.getFullYear();

// Display saved subject cards
function displaySubjectCards() {

    showUpcomingExams();

    const grid = document.getElementById("subjects-grid");
    grid.textContent = "";

    savedSubjects.forEach(function (subject) {

        // Get the saved details for this subject
        const details = subjectDetails[subject] || {};

        const color = details.color || "#7051df";
        const total = details.totalTopics || 0;
        const completed = details.completedTopics || 0;

        // Calculate course progress
        const percent = total > 0
            ? Math.round(completed / total * 100)
            : 0;

        // Create the subject card
        const card = document.createElement("article");
        card.className = "subject-detail-card";

        // Book icon
        const icon = document.createElement("span");
        icon.className = "subject-book";
        icon.textContent = "📖";
        icon.style.backgroundColor = color + "18";
        icon.style.color = color;

        // Subject name
        const title = document.createElement("h2");
        title.textContent = subject;

        // Course code and lecturer
        const course = document.createElement("p");

        course.textContent =
            [details.code, details.lecturer]
                .filter(Boolean)
                .join(" · ") || "Course details not set";

        // Progress percentage
        const progress = document.createElement("p");
        progress.textContent = "Course progress · " + percent + "%";

        // Progress bar
        const track = document.createElement("div");
        track.className = "subject-progress-track";

        const fill = document.createElement("div");
        fill.className = "subject-progress-fill";
        fill.style.backgroundColor = color;
        fill.style.width = percent + "%";

        track.appendChild(fill);

        // Completed and remaining topics
        const topics = document.createElement("p");
        topics.textContent =
            completed + " topics completed · " +
            (total - completed) + " remaining";

        // Calculate this week's completed study time
        let minutes = 0;

        subjectSessions.forEach(function (session) {

            if (
                session.subject !== subject ||
                !session.completed ||
                !session.date
            ) {
                return;
            }

            const date = new Date(session.date + "T00:00:00");

            if (date >= monday && date < nextMonday) {
                minutes += Number(session.duration) || 0;
            }
        });

        const hours = document.createElement("p");
        hours.textContent =
            (minutes / 60).toFixed(1) + " h this week";

        // Show the exam date
        const exam = document.createElement("p");
        exam.className = "subject-exam";

        if (details.examDate) {
            const examDate = new Date(
                details.examDate + "T00:00:00"
            );

            exam.textContent = "Next exam: " +
                examDate.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric"
                });
        } else {
            exam.textContent = "Next exam: Not set";
        }

        // Put everything inside the card
        card.appendChild(icon);
// Add the subject options menu
card.appendChild(createSubjectMenu(subject));
        card.appendChild(title);
        card.appendChild(course);
        card.appendChild(progress);
        card.appendChild(track);
        card.appendChild(topics);
        card.appendChild(hours);
        card.appendChild(exam);

        grid.appendChild(card);
    });
}



// Find the Add subject button
const openSubjectButton = document.getElementById("open-subject");

// Find the popup and form
const subjectDialog = document.getElementById("subject-dialog");
const subjectForm = document.getElementById("subject-form");

// Open a fresh Add subject form
openSubjectButton.addEventListener("click", function () {

    // Clear the editing mode
    editingSubject = null;

    // Clear old form values
    subjectForm.reset();

    // Change the popup title
    subjectDialog.querySelector("h2").textContent = "Add subject";

    // Open the popup
    subjectDialog.showModal();
});

// Close the popup
document.getElementById("cancel-subject")
    .addEventListener("click", function () {
        subjectDialog.close();
    });

// Load extra subject information
const subjectDetails = JSON.parse(
    localStorage.getItem("subject-details") || "{}"
);

// Save a new subject or update an existing one
subjectForm.addEventListener("submit", function (event) {

    event.preventDefault();

    // Get the subject name
    const name = document.getElementById("new-subject-name")
        .value.trim();

    // Check for empty or duplicate names
    if (!name || savedSubjects.some(function (subject) {
        return subject !== editingSubject &&
            subject.toLowerCase() === name.toLowerCase();
    })) {
        alert("Enter a valid, unique subject name.");
        return;
    }

    // Keep the existing completed topic count
    const completed = editingSubject
        ? (subjectDetails[editingSubject]?.completedTopics || 0)
        : 0;

    const total = Number(
        document.getElementById("total-subject-topics").value
    );

    // Prevent total topics from being too small
    if (total < completed) {
        alert("Total topics cannot be below completed topics.");
        return;
    }

    // Collect the updated details
    const details = {
        code: document.getElementById("subject-code").value,
        lecturer: document.getElementById("subject-lecturer").value,
        color: document.getElementById("subject-color").value,
        totalTopics: total,
        completedTopics: completed,
        examDate: document.getElementById("subject-exam-date").value,
        examTime: document.getElementById("subject-exam-time").value,
        examRoom: document.getElementById("subject-exam-room").value
    };

    if (editingSubject) {

        // Find the subject being edited
        const index = savedSubjects.indexOf(editingSubject);

        if (index === -1) return;

        // Update linked sessions and tasks if the name changes
        if (editingSubject !== name) {

            ["sessions", "assignments"].forEach(function (key) {

                const records = JSON.parse(
                    localStorage.getItem(key) || "[]"
                );

                records.forEach(function (record) {
                    if (record.subject === editingSubject) {
                        record.subject = name;
                    }
                });

                localStorage.setItem(key, JSON.stringify(records));
            });

            delete subjectDetails[editingSubject];
        }

        // Update the subject name
        savedSubjects[index] = name;

    } else {

        // Add a new subject
        savedSubjects.push(name);
    }

    // Save the details
    subjectDetails[name] = details;

    localStorage.setItem("subjects", JSON.stringify(savedSubjects));

    localStorage.setItem(
        "subject-details",
        JSON.stringify(subjectDetails)
    );

    // Update semester progress
syncSemesterProgress();

    // Update the cards and summary
    displaySubjectCards();

    document.getElementById("active-subjects").textContent =
        savedSubjects.length;

    // Reset and close the form
    editingSubject = null;
    subjectForm.reset();
    subjectDialog.close();
});

// Show cards when the page opens
displaySubjectCards();

// Create a menu for each subject
function createSubjectMenu(subject) {

    const menu = document.createElement("details");
    menu.className = "subject-menu";

    // Three-dot button
    const button = document.createElement("summary");
    button.textContent = "•••";

    // Update topics button
    const updateButton = document.createElement("button");
    updateButton.type = "button";
    updateButton.textContent = "Update topics";

    updateButton.addEventListener("click", function () {

        // Get this subject's saved details
        const details = subjectDetails[subject];

        // Older subjects may not have topic information yet
        if (!details || !details.totalTopics) {
            alert("This subject has no topic count yet.");
            menu.open = false;
            return;
        }

        // Ask how many topics are completed
        const answer = prompt(
            "Completed topics (0–" + details.totalTopics + ")",
            String(details.completedTopics || 0)
        );

        if (answer === null) return;

        const completed = Number(answer);

        // Check that the number is valid
        if (
            answer.trim() === "" ||
            !Number.isInteger(completed) ||
            completed < 0 ||
            completed > details.totalTopics
        ) {
            alert("Enter a valid number of completed topics.");
            return;
        }

        // Save the progress
        details.completedTopics = completed;



        localStorage.setItem(
            "subject-details",
            JSON.stringify(subjectDetails)
        );

        // NEW: Update semester progress
syncSemesterProgress();

        // Refresh the cards
        displaySubjectCards();
    });

    // Delete subject button
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete subject";

    deleteButton.addEventListener("click", function () {

        // Confirm before deleting
        if (!confirm("Delete " + subject + "?")) return;

        const index = savedSubjects.indexOf(subject);

        if (index === -1) return;

        // Remove the subject and its details
        savedSubjects.splice(index, 1);
        delete subjectDetails[subject];

        // Save the updated information
        localStorage.setItem(
            "subjects",
            JSON.stringify(savedSubjects)
        );

        localStorage.setItem(
            "subject-details",
            JSON.stringify(subjectDetails)
        );

        // Update semester progress
syncSemesterProgress();

        // Update the summary and cards
        document.getElementById("active-subjects").textContent =
            savedSubjects.length;

        displaySubjectCards();
    });

// Create the Edit subject button
const editButton = document.createElement("button");
editButton.type = "button";
editButton.textContent = "Edit subject";

// Open the form with the saved details
editButton.addEventListener("click", function () {

    editingSubject = subject;

    const details = subjectDetails[subject] || {};

    // Fill the form with existing information
    document.getElementById("new-subject-name").value = subject;
    document.getElementById("subject-code").value = details.code || "";
    document.getElementById("subject-lecturer").value = details.lecturer || "";
    document.getElementById("subject-color").value = details.color || "#7051df";

    document.getElementById("total-subject-topics").value =
        details.totalTopics || "";

    document.getElementById("subject-exam-date").value =
        details.examDate || "";

    document.getElementById("subject-exam-time").value =
        details.examTime || "";

    document.getElementById("subject-exam-room").value =
        details.examRoom || "";

    // Change the popup heading
    subjectDialog.querySelector("h2").textContent = "Edit subject";

    menu.open = false;
    subjectDialog.showModal();
});

// Add the options to the menu
menu.appendChild(button);
menu.appendChild(editButton);
menu.appendChild(updateButton);
menu.appendChild(deleteButton);

    return menu;
}

// Clear editing mode when the popup closes
subjectDialog.addEventListener("close", function () {
    editingSubject = null;
});

// Calculate semester progress from all subjects
function syncSemesterProgress() {

    let total = 0;
    let completed = 0;

    // Check each subject's saved details
    savedSubjects.forEach(function (subject) {

        const details = subjectDetails[subject] || {};

        // Add total topics
        total += Number(details.totalTopics) || 0;

        // Add completed topics
        completed += Number(details.completedTopics) || 0;
    });

    // Save the combined progress for the Dashboard
    const progress = {
        total: total,
        completed: completed
    };

    localStorage.setItem(
        "semester-progress",
        JSON.stringify(progress)
    );

    // Update the Subjects page summary
    document.getElementById("topics-completed").textContent =
        completed + " / " + total;
}

// Display the nearest upcoming exams
function showUpcomingExams() {

    // Find the exam list
    const list = document.getElementById("upcoming-exam-list");

    // Clear previous exams
    list.textContent = "";

    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find subjects with upcoming exams
    const upcoming = savedSubjects.filter(function (subject) {

        const details = subjectDetails[subject];

        // Skip subjects without an exam date
        if (!details || !details.examDate) return false;

        const examDate = new Date(
            details.examDate + "T00:00:00"
        );

        return examDate >= today;
    });

    // Sort by the nearest exam date
    upcoming.sort(function (a, b) {
        return subjectDetails[a].examDate.localeCompare(
            subjectDetails[b].examDate
        );
    });

    // Show a message if there are no exams
    if (upcoming.length === 0) {
        list.textContent = "No upcoming exams.";
        return;
    }

    // Show only the first two exams
    upcoming.slice(0, 4).forEach(function (subject) {

        const details = subjectDetails[subject];

        // Create an exam item
        const item = document.createElement("div");
        item.className = "exam-item";

        item.style.borderLeftColor =
            details.color || "#7051df";

        // Subject name
        const title = document.createElement("h3");
        title.textContent = subject + " exam";

        // Format the exam date
        const date = new Date(
            details.examDate + "T00:00:00"
        );

        const dateText = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric"
        });

        // Add time and location if available
        const info = document.createElement("p");

        info.textContent = [
            dateText,
            details.examTime,
            details.examRoom
        ].filter(Boolean).join(" · ");

        // Add everything to the page
        item.appendChild(title);
        item.appendChild(info);
        list.appendChild(item);
    });
}

// Keep header variables separate from subject variables
(function () {

    // Display today's date
    const date = document.getElementById("current-date");

    date.textContent = new Date().toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });

    // Profile menu
    const profileButton = document.getElementById("profile-button");
    const profileMenu = document.getElementById("profile-menu");

    profileButton.addEventListener("click", function () {
        profileMenu.hidden = !profileMenu.hidden;

        profileButton.setAttribute(
            "aria-expanded",
            String(!profileMenu.hidden)
        );
    });

    // Close the profile menu
    document.getElementById("close-profile")
        .addEventListener("click", function () {
            profileMenu.hidden = true;
            profileButton.setAttribute("aria-expanded", "false");
        });

    // Notification menu
    const bell = document.getElementById("notification-button");
    const panel = document.getElementById("notification-panel");
    const list = document.getElementById("notification-list");

    bell.addEventListener("click", function () {

        panel.hidden = !panel.hidden;

        bell.setAttribute(
            "aria-expanded",
            String(!panel.hidden)
        );

        // Load unfinished tasks
        const tasks = JSON.parse(
            localStorage.getItem("assignments") || "[]"
        );

        list.textContent = "";

        tasks.filter(function (task) {
            return !task.completed;
        }).forEach(function (task) {

            const item = document.createElement("div");
            item.className = "notification-item";
            item.textContent = task.title + " · Due " + task.date;

            list.appendChild(item);
        });

        if (!list.children.length) {
            list.textContent = "No pending tasks.";
        }
    });

    // Close menus when clicking outside
    document.addEventListener("click", function (event) {

        if (!event.target.closest(".profile-wrapper")) {
            profileMenu.hidden = true;
            profileButton.setAttribute("aria-expanded", "false");
        }

        if (!event.target.closest(".notification-wrapper")) {
            panel.hidden = true;
            bell.setAttribute("aria-expanded", "false");
        }
    });

})();

// Find the search bar
const subjectSearch = document.getElementById("planner-search");

const subjectResults = document.getElementById(
    "planner-search-results"
);

// Search saved subjects
subjectSearch.addEventListener("input", function () {

    const query = subjectSearch.value.trim().toLowerCase();

    // Clear previous results
    subjectResults.textContent = "";

    subjectResults.hidden = query === "";

    if (!query) return;

    // Find matching subjects
    const matches = savedSubjects.filter(function (subject) {
        return subject.toLowerCase().includes(query);
    });

    // Display results
    matches.forEach(function (subject) {

        const item = document.createElement("div");
        item.className = "planner-search-item";
        item.textContent = subject;

        subjectResults.appendChild(item);
    });

    if (matches.length === 0) {
        subjectResults.textContent = "No matching subjects.";
    }
});

// Close search results when clicking outside
document.addEventListener("click", function (event) {

    if (!event.target.closest(".planner-search")) {
        subjectResults.hidden = true;
    }
});