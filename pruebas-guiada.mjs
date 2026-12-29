// Pruebas de la primera partida guiada (src/js/guiada.js):
// lógica de pasos, marca de «ya vista» y claves de idioma.
// Se ejecuta con: node pruebas-guiada.mjs
import assert from "node:assert/strict";
import {
  CLAVE_GUIA_VISTA,
  PASOS_GUIADA,
  crearRecorrido,
  debeMostrarGuiada,
  guardarMarca,
  iniciarGuiada,
  leerMarca,
} from "./src/js/guiada.js";
import es from "./src/idiomas/es.js";
import en from "./src/idiomas/en.js";

let hechas = 0;
function prueba(nombre, fn) {
  fn();
  hechas += 1;
  console.log("ok -", nombre);
}

prueba("hay 6 pasos con título y texto", () => {
  assert.equal(PASOS_GUIADA.length, 6);
  for (const paso of PASOS_GUIADA) {
    assert.match(paso.titulo, /^guiada\.paso\dTitulo$/);
    assert.match(paso.texto, /^guiada\.paso\dTexto$/);
  }
});

prueba("el recorrido avanza, retrocede y termina en el último", () => {
  const r = crearRecorrido();
  assert.equal(r.indice, 0);
  assert.ok(r.esPrimero());
  assert.equal(r.anterior(), false);
  for (let i = 1; i < 6; i += 1) {
    assert.equal(r.siguiente(), true);
    assert.equal(r.indice, i);
  }
  assert.ok(r.esUltimo());
  assert.equal(r.siguiente(), false);
  assert.ok(r.cerrado);
  assert.equal(r.anterior(), false);
});

prueba("saltar cierra desde cualquier paso", () => {
  for (const destino of [0, 2, 5]) {
    const r = crearRecorrido();
    for (let i = 0; i < destino; i += 1) r.siguiente();
    r.saltar();
    assert.ok(r.cerrado);
    assert.equal(r.siguiente(), false);
  }
});

prueba("solo se enseña sola la primera vez y sin partida guardada", () => {
  assert.equal(debeMostrarGuiada({ vista: false, hayPartidaGuardada: false }), true);
  assert.equal(debeMostrarGuiada({ vista: true, hayPartidaGuardada: false }), false);
  assert.equal(debeMostrarGuiada({ vista: false, hayPartidaGuardada: true }), false);
  assert.equal(debeMostrarGuiada({ vista: true, hayPartidaGuardada: true }), false);
  assert.equal(debeMostrarGuiada(), true);
});

function almacenFalso() {
  const datos = new Map();
  return {
    getItem: (k) => (datos.has(k) ? datos.get(k) : null),
    setItem: (k, v) => datos.set(k, String(v)),
    datos,
  };
}

prueba("la marca se guarda y se lee", () => {
  const almacen = almacenFalso();
  assert.equal(leerMarca(almacen), false);
  assert.equal(guardarMarca(almacen), true);
  assert.equal(almacen.datos.get(CLAVE_GUIA_VISTA), "1");
  assert.equal(leerMarca(almacen), true);
});

prueba("un almacenamiento que lanza no rompe nada", () => {
  const roto = {
    getItem() {
      throw new Error("bloqueado");
    },
    setItem() {
      throw new Error("bloqueado");
    },
  };
  assert.equal(leerMarca(roto), false);
  assert.equal(guardarMarca(roto), false);
  assert.equal(leerMarca(null), false);
  assert.equal(guardarMarca(null), false);
});

prueba("sin navegador, mostrarSiToca no rompe ni marca de más", () => {
  const almacen = almacenFalso();
  const guiada = iniciarGuiada({
    t: (clave) => clave,
    storage: almacen,
    hayPartidaGuardada: () => true,
  });
  // Con partida guardada no sale y la marca queda puesta.
  assert.equal(guiada.mostrarSiToca(), false);
  assert.equal(leerMarca(almacen), true);
  assert.equal(guiada.estaAbierta(), false);
  guiada.refrescar();
  guiada.cerrar();
});

prueba("todas las claves guiada.* están en español e inglés", () => {
  const claves = [
    "guiada.titulo",
    "guiada.contador",
    "guiada.anterior",
    "guiada.siguiente",
    "guiada.saltar",
    "guiada.empezar",
    "guiada.verDeNuevo",
    ...PASOS_GUIADA.flatMap((paso) => [paso.titulo, paso.texto]),
  ];
  for (const clave of claves) {
    assert.equal(typeof es.textos[clave], "string", `falta ${clave} en es`);
    assert.ok(es.textos[clave].length > 0, `vacía ${clave} en es`);
    assert.equal(typeof en.textos[clave], "string", `falta ${clave} en en`);
    assert.ok(en.textos[clave].length > 0, `vacía ${clave} en en`);
  }
  // Huecos idénticos en los dos idiomas.
  const huecos = (texto) => [...texto.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const clave of claves) {
    assert.deepEqual(huecos(en.textos[clave]), huecos(es.textos[clave]), clave);
  }
  assert.deepEqual(huecos(es.textos["guiada.contador"]), ["actual", "total"]);
  assert.deepEqual(huecos(es.textos["guiada.paso6Texto"]), ["meta"]);
});

console.log(`\n${hechas} pruebas de la guía, todas bien.`);
