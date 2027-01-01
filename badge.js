// Update the sidebar task badge
function updateTaskBadge() {

    // Load saved tasks
    const tasks = JSON.parse(
        localStorage.getItem("assignments") || "[]"
    );

    // Count unfinished tasks
    const unfinished = tasks.filter(function (task) {
        return !task.completed;
    });

    // Find the sidebar badge
    const badge = document.querySelector(".task-badge");

    // Display the count
    if (badge) {
        badge.textContent = unfinished.length;
    }
}

// Update when the page opens
updateTaskBadge();

// Update when another tab changes the saved tasks
window.addEventListener("storage", updateTaskBadge);