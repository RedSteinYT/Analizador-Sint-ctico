// DICCIONARIOS
const palabrasClave = {
    "si": "I", "sino": "S", "finsi": "I_END",
    "mientras": "M", "finmientras": "M_END"
};
const tipoToNombre = {
    "I": "bloque SI", "M": "bloque MIENTRAS", "S": "SINO"
};

// CLASE PILA
class Pila {
    constructor() { this.items = []; }
    push(elemento) { this.items.push(elemento); }
    pop() { return this.items.pop(); }
    peek() { return this.items[this.items.length - 1]; }
    isEmpty() { return this.items.length === 0; }
    print() { return "[" + this.items.join(", ") + "]"; }
}

// FUNCIÓN ANALIZAR
function analizar() {
    const input = document.getElementById('codeInput').value;
    const tabla = document.querySelector('#traceTable tbody');
    const resultadoDiv = document.getElementById('finalResult');

    tabla.innerHTML = "";
    resultadoDiv.style.display = 'none';
    resultadoDiv.className = 'result-box';

    // Scanner simple
    let textoLimpio = input.toLowerCase().replace(/[^a-zñ0-9]/g, " ");
    let palabrasSucias = textoLimpio.split(" ");
    const tokens = palabrasSucias.filter(palabra => palabrasClave.hasOwnProperty(palabra));

    if (tokens.length === 0) {
        resultadoDiv.innerText = "No se encontraron palabras clave.";
        resultadoDiv.className = "result-box error";
        resultadoDiv.style.display = "block";
        return;
    }

    const QF = 100; const QE = -1;
    let q = 0; let pila = new Pila(); let i = 0; let paso = 1;
    let token = tokens[0];

    while (q !== QF && q !== QE) {
        let accion = "-";
        let tokenVisual = token || "EOF";
        let tipo = token ? palabrasClave[token] : null;

        switch (q) {
            case 0:
                if (i >= tokens.length) {
                    if (pila.isEmpty()) { q = QF; accion = "Fin Cadena + Pila Vacía -> ACEPTAR"; }
                    else { q = QE; let pendiente = pila.peek(); accion = "Error: Faltó cerrar un " + (tipoToNombre[pendiente] || pendiente); }
                }
                else if (tipo === 'I') { pila.push('I'); accion = "Push('I')"; i++; token = tokens[i]; }
                else if (tipo === 'M') { pila.push('M'); accion = "Push('M')"; i++; token = tokens[i]; }
                else if (tipo === 'I_END') {
                    if (!pila.isEmpty() && pila.peek() === 'I') { pila.pop(); accion = "Pop('I')"; i++; token = tokens[i]; }
                    else { q = QE; let esperado = (!pila.isEmpty() && pila.peek() === 'M') ? "finmientras" : "nada"; accion = "Error: Encontré '" + token + "' pero esperaba " + esperado; }
                }
                else if (tipo === 'M_END') {
                    if (!pila.isEmpty() && pila.peek() === 'M') { pila.pop(); accion = "Pop('M')"; i++; token = tokens[i]; }
                    else { q = QE; let esperado = (!pila.isEmpty() && pila.peek() === 'I') ? "finsi" : "nada"; accion = "Error: Encontré '" + token + "' pero esperaba " + esperado; }
                }
                else if (tipo === 'S') {
                    if (!pila.isEmpty() && pila.peek() === 'I') { accion = "Verificar('I')"; i++; token = tokens[i]; }
                    else { q = QE; accion = "Error: '" + token + "' fuera de un bloque SI"; }
                }
                break;
        }

        // Fila simple y limpia
        const fila = `
            <tr style="${q === QE ? 'background-color:#fff3f3; color:#d32f2f' : ''}">
                <td>${paso++}</td>
                <td><strong>${tokenVisual}</strong></td>
                <td>${accion}</td>
                <td style="font-weight:bold; color:#7f00b2">${pila.print()}</td>
            </tr>
        `;
        tabla.innerHTML += fila;
    }

    if (q === QF) {
        resultadoDiv.innerHTML = "CADENA ACEPTADA";
        resultadoDiv.className = "result-box success";
    } else {
        resultadoDiv.innerHTML = "CADENA RECHAZADA";
        resultadoDiv.className = "result-box error";
    }
    resultadoDiv.style.display = 'block';
}

function limpiar() {
    document.getElementById('codeInput').value = "";
    document.querySelector('#traceTable tbody').innerHTML = `<tr><td colspan="4" class="empty-msg">Esperando código...</td></tr>`;
    document.getElementById('finalResult').style.display = 'none';
}

const modal = document.getElementById("mathModal");
function abrirModal() { modal.style.display = "block"; }
function cerrarModal() { modal.style.display = "none"; }
window.onclick = function(event) { if (event.target == modal) cerrarModal(); }