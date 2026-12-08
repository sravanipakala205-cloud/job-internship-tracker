
const form = document.getElementById("applicationForm");
const list = document.getElementById("applicationList");
const search = document.getElementById("search");
const filterStatus = document.getElementById("filterStatus");

let applications = JSON.parse(
  localStorage.getItem("applications") || "[]"
);

let editIndex = -1;

function getDeadlineStatus(deadline) {
  if (!deadline) return "No deadline";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(deadline + "T00:00:00");
  const difference = Math.ceil(
    (dueDate - today) / (1000 * 60 * 60 * 24)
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
    const matchesSearch =
      app.company.toLowerCase().includes(query) ||
      app.role.toLowerCase().includes(query);

    const matchesFilter =
      filter === "All" || app.status === filter;

    if (!matchesSearch || !matchesFilter) return;

    const item = document.createElement("div");
    item.className = "application";

    const details = document.createElement("p");
    details.textContent =
      app.company + " - " + app.role +
      " | Applied: " + app.date +
      " | Status: " + app.status +
      " | Deadline: " + (app.deadline || "Not set") +
      " | " + getDeadlineStatus(app.deadline);

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.style.background = "#2457d6";

    editButton.onclick = () => {
      document.getElementById("company").value = app.company;
      document.getElementById("role").value = app.role;
      document.getElementById("date").value = app.date;
      document.getElementById("deadline").value =
        app.deadline || "";
      document.getElementById("status").value = app.status;

      editIndex = index;
      form.scrollIntoView({ behavior: "smooth" });
    };

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";

    deleteButton.onclick = () => {
      applications.splice(index, 1);
      saveApplications();
    };

    item.append(details, editButton, deleteButton);
    list.appendChild(item);
  });

  document.getElementById("total").textContent =
  applications.length;

document.getElementById("selected").textContent =
  applications.filter(app => app.status === "Selected").length;

document.getElementById("dueSoon").textContent =
  applications.filter(app =>
    getDeadlineStatus(app.deadline) === "Due Soon" ||
    getDeadlineStatus(app.deadline) === "Due Today"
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
    company: document.getElementById("company").value,
    role: document.getElementById("role").value,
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
