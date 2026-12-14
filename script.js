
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

// Deadline Status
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

// Application Status Chart
function updateStatusChart() {
  const chart = document.getElementById("statusChart");

  const statuses = ["Applied", "Selected", "Rejected"];

  chart.innerHTML = "";

  statuses.forEach(status => {

    const count = applications.filter(
      app => (app.status || "Applied") === status
    ).length;

    const percentage = applications.length
      ? (count / applications.length) * 100
      : 0;

    const row = document.createElement("div");
    row.className = "chart-row";

    const label = document.createElement("p");
    label.textContent = `${status}: ${count}`;

    const track = document.createElement("div");
    track.className = "chart-track";

    const bar = document.createElement("div");
    bar.className = "chart-bar " + status.toLowerCase();

    bar.style.width = percentage + "%";

    track.appendChild(bar);

    row.append(label, track);

    chart.appendChild(row);
  });
}

// Display Applications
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

    // Company and Status
    const top = document.createElement("div");
    top.className = "application-top";

    const companyName = document.createElement("h3");
    companyName.textContent = company;

    const statusBadge = document.createElement("span");

    statusBadge.className =
      "status-badge " + status.toLowerCase();

    statusBadge.textContent = status;

    top.append(companyName, statusBadge);

    // Job Role
    const roleTitle = document.createElement("h2");
    roleTitle.className = "application-role";
    roleTitle.textContent = role;

    // Application Date
    const dateInfo = document.createElement("p");

    dateInfo.className = "application-meta";

    dateInfo.textContent =
      "Applied: " + (app.date || "Not set");

    // Deadline
    const deadlineInfo = document.createElement("p");

    deadlineInfo.className = "application-meta";

    deadlineInfo.textContent =
      "Deadline: " + (app.deadline || "Not set");

    // Deadline Badge
    const deadlineBadge = document.createElement("span");

    deadlineBadge.className =
      "deadline-badge " +
      deadlineStatus.toLowerCase().replace(/ /g, "-");

    deadlineBadge.textContent = deadlineStatus;

    // Edit Button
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

    // Delete Button
    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-btn";

    deleteButton.onclick = () => {

      applications.splice(index, 1);

      saveApplications();
    };

    // Action Buttons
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

  // Dashboard Counters
  document.getElementById("total").textContent =
    applications.length;

  document.getElementById("selected").textContent =
    applications.filter(
      app => app.status === "Selected"
    ).length;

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

  // Update Chart
  updateStatusChart();
}

// Save Applications
function saveApplications() {

  localStorage.setItem(
    "applications",
    JSON.stringify(applications)
  );

  displayApplications();
}

// CSV Export
function exportApplicationsCSV() {

  const headers = [
    "Company",
    "Role",
    "Application Date",
    "Deadline",
    "Status",
    "Deadline Status"
  ];

  const rows = applications.map(app => [

    app.company,
    app.role,
    app.date,
    app.deadline,
    app.status || "Applied",
    getDeadlineStatus(app.deadline)

  ]);

  const csv = [headers, ...rows]

    .map(row =>
      row.map(value =>
        `"${String(value ?? "").replace(/"/g, '""')}"`
      ).join(",")
    )

    .join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "my-applications.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Add / Edit Application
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

    form.querySelector('button[type="submit"]').textContent =
      "Add Application";
  }

  saveApplications();

  form.reset();
});

// Search
search.addEventListener("input", displayApplications);

// Filter
filterStatus.addEventListener("change", displayApplications);

// CSV Download Button
document.getElementById("exportCSV")
  .addEventListener("click", exportApplicationsCSV);

// Initial Display
displayApplications();
