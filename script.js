
const form = document.getElementById("applicationForm");
const list = document.getElementById("applicationList");
const search = document.getElementById("search");
const filterStatus = document.getElementById("filterStatus");

let applications = JSON.parse(
  localStorage.getItem("applications") || "[]"
);

let editIndex = -1;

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
      " | " + app.date + " | " + app.status;

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.style.background = "#2457d6";

    editButton.onclick = () => {
      document.getElementById("company").value = app.company;
      document.getElementById("role").value = app.role;
      document.getElementById("date").value = app.date;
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
