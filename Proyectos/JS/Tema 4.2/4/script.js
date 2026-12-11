const enlace = document.querySelector("a.destacado");
const li = enlace.parentElement;

console.log(li);
console.log(enlace.closest("section"));
console.log(li.previousElementSibling.textContent.trim());
console.log(li.nextElementSibling.textContent.trim());
console.log(li.matches(".actual"));
console.log(li.parentElement.children);
console.log(li.parentElement.childNodes);
console.log(li.parentElement.firstElementChild.previousElementSibling);
