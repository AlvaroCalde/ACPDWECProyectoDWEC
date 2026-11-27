const prob=document.createElement("li");
const pend=document.getElementById("pendientes");
const leer=document.getElementById("leer");

prob.textContent="Probar el código";
pend.before(prob);

leer.remove();


