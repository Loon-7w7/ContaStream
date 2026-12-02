/* Convierte el texto de una factura (plantilla ya llena) en un formulario: secciones con campos.
   Lógica pura. Así el formulario sigue cualquier plantilla que el usuario edite, sin una estructura aparte. */

export type CampoFactura = {
  etiqueta: string;
  valor: string; // vacío si el campo va sin llenar
  aviso?: string; // ⚠ que acompaña al campo
};

export type LineaFactura =
  | { tipo: "campo"; campo: CampoFactura }
  | { tipo: "casilla"; texto: string; marcada: boolean; nota?: string }
  | { tipo: "aviso"; texto: string }
  | { tipo: "nota"; texto: string };

export type SeccionFactura = { numero: string; titulo: string; pista?: string; lineas: LineaFactura[] };

export type FormularioFactura = { titulo: string; subtitulo: string[]; secciones: SeccionFactura[] };

const REGLA = /^[\s═─=-]{6,}$/;
const SECCION = /^\s*(\d+)\)\s+(.*?)\s*$/;
const CAMPO = /^\s+([^:☐☑⚠]{2,40}):(?:\s+|$)(.*)$/;
const CASILLA = /^\s{0,6}([☐☑])\s*(.*?)\s*$/;
const VACIO = /^\(vac[ií]o\)$/i;

/** Separa "valor ⚠ aviso". Un "⚠ [dato]" al inicio es el valor mismo: queda visible y resaltado. */
function partir(texto: string): { valor: string; aviso?: string } {
  const i = texto.indexOf("⚠");
  if (i === -1) return { valor: texto.trim() };
  const antes = texto.slice(0, i).trim();
  const despues = texto.slice(i + 1).trim();
  return antes ? { valor: antes, aviso: despues } : { valor: despues, aviso: "Llénalo tú" };
}

export function formularioDeTexto(texto: string): FormularioFactura {
  const f: FormularioFactura = { titulo: "", subtitulo: [], secciones: [] };
  let seccion: SeccionFactura | null = null;
  let ultimo: LineaFactura | null = null;

  for (const cruda of texto.replace(/\r\n/g, "\n").split("\n")) {
    if (!cruda.trim() || REGLA.test(cruda)) {
      // Una línea en blanco corta la continuación; una regla no.
      if (!cruda.trim()) ultimo = null;
      continue;
    }
    const s = SECCION.exec(cruda);
    if (s) {
      const pista = /\(([^)]*)\)\s*$/.exec(s[2]);
      seccion = { numero: s[1], titulo: (pista ? s[2].slice(0, pista.index) : s[2]).trim(), pista: pista?.[1], lineas: [] };
      f.secciones.push(seccion);
      ultimo = null;
      continue;
    }
    if (!seccion) {
      // Encabezado antes del apartado 1: la primera línea es el título.
      if (!f.titulo) f.titulo = cruda.trim();
      else f.subtitulo.push(cruda.trim());
      continue;
    }

    const cas = CASILLA.exec(cruda);
    const campo = cas ? null : CAMPO.exec(cruda);
    let linea: LineaFactura;
    if (campo) {
      const { valor, aviso } = partir(campo[2]);
      linea = { tipo: "campo", campo: { etiqueta: campo[1].trim(), valor: VACIO.test(valor) ? "" : valor, aviso } };
    } else if (cas) {
      const [texto1, nota] = cas[2].split(/\s*←\s*/);
      linea = { tipo: "casilla", texto: texto1, marcada: cas[1] === "☑", nota };
    } else if (/^\s*⚠/.test(cruda)) {
      // Aviso suelto: si sigue a un campo, es de ese campo.
      const aviso = cruda.replace(/^\s*⚠\s*/, "").trim();
      if (ultimo?.tipo === "campo" && !ultimo.campo.aviso) ultimo.campo.aviso = aviso;
      else seccion.lineas.push({ tipo: "aviso", texto: aviso });
      continue;
    } else if (ultimo?.tipo === "campo" && /^\s{12,}\S/.test(cruda)) {
      // Renglón de continuación de un valor largo.
      const { valor, aviso } = partir(cruda.trim());
      ultimo.campo.valor = (ultimo.campo.valor + " " + valor).trim();
      if (aviso) ultimo.campo.aviso = aviso;
      continue;
    } else if (ultimo?.tipo === "nota" && /^\s*\+/.test(cruda)) {
      ultimo.texto += "\n" + cruda.trim();
      continue;
    } else {
      linea = { tipo: "nota", texto: cruda.replace(/^[\s─]+|[\s─]+$/g, "") };
    }
    seccion.lineas.push(linea);
    ultimo = linea;
  }
  return f;
}
