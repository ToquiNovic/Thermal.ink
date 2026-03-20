// src/i18n/dictionaries.ts
export const dictionaries = {
  es: {
    title: "Thermal.ink",
    subtitle: "Conectando el mundo físico",
    tools: "Elementos",
    header: "Título",
    text: "Texto Normal",
    separator: "Separador",
    qr: "Código QR",
    print: "IMPRIMIR DISEÑO",
    preview: "Vista Previa de Ticket",
    empty: "Agrega elementos para comenzar el diseño",
    status: {
      ready: "Listo",
      connecting: "Conectando...",
      coding: "Codificando...",
      printing: "Imprimiendo...",
      success: "¡Éxito!",
      error_name: "Error: Nombre requerido",
      error_range: "Error: Acerque la impresora",
    },
  },
  en: {
    title: "Thermal.ink",
    subtitle: "Connecting the physical world",
    tools: "Elements",
    header: "Header",
    text: "Normal Text",
    separator: "Separator",
    qr: "QR Code",
    print: "PRINT DESIGN",
    preview: "Ticket Preview",
    empty: "Add elements to start designing",
    status: {
      ready: "Ready",
      connecting: "Connecting...",
      coding: "Encoding...",
      printing: "Printing...",
      success: "Success!",
      error_name: "Error: Name required",
      error_range: "Error: Out of range",
    },
  },
};

export type Locale = keyof typeof dictionaries;
