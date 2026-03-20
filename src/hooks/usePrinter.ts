import { useState } from "react";
import { PrinterService, PrintBlock } from "@/services/printer.service";

const printerService = new PrinterService();

export function usePrinter() {
  const [status, setStatus] = useState("Listo");

  const printCanvas = async (blocks: PrintBlock[]) => {
    if (blocks.length === 0) {
      setStatus("Error: No hay contenido");
      return;
    }

    try {
      setStatus("Conectando...");
      const characteristic = await printerService.connect();

      setStatus("Codificando...");
      const data = printerService.generateContent(blocks);

      setStatus("Imprimiendo...");
      const chunkSize = 20;
      for (let i = 0; i < data.length; i += chunkSize) {
        const chunk = data.slice(i, i + chunkSize);
        await characteristic.writeValue(chunk);
      }

      setStatus("¡Impresión exitosa!");

      setTimeout(() => {
        printerService.disconnect();
        setStatus("Listo");
      }, 2000);
    } catch (error) {
      console.error(error);
      const msg = (error as Error).message;
      setStatus(
        msg.includes("range") ? "Error: Acerque la impresora" : "Error: " + msg,
      );
    }
  };

  return { status, printCanvas };
}
