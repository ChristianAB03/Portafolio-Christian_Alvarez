// ============================================================
//  Geometría oficial del monograma CA.
//
//  El archivo `public/brand/ca-monogram.svg` sigue siendo la ÚNICA fuente de
//  verdad: aquí no se copia ni un número. Se importa crudo en build y se
//  extraen el viewBox y los dos trazados, de modo que cualquier cambio en el
//  archivo llega solo. La geometría no se toca (ver brand-source/).
//
//  Antes el símbolo se pintaba con <use href="/brand/ca-monogram.svg#ca">, una
//  referencia EXTERNA. Eso tenía dos consecuencias: WebKit no la resuelve (el
//  símbolo no aparece en Safari) y el contenido referenciado queda fuera del
//  DOM, así que ninguna parte del logo se puede recorrer, enfocar, recortar ni
//  animar por separado. Al traer los trazados al documento desaparecen las dos.
// ============================================================
import source from "../../public/brand/ca-monogram.svg?raw";

const viewBoxMatch = source.match(/viewBox="([^"]+)"/);
const pathData = [...source.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);

if (!viewBoxMatch || pathData.length !== 2) {
  throw new Error(
    `ca-monogram.svg: se esperaban un viewBox y 2 trazados, se encontraron ${pathData.length}. ` +
      "Si el archivo oficial cambió de estructura, actualiza src/brand/monogram.js."
  );
}

export const VIEW_BOX = viewBoxMatch[1];

const [, , w, h] = VIEW_BOX.split(/\s+/).map(Number);
export const RATIO = w / h;

// Los dos trazados cerrados del símbolo, en el orden del archivo. Sus rellenos
// no se solapan en ningún punto, así que son dos regiones independientes.
// Los ids permiten dirigirse a cada uno desde CSS o desde un <clipPath>.
export const PATHS = [
  { id: "ca-c", d: pathData[0] },
  { id: "ca-a", d: pathData[1] },
];

// Id del grupo que el sprite deja en el documento; <use href="#ca"> lo referencia.
export const SPRITE_ID = "ca";
