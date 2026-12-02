import { AlertTriangle, CheckSquare, Square } from "lucide-react";
import { formularioDeTexto } from "@/lib/factura-form";
import { BotonCopiar } from "./copiar";

/** La factura como formulario: una tarjeta por apartado del portal, cada dato con su botón de copiar. */
export function FormularioFactura({ texto }: { texto: string }) {
  const f = formularioDeTexto(texto);

  // Si el texto no tiene apartados numerados (plantilla libre), se enseña tal cual.
  if (f.secciones.length === 0) return <pre className="factura-texto">{texto}</pre>;

  return (
    <div className="factura-form">
      {(f.titulo || f.subtitulo.length > 0) && (
        <header className="ff-cabecera">
          {f.titulo && <strong>{f.titulo}</strong>}
          {f.subtitulo.map((l) => (
            <span key={l} className="muted">
              {l}
            </span>
          ))}
        </header>
      )}
      {f.secciones.map((s) => (
        <fieldset key={s.numero} className="ff-seccion">
          <legend>
            <span className="ff-num">{s.numero}</span> {s.titulo}
            {s.pista && <span className="ff-pista"> · {s.pista}</span>}
          </legend>
          {s.lineas.map((l, i) => {
            if (l.tipo === "campo") {
              const c = l.campo;
              return (
                <div key={i} className="ff-fila">
                  <span className="ff-etiqueta">{c.etiqueta}</span>
                  <span className={c.valor ? "ff-valor" : "ff-valor ff-vacio"}>
                    {c.valor || "vacío"}
                    {c.aviso && (
                      <span className="ff-aviso">
                        <AlertTriangle aria-hidden="true" /> {c.aviso}
                      </span>
                    )}
                  </span>
                  {c.valor ? <BotonCopiar texto={c.valor} compacto etiqueta={c.etiqueta} className="small ff-copiar" /> : <span />}
                </div>
              );
            }
            if (l.tipo === "casilla") {
              return (
                <div key={i} className="ff-casilla">
                  {l.marcada ? <CheckSquare aria-label="marcada" /> : <Square aria-label="sin marcar" />}
                  <span>
                    {l.texto}
                    {l.nota && <span className="ff-nota"> ← {l.nota}</span>}
                  </span>
                </div>
              );
            }
            if (l.tipo === "aviso") {
              return (
                <p key={i} className="ff-aviso ff-aviso-suelto">
                  <AlertTriangle aria-hidden="true" /> {l.texto}
                </p>
              );
            }
            return (
              <p key={i} className="ff-texto">
                {l.texto}
              </p>
            );
          })}
        </fieldset>
      ))}
    </div>
  );
}
