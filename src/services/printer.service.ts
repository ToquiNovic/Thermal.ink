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

export class PrinterService {
  private device: BluetoothDevice | null = null;
  private readonly services = [
    "000018f0-0000-1000-8000-00805f9b34fb",
    "0000ff00-0000-1000-8000-00805f9b34fb",
  ];

  async connect(): Promise<BluetoothRemoteGATTCharacteristic> {
    this.device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: this.services,
    });

    const server = await this.device.gatt?.connect();
    if (!server) throw new Error("GATT no disponible");

    let service: BluetoothRemoteGATTService | undefined;

    for (const uuid of this.services) {
      try {
        service = await server.getPrimaryService(uuid);
        if (service) break;
      } catch {
        continue;
      }
    }

    if (!service) throw new Error("Servicio no encontrado");

    const characteristics = await service.getCharacteristics();
    const characteristic = characteristics.find(
      (c) => c.properties.write || c.properties.writeWithoutResponse,
    );

    if (!characteristic) throw new Error("Canal de escritura no encontrado");
    return characteristic;
  }

  generateContent(blocks: PrintBlock[]): Uint8Array {
    const encoder = new EncoderClass();
    encoder.initialize();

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
