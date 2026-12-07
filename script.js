
const form = document.getElementById("applicationForm");
const list = document.getElementById("applicationList");
const search = document.getElementById("search");

let applications = JSON.parse(
  localStorage.getItem("applications") || "[]"
);

function displayApplications() {
  list.innerHTML = "";

  const query = search.value.toLowerCase();

  const filtered = applications.filter(app =>
    app.company.toLowerCase().includes(query) ||
    app.role.toLowerCase().includes(query)
  );

  filtered.forEach((app, index) => {
    const item = document.createElement("div");
    item.className = "application";

    const details = document.createElement("p");
    details.textContent =
      app.company + " - " + app.role +
      " | " + app.date + " | " + app.status;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      applications.splice(index, 1);
      saveApplications();
    });

    item.append(details, deleteButton);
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

  applications.push({
    company: document.getElementById("company").value,
    role: document.getElementById("role").value,
    date: document.getElementById("date").value,
    status: document.getElementById("status").value
  });

  saveApplications();
  form.reset();
});

search.addEventListener("input", displayApplications);

displayApplications();
