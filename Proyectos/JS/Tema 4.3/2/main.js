const panel = document.querySelector("#panel");
const label = document.querySelector("#label");
const button = label.querySelector("button");

panel.addEventListener("click", () => {
 console.log("1. Captura");
}, { capture: true });

label.addEventListener("click", () => {
 console.log("2. Destino");
});

panel.addEventListener("click", () => {
 console.log("3. Burbujeo");
});

panel.addEventListener("click", (event) => {
 console.log(event.target.tagName); // SPAN
 console.log(event.currentTarget.id); // panel
});

button.addEventListener("click", (event) => {
 event.stopPropagation();
});
