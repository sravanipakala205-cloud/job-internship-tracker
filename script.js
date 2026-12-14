
const form = document.getElementById("applicationForm");
const list = document.getElementById("applicationList");
const search = document.getElementById("search");
const filterStatus = document.getElementById("filterStatus");

let applications = [];

try {
  applications = JSON.parse(
    localStorage.getItem("applications") || "[]"
  );

  if (!Array.isArray(applications)) {
    applications = [];
  }
} catch (error) {
  console.error("Could not read saved applications:", error);
}

let editIndex = -1;

function getDeadlineStatus(deadline) {
  if (!deadline) return "No deadline";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(deadline + "T00:00:00");
  const difference = Math.round(
    (dueDate - today) / 86400000
  );

  if (difference < 0) return "Overdue";
  if (difference === 0) return "Due Today";
  if (difference <= 7) return "Due Soon";

  return "Upcoming";
}

function displayApplications() {
  list.innerHTML = "";

  const query = search.value.toLowerCase();
  const filter = filterStatus.value;

  applications.forEach((app, index) => {
    const company = String(app.company || "");
    const role = String(app.role || "");
    const status = app.status || "Applied";
    const deadlineStatus = getDeadlineStatus(app.deadline);

    const matchesSearch =
      company.toLowerCase().includes(query) ||
      role.toLowerCase().includes(query);

    const matchesFilter =
      filter === "All" || status === filter;

    if (!matchesSearch || !matchesFilter) return;

    const item = document.createElement("div");
    item.className = "application";

    // Company and status
    const top = document.createElement("div");
    top.className = "application-top";

    const companyName = document.createElement("h3");
    companyName.textContent = company;

    const statusBadge = document.createElement("span");
    statusBadge.className =
      "status-badge " + status.toLowerCase();
    statusBadge.textContent = status;

    top.append(companyName, statusBadge);

    // Job role
    const roleTitle = document.createElement("h2");
    roleTitle.className = "application-role";
    roleTitle.textContent = role;

    // Application date
    const dateInfo = document.createElement("p");
    dateInfo.className = "application-meta";
    dateInfo.textContent =
      "Applied: " + (app.date || "Not set");

    // Deadline
    const deadlineInfo = document.createElement("p");
    deadlineInfo.className = "application-meta";
    deadlineInfo.textContent =
      "Deadline: " + (app.deadline || "Not set");

    // Deadline badge
    const deadlineBadge = document.createElement("span");
    deadlineBadge.className =
      "deadline-badge " +
      deadlineStatus.toLowerCase().replace(/ /g, "-");
    deadlineBadge.textContent = deadlineStatus;

    // Edit button
    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.className = "edit-btn";

    editButton.onclick = () => {
      document.getElementById("company").value = company;
      document.getElementById("role").value = role;
      document.getElementById("date").value = app.date || "";
      document.getElementById("deadline").value =
        app.deadline || "";
      document.getElementById("status").value = status;

      editIndex = index;
      form.scrollIntoView({ behavior: "smooth" });
    };

    // Delete button
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-btn";

    deleteButton.onclick = () => {
      applications.splice(index, 1);
      saveApplications();
    };

    const actions = document.createElement("div");
    actions.className = "application-actions";
    actions.append(editButton, deleteButton);

    item.append(
      top,
      roleTitle,
      dateInfo,
      deadlineInfo,
      deadlineBadge,
      actions
    );

    list.appendChild(item);
  });

  document.getElementById("total").textContent =
    applications.length;

  document.getElementById("selected").textContent =
    applications.filter(app => app.status === "Selected").length;

  document.getElementById("dueSoon").textContent =
    applications.filter(app =>
      ["Due Soon", "Due Today"].includes(
        getDeadlineStatus(app.deadline)
      )
    ).length;

  document.getElementById("overdue").textContent =
    applications.filter(app =>
      getDeadlineStatus(app.deadline) === "Overdue"
    ).length;
}

function saveApplications() {
  localStorage.setItem(
    "applications",
    JSON.stringify(applications)
  );

  displayApplications();
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const application = {
    company: document.getElementById("company").value.trim(),
    role: document.getElementById("role").value.trim(),
    date: document.getElementById("date").value,
    deadline: document.getElementById("deadline").value,
    status: document.getElementById("status").value
  };

  if (editIndex === -1) {
    applications.push(application);
  } else {
    applications[editIndex] = application;
    editIndex = -1;
  }

  saveApplications();
  form.reset();
});

search.addEventListener("input", displayApplications);
filterStatus.addEventListener("change", displayApplications);

displayApplications();
