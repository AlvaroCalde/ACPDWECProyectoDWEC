const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const counter = document.querySelector("#counter");
const submitButton = form.querySelector('button[type="submit"]');
const list = document.querySelector("#tasks");

function updateCounter() {
  counter.textContent = "Longitud: " + input.value.length;
  // Punto 3: deshabilita el botón si está vacío o solo tiene espacios
  submitButton.disabled = input.value.trim() === "";
}

function insertTask(text) {
  const task = document.createElement("li");
  task.textContent = text;
  list.append(task);
}

input.addEventListener("input", updateCounter);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (text === "") return;

  insertTask(text);
  input.value = "";
  updateCounter();
});

// Inicializa el contador y deshabilita el botón al cargar la página
updateCounter();