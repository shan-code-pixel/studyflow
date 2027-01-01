
// Find the toolbar filters
const subjectFilter = document.getElementById("task-subject-filter");
const priorityFilter = document.getElementById("task-priority-filter");
const dateSort = document.getElementById("task-date-sort");
// Remember the task being edited
let editingTask = null;
// Find the popup and form
const taskDialog = document.getElementById("task-dialog");
const taskForm = document.getElementById("task-form");

// Find buttons
const openTaskButton = document.getElementById("open-task");
const closeTaskButton = document.getElementById("close-task");

// Load saved subjects
const taskSubjects = JSON.parse(
    localStorage.getItem("subjects") || "[]"
);

// Find the subject dropdown
const taskSubject = document.getElementById("task-subject");

// Add saved subjects to the dropdown
taskSubjects.forEach(function (subject) {

    const option = document.createElement("option");

    option.value = subject;
    option.textContent = subject;

    taskSubject.appendChild(option);
});

// Open the form with a selected status
function openTaskForm(status) {

    // Clear previous form values
    taskForm.reset();

    // Select the correct status
    document.getElementById("task-status").value = status;

    // Show the Add task heading
    taskDialog.querySelector("h2").textContent = "Add task";

    // Open the popup
    taskDialog.showModal();
}

// Top Add task button defaults to Pending
openTaskButton.addEventListener("click", function () {
    openTaskForm("pending");
});

// Close the popup
closeTaskButton.addEventListener("click", function () {
    taskDialog.close();
});

// Load existing assignments and tasks
const taskData = JSON.parse(
    localStorage.getItem("assignments") || "[]"
);

// Save a new task
taskForm.addEventListener("submit", function (event) {

    // Prevent the page from refreshing
    event.preventDefault();

    // Get the selected status
    const status = document.getElementById("task-status").value;

    // Collect task information
    const task = {
        title: document.getElementById("task-title").value,
        subject: taskSubject.value,
        description: document.getElementById("task-description").value,
        priority: document.getElementById("task-priority").value,
        date: document.getElementById("task-due-date").value,
        status: status,
        completed: status === "completed"
    };

    // Update an existing task or add a new one
if (editingTask) {

    Object.assign(editingTask, task);
    editingTask = null;

} else {

    taskData.push(task);

}

    // Save tasks in the browser
    localStorage.setItem("assignments", JSON.stringify(taskData));

    // Clear the form
    taskForm.reset();

    // Close the popup
    taskDialog.close();

    // Show the newly saved task immediately
displayTasks();
});

// Display saved tasks on the board
function displayTasks() {

    // Refresh the sidebar badge
updateTaskBadge();

    // Find the three columns
    const pendingList = document.getElementById("pending-tasks");
    const progressList = document.getElementById("progress-tasks");
    const completedList = document.getElementById("completed-tasks");

    // Clear the old cards
    pendingList.textContent = "";
    progressList.textContent = "";
    completedList.textContent = "";

    // Start the counts at zero
    let pendingCount = 0;
    let progressCount = 0;
    let completedCount = 0;

    // Filter tasks by subject and priority
const filteredTasks = taskData.filter(function (task) {

    const matchesSubject =
        !subjectFilter.value || task.subject === subjectFilter.value;

    const matchesPriority =
        !priorityFilter.value ||
        (task.priority || "medium") === priorityFilter.value;

    return matchesSubject && matchesPriority;
});

// Sort tasks by due date
filteredTasks.sort(function (a, b) {

    const comparison = (a.date || "").localeCompare(b.date || "");

    return dateSort.value === "latest" ? -comparison : comparison;
});

// Display the filtered tasks
filteredTasks.forEach(function (task) {

        // Create the task card
        const card = document.createElement("article");
        card.className = "task-card";

        // Create the subject label
        const subject = document.createElement("span");
        subject.className = "task-subject";
        subject.textContent = task.subject || "General";

        card.appendChild(subject);

        // Create the task name
        const title = document.createElement("h3");
        title.textContent = task.title;

        // Create a completion checkbox
const checkbox = document.createElement("input");
checkbox.type = "checkbox";

// Check it if the task is already completed
checkbox.checked =
    task.completed === true || task.status === "completed";

// Create a row for the checkbox and title
const titleRow = document.createElement("div");
titleRow.className = "task-name";

// Add the checkbox and title
titleRow.appendChild(checkbox);
titleRow.appendChild(title);

// Display the row
card.appendChild(titleRow);

// Update the task when the checkbox changes
checkbox.addEventListener("change", function () {

    task.completed = checkbox.checked;

    // Move the task to the correct column
    task.status = checkbox.checked ? "completed" : "pending";

    // Save the updated task list
    localStorage.setItem("assignments", JSON.stringify(taskData));

    // Refresh the board
    displayTasks();
});

        // Show the description
        const description = document.createElement("p");
        description.className = "task-description";
        description.textContent = task.description || "";

        card.appendChild(description);

        // Create the priority badge
        const priority = document.createElement("span");
        const level = task.priority || "medium";

        priority.className = "priority-" + level;
        priority.textContent = "⚑ " + level;

        card.appendChild(priority);

        // Show the deadline
        const date = document.createElement("p");
        date.className = "task-date";
        date.textContent = "Due: " + task.date;

        card.appendChild(date);

        // Add Edit and Delete buttons
addTaskActions(card, task);

        // Put the card in the correct column
        if (task.completed || task.status === "completed") {

            completedList.appendChild(card);
            completedCount++;

        } else if (task.status === "progress") {

            progressList.appendChild(card);
            progressCount++;

        } else {

            pendingList.appendChild(card);
            pendingCount++;

        }

    });

    // Update the column counts
    document.getElementById("pending-count").textContent = pendingCount;
    document.getElementById("progress-count").textContent = progressCount;
    document.getElementById("completed-task-count").textContent = completedCount;

    // Update the total task count
    document.getElementById("total-tasks").textContent =
        taskData.length + " total tasks";
}

// Display tasks when the page opens
displayTasks();

// Create buttons for each task
function addTaskActions(card, task) {

    // Create a button container
    const actions = document.createElement("div");
    actions.className = "task-actions";

    // Create the Edit button
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";

    // Open the task form with existing information
    editButton.addEventListener("click", function () {

        // Remember which task we are editing
        editingTask = task;

        // Fill the form
        document.getElementById("task-title").value = task.title;
        taskSubject.value = task.subject || "";
        document.getElementById("task-description").value =
            task.description || "";
        document.getElementById("task-priority").value =
            task.priority || "medium";
        document.getElementById("task-due-date").value = task.date;
        document.getElementById("task-status").value =
            task.completed ? "completed" : (task.status || "pending");

        taskDialog.querySelector("h2").textContent = "Edit task";

        taskDialog.showModal();
    });

    // Create the Delete button
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-session";

    // Delete the selected task
    deleteButton.addEventListener("click", function () {

        // Ask before deleting
        if (!confirm("Delete this task?")) {
            return;
        }

        // Find the task's position
        const index = taskData.indexOf(task);

        if (index !== -1) {

            // Remove the task
            taskData.splice(index, 1);

            // Save the updated list
            localStorage.setItem(
                "assignments",
                JSON.stringify(taskData)
            );

            // Refresh the board
            displayTasks();
        }
    });

    // Put both buttons together
    actions.appendChild(editButton);
    actions.appendChild(deleteButton);

    // Add buttons to the card
    card.appendChild(actions);
}

// Reset the form when the popup closes
taskDialog.addEventListener("close", function () {

    editingTask = null;
    taskForm.reset();

    // Restore the original popup heading
    taskDialog.querySelector("h2").textContent = "Add task";
});

// Find the Board and List buttons
const viewButtons = document.querySelectorAll(".task-view");

// Find the task board
const taskBoard = document.querySelector(".task-board");

// Run when a view button is clicked
viewButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        // Check which view was clicked
        const isList = button.dataset.view === "list";

        // Switch the board layout
        taskBoard.classList.toggle("list-view", isList);

        // Remove the highlight from both buttons
        viewButtons.forEach(function (item) {
            item.classList.remove("active-view");
        });

        // Highlight the selected button
        button.classList.add("active-view");

    });

});

// Fill the subject filter using saved subjects
taskSubjects.forEach(function (subject) {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    subjectFilter.appendChild(option);
});

// Refresh the board when a filter changes
subjectFilter.addEventListener("change", displayTasks);
priorityFilter.addEventListener("change", displayTasks);
dateSort.addEventListener("change", displayTasks);

// Find the Add task buttons in the columns
const columnAddButtons = document.querySelectorAll(".column-add");

// Connect each column button
columnAddButtons.forEach(function (button) {

    // Open the popup when clicked
    button.addEventListener("click", function () {

        // Read the column's status from HTML
        const status = button.dataset.status;

        // Open the form with that status
        openTaskForm(status);

    });

});

// Display today's date
const headerDate = document.getElementById("current-date");

headerDate.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
});

// Open and close the profile menu
const profileButton = document.getElementById("profile-button");
const profileMenu = document.getElementById("profile-menu");
const closeProfile = document.getElementById("close-profile");

profileButton.addEventListener("click", function () {
    profileMenu.hidden = !profileMenu.hidden;
    profileButton.setAttribute("aria-expanded", String(!profileMenu.hidden));
});

closeProfile.addEventListener("click", function () {
    profileMenu.hidden = true;
    profileButton.setAttribute("aria-expanded", "false");
});

// Find the search bar and results popup
const taskSearch = document.getElementById("planner-search");
const taskResults = document.getElementById("planner-search-results");

// Search saved tasks
taskSearch.addEventListener("input", function () {

    const query = taskSearch.value.trim().toLowerCase();

    // Clear old results
    taskResults.textContent = "";

    // Hide results when search is empty
    taskResults.hidden = query === "";

    if (!query) return;

    // Find matching tasks
    const matches = taskData.filter(function (task) {
        return task.title.toLowerCase().includes(query);
    });

    if (matches.length === 0) {
        taskResults.textContent = "No matching tasks.";
        return;
    }

    // Display matching tasks
    matches.forEach(function (task) {
        const item = document.createElement("div");
        item.className = "planner-search-item";
        item.textContent = task.title;
        taskResults.appendChild(item);
    });
});
// Find notification elements
const taskBell = document.getElementById("notification-button");
const taskPanel = document.getElementById("notification-panel");
const taskNotifications = document.getElementById("notification-list");

// Open or close notifications
taskBell.addEventListener("click", function () {

    taskPanel.hidden = !taskPanel.hidden;

    taskBell.setAttribute(
        "aria-expanded",
        String(!taskPanel.hidden)
    );

    // Clear previous notifications
    taskNotifications.textContent = "";

    // Find unfinished tasks
    const pending = taskData.filter(function (task) {
        return !task.completed;
    });

    if (pending.length === 0) {
        taskNotifications.textContent = "No pending tasks.";
        return;
    }

    // Display task deadlines
    pending.forEach(function (task) {
        const item = document.createElement("div");

        item.className = "notification-item";
        item.textContent = task.title + " · Due " + task.date;

        taskNotifications.appendChild(item);
    });
});

// Close header popups when clicking outside
document.addEventListener("click", function (event) {

    if (!event.target.closest(".planner-search")) {
        taskResults.hidden = true;
    }

    if (!event.target.closest(".notification-wrapper")) {
        taskPanel.hidden = true;
        taskBell.setAttribute("aria-expanded", "false");
    }

    if (!event.target.closest(".profile-wrapper")) {
        profileMenu.hidden = true;
        profileButton.setAttribute("aria-expanded", "false");
    }
});