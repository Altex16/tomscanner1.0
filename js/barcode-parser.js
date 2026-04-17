// js/barcode-parser.js
// Parser robusto per TomScanner

export function parseBarcode(raw) {
  if (!raw || typeof raw !== "string") return { success: false, reason: "empty" };

  let s = raw.toString().trim();

  // Normalizza tutti i separatori in "-"
  s = s.replace(/['/|_ ,;:.-]/g, '-');

  // Rimuove zeri inutili (es. 716346-08 → 716346-8)
  s = s.replace(/-0+/g, '-');

  const parts = s.split('-').filter(p => p.length > 0);

  // Cerca un codice di esattamente 6 cifre
  for (let part of parts) {
    if (/^\d{6}$/.test(part)) {
      // Prova a trovare il numero di collo
      let collarNum = null;
      const collarMatch = s.match(/-(\d{1,3})/);
      if (collarMatch) {
        collarNum = parseInt(collarMatch[1], 10);
      } else {
        // Fallback: ultime cifre come collo
        const lastMatch = s.match(/(\d{1,3})$/);
        if (lastMatch && lastMatch[1] !== part) {
          collarNum = parseInt(lastMatch[1], 10);
        }
      }

      return {
        success: true,
        orderNum: part,
        collarNum: collarNum,
        raw: raw
      };
    }
  }

  // Ultimo tentativo: estrae comunque le prime 6 cifre che trova
  const sixMatch = s.match(/(\d{6})/);
  if (sixMatch) {
    const orderNum = sixMatch[1];
    const collarMatch = s.match(/(\d{1,3})$/);
    const collarNum = collarMatch ? parseInt(collarMatch[1], 10) : null;

    return {
      success: true,
      orderNum: orderNum,
      collarNum: collarNum,
      raw: raw
    };
  }

  return { success: false, reason: "format_not_recognized", raw: raw };
}