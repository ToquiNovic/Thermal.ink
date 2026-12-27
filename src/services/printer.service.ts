import * as EscPosEncoderModule from "esc-pos-encoder";

export type BlockType = "text" | "header" | "barcode" | "qr" | "separator";
export type Alignment = "left" | "center" | "right";

export interface PrintBlock {
  id: string;
  type: BlockType;
  content: string;
  align: Alignment;
  bold?: boolean;
}

interface EscPosEncoderInstance {
  initialize(): EscPosEncoderInstance;
  codepage(value: string): EscPosEncoderInstance;
  align(value: string): EscPosEncoderInstance;
  text(value: string): EscPosEncoderInstance;
  newline(): EscPosEncoderInstance;
  bold(value: boolean): EscPosEncoderInstance;
  size(value: string): EscPosEncoderInstance;
  qrcode(value: string): EscPosEncoderInstance;
  cut(): EscPosEncoderInstance;
  encode(): Uint8Array;
}

interface EscPosEncoderConstructor {
  new (): EscPosEncoderInstance;
}

const moduleUnknown = EscPosEncoderModule as unknown;
const EncoderClass =
  (moduleUnknown as { default: EscPosEncoderConstructor }).default ||
  (moduleUnknown as EscPosEncoderConstructor);

export type PrinterErrorCode =
  | "error_unsupported"
  | "error_gatt"
  | "error_service"
  | "error_channel";

export type PrinterStatus =
  | "ready"
  | "empty"
  | "connecting"
  | "coding"
  | "printing"
  | "success"
  | "cancelled"
  | "error_range"
  | "error_unknown"
  | PrinterErrorCode;

export class PrinterError extends Error {
  readonly code: PrinterErrorCode;

  constructor(code: PrinterErrorCode) {
    super(code);
    this.name = "PrinterError";
    this.code = code;
  }
}

export function statusFromError(error: unknown): PrinterStatus {
  if (error instanceof PrinterError) return error.code;
  const message = error instanceof Error ? error.message : "";
  if (/cancel/i.test(message)) return "cancelled";
  if (message.includes("range")) return "error_range";
  return "error_unknown";
}

export class PrinterService {
  private device: BluetoothDevice | null = null;
  private readonly services = [
    "000018f0-0000-1000-8000-00805f9b34fb",
    "0000ff00-0000-1000-8000-00805f9b34fb",
  ];

  async connect(): Promise<BluetoothRemoteGATTCharacteristic> {
    if (!navigator.bluetooth) throw new PrinterError("error_unsupported");

    this.device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: this.services,
    });

    const server = await this.device.gatt?.connect();
    if (!server) throw new PrinterError("error_gatt");

    let service: BluetoothRemoteGATTService | undefined;

    for (const uuid of this.services) {
      try {
        service = await server.getPrimaryService(uuid);
        if (service) break;
      } catch {
        continue;
      }
    }

    if (!service) throw new PrinterError("error_service");

    const characteristics = await service.getCharacteristics();
    const characteristic = characteristics.find(
      (c) => c.properties.write || c.properties.writeWithoutResponse,
    );

    if (!characteristic) throw new PrinterError("error_channel");
    return characteristic;
  }

  generateContent(blocks: PrintBlock[]): Uint8Array {
    const encoder = new EncoderClass();
    // "auto" switches the code page only for characters the current one lacks.
    encoder.initialize().codepage("auto");

    blocks.forEach((block) => {
      encoder.align(block.align);

      switch (block.type) {
        case "header":
          encoder
            .bold(true)
            .size("normal")
            .text(`${block.content}\n`)
            .bold(false);
          break;

        case "text":
          if (block.bold) encoder.bold(true);
          encoder.text(`${block.content}\n`);
          if (block.bold) encoder.bold(false);
          break;

        case "separator":
          encoder.text("--------------------------------\n");
          break;

        case "qr":
          if (typeof encoder.qrcode === "function") {
            encoder.qrcode(block.content);
            encoder.newline();
          } else {
            encoder.text(`[QR: ${block.content}]\n`);
          }
          break;

        case "barcode":
          encoder.text(`[BARCODE: ${block.content}]\n`);
          break;
      }
    });

    for (let i = 0; i < 5; i++) {
      encoder.newline();
    }

    if (typeof encoder.cut === "function") {
      encoder.cut();
    }

    return encoder.encode();
  }

  disconnect(): void {
    if (this.device?.gatt?.connected) {
      this.device.gatt.disconnect();
    }
  }
}
