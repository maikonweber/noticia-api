const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00A0",
  iexcl: "\u00A1",
  cent: "\u00A2",
  pound: "\u00A3",
  yen: "\u00A5",
  sect: "\u00A7",
  copy: "\u00A9",
  reg: "\u00AE",
  deg: "\u00B0",
  plusmn: "\u00B1",
  acute: "\u00B4",
  para: "\u00B6",
  middot: "\u00B7",
  raquo: "\u00BB",
  laquo: "\u00AB",
  ndash: "\u2013",
  mdash: "\u2014",
  lsquo: "\u2018",
  rsquo: "\u2019",
  sbquo: "\u201A",
  ldquo: "\u201C",
  rdquo: "\u201D",
  bdquo: "\u201E",
  euro: "\u20AC",
  hellip: "\u2026",
  bull: "\u2022",
  trade: "\u2122",
  aacute: "\u00E1",
  Aacute: "\u00C1",
  agrave: "\u00E0",
  Agrave: "\u00C0",
  acirc: "\u00E2",
  Acirc: "\u00C2",
  atilde: "\u00E3",
  Atilde: "\u00C3",
  auml: "\u00E4",
  Auml: "\u00C4",
  aring: "\u00E5",
  Aring: "\u00C5",
  aelig: "\u00E6",
  AElig: "\u00C6",
  ccedil: "\u00E7",
  Ccedil: "\u00C7",
  eacute: "\u00E9",
  Eacute: "\u00C9",
  egrave: "\u00E8",
  Egrave: "\u00C8",
  ecirc: "\u00EA",
  Ecirc: "\u00CA",
  euml: "\u00EB",
  Euml: "\u00CB",
  iacute: "\u00ED",
  Iacute: "\u00CD",
  igrave: "\u00EC",
  Igrave: "\u00CC",
  icirc: "\u00EE",
  Icirc: "\u00CE",
  iuml: "\u00EF",
  Iuml: "\u00CF",
  ntilde: "\u00F1",
  Ntilde: "\u00D1",
  oacute: "\u00F3",
  Oacute: "\u00D3",
  ograve: "\u00F2",
  Ograve: "\u00D2",
  ocirc: "\u00F4",
  Ocirc: "\u00D4",
  otilde: "\u00F5",
  Otilde: "\u00D5",
  ouml: "\u00F6",
  Ouml: "\u00D6",
  uacute: "\u00FA",
  Uacute: "\u00DA",
  ugrave: "\u00F9",
  Ugrave: "\u00D9",
  ucirc: "\u00FB",
  Ucirc: "\u00DB",
  uuml: "\u00FC",
  Uuml: "\u00DC",
  yacute: "\u00FD",
  Yacute: "\u00DD",
  szlig: "\u00DF",
};

const ENTITY_RE = /&(?:#x[0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]+);/g;

function decodeOnce(text: string): string {
  return text.replace(ENTITY_RE, (entity) => {
    const inner = entity.slice(1, -1);
    if (inner.startsWith("#")) {
      const code =
        inner[1] === "x" || inner[1] === "X"
          ? Number.parseInt(inner.slice(2), 16)
          : Number.parseInt(inner.slice(1), 10);
      if (!Number.isInteger(code) || code < 0 || code > 0x10ffff) return entity;
      if (code === 0 || (code >= 0xd800 && code <= 0xdfff)) return entity;
      try {
        return String.fromCodePoint(code);
      } catch {
        return entity;
      }
    }
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, inner)
      ? NAMED_ENTITIES[inner]
      : entity;
  });
}

export function decodeHtmlEntities(value: string): string {
  let text = value;
  for (let i = 0; i < 5; i += 1) {
    const next = decodeOnce(text);
    if (next === text) break;
    text = next;
  }
  return text;
}

/** Texto de notícia para exibição: entidades decodificadas, sem tags, espaços normalizados. */
export function sanitizePlainText(value: string | null | undefined): string {
  if (value == null) return "";
  let text = decodeHtmlEntities(String(value));
  text = text.replace(/<\/?[^>]+>/g, " ");
  text = text.replace(/\u00A0/g, " ").replace(/\s+/g, " ").trim();
  return text;
}
