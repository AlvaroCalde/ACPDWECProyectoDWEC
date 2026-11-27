const aviso = document.getElementById("aviso");

function mostrarResultado(correcto){
    aviso.classList.remove("oculto");
    if(correcto){
        aviso.textContent="No hay error";
        aviso.classList.add("correcto");
        aviso.classList.remove("error");
    }else{
        aviso.textContent="Hay error"
        aviso.classList.add("error");
        aviso.classList.remove("correcto");
    }
}

mostrarResultado(true);
console.log('Tras true -> ¿correcto?:', aviso.classList.contains('correcto'), '| ¿error?:', aviso.classList.contains('error'));
console.log('Fondo calculado (true):', getComputedStyle(aviso).backgroundColor);

mostrarResultado(false);
console.log('Tras false -> ¿correcto?:', aviso.classList.contains('correcto'), '| ¿error?:', aviso.classList.contains('error'));
console.log('Fondo calculado (false):', getComputedStyle(aviso).backgroundColor);

mostrarResultado(false);
console.log('Tras false -> ¿correcto?:', aviso.classList.contains('correcto'), '| ¿error?:', aviso.classList.contains('error'));
console.log('Fondo calculado (false):', getComputedStyle(aviso).backgroundColor);



aviso.style.fontSize = '20px';
console.log('Tamaño de fuente calculado:', getComputedStyle(aviso).fontSize);