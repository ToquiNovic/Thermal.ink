// src/types/printer.ts
export type BlockType = "text" | "header" | "barcode" | "qr" | "separator";

export interface PrintBlock {
  id: string;
  type: BlockType;
  content: string;
  align: "left" | "center" | "right";
}
