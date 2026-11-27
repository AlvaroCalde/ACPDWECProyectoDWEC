const img= document.getElementById("foto");
const destino=document.getElementById("destino");
const reserva = document.getElementById("reserva");
const informacion= document.getElementById("informacion");

img.setAttribute("src","img/playa.jfif");
informacion.href = '/playa';
informacion.removeAttribute('title');

const precio= Number(destino.dataset.precio);
console.log("Coste para dos personas: "+ precio*2);

destino.dataset.tipoDestino = 'playa';

reserva.disabled=false;

console.log('¿Existe title?:', informacion.hasAttribute('title')); // false
console.log('Tipo de destino:', destino.dataset.tipoDestino);      // "playa"