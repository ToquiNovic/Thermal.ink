import { useState } from "react";
import {
  PrinterService,
  PrintBlock,
  PrinterStatus,
  statusFromError,
} from "@/services/printer.service";

const printerService = new PrinterService();

export function usePrinter() {
  const [status, setStatus] = useState<PrinterStatus>("ready");

  const printCanvas = async (blocks: PrintBlock[]) => {
    if (blocks.length === 0) {
      setStatus("empty");
      return;
    }

    try {
      setStatus("connecting");
      const characteristic = await printerService.connect();

      setStatus("coding");
      const data = printerService.generateContent(blocks);

      setStatus("printing");
      const chunkSize = 20;
      for (let i = 0; i < data.length; i += chunkSize) {
        const chunk = data.slice(i, i + chunkSize);
        await characteristic.writeValue(chunk);
      }

      setStatus("success");

      setTimeout(() => {
        printerService.disconnect();
        setStatus("ready");
      }, 2000);
    } catch (error) {
      console.error(error);
      setStatus(statusFromError(error));
    }
  };

  return { status, printCanvas };
}
