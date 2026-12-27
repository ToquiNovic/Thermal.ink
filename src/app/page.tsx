"use client";

import { useState } from "react";
import { usePrinter } from "@/hooks/usePrinter";
import { ClientOnly } from "@/components/ClientOnly";
import { PrintBlock } from "@/services/printer.service";
import { useI18n } from "@/context/I18nContext";

export default function CanvaPrinterPage() {
  const [blocks, setBlocks] = useState<PrintBlock[]>([]);
  const { status, printCanvas } = usePrinter();
  const { t, locale, setLocale } = useI18n();

  const addBlock = (type: PrintBlock["type"]) => {
    const newBlock: PrintBlock = {
      id: crypto.randomUUID(),
      type,
      content: type === "separator" ? "" : t.text,
      align: "center",
      bold: type === "header",
    };
    setBlocks([...blocks, newBlock]);
  };

  const updateBlock = (id: string, content: string) => {
    setBlocks(blocks.map((b) => (b.id === id ? { ...b, content } : b)));
  };

  const removeBlock = (id: string) => {
    setBlocks(blocks.filter((b) => b.id !== id));
  };

  return (
    <ClientOnly>
      <main className="flex min-h-screen bg-gray-50 p-8 text-black font-sans">
        <aside className="w-64 space-y-6 pr-8 border-r">
          <div>
            <h2 className="font-bold text-gray-400 uppercase text-[10px] tracking-[0.2em] mb-4">
              Language / Idioma
            </h2>
            <div className="flex bg-gray-200 p-1 rounded-xl">
              <button
                onClick={() => setLocale("es")}
                className={`flex-1 py-1 text-[10px] font-bold rounded-lg transition-all ${
                  locale === "es"
                    ? "bg-white shadow-sm text-blue-600"
                    : "text-gray-500"
                }`}
              >
                ESPAÑOL
              </button>
              <button
                onClick={() => setLocale("en")}
                className={`flex-1 py-1 text-[10px] font-bold rounded-lg transition-all ${
                  locale === "en"
                    ? "bg-white shadow-sm text-blue-600"
                    : "text-gray-500"
                }`}
              >
                ENGLISH
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-bold text-gray-500 uppercase text-xs tracking-widest">
              {t.tools}
            </h2>
            <button
              onClick={() => addBlock("header")}
              className="w-full p-3 bg-white border rounded-xl hover:shadow-md transition-all text-sm font-bold text-left"
            >
              H1 {t.header}
            </button>
            <button
              onClick={() => addBlock("text")}
              className="w-full p-3 bg-white border rounded-xl hover:shadow-md transition-all text-sm text-left"
            >
              ¶ {t.text}
            </button>
            <button
              onClick={() => addBlock("separator")}
              className="w-full p-3 bg-white border rounded-xl hover:shadow-md transition-all text-sm text-left"
            >
              — {t.separator}
            </button>
            <button
              onClick={() => addBlock("qr")}
              className="w-full p-3 bg-white border rounded-xl hover:shadow-md transition-all text-sm text-left"
            >
              回 {t.qr}
            </button>
          </div>

          <div className="pt-8 border-t">
            <button
              onClick={() => printCanvas(blocks)}
              className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg hover:bg-blue-700 active:scale-95 transition-all uppercase tracking-widest text-xs"
            >
              {t.print}
            </button>
            <p className="mt-4 text-center text-[10px] font-mono font-bold text-blue-500 uppercase tracking-widest">
              {t.status[status]}
            </p>
          </div>
        </aside>

        <section className="flex-1 flex flex-col items-center justify-start pt-10">
          <div className="w-75 bg-white shadow-2xl min-h-125 p-8 border-dashed border-2 border-gray-100 rounded-lg relative overflow-hidden">
            <h1 className="text-center text-gray-300 text-[10px] font-black uppercase tracking-[0.3em] mb-10 border-b pb-4">
              {t.preview}
            </h1>

            <div className="space-y-6">
              {blocks.map((block) => (
                <div
                  key={block.id}
                  className="group relative border border-transparent hover:border-blue-100 p-2 rounded-lg transition-all"
                >
                  {block.type !== "separator" ? (
                    <input
                      className={`w-full outline-none bg-transparent text-${block.align} ${
                        block.type === "header"
                          ? "font-bold text-xl tracking-tight"
                          : "text-sm"
                      }`}
                      value={block.content}
                      onChange={(e) => updateBlock(block.id, e.target.value)}
                    />
                  ) : (
                    <div className="border-t-2 border-dashed border-gray-200 my-4 w-full" />
                  )}
                  <button
                    onClick={() => removeBlock(block.id)}
                    className="absolute -right-3 -top-3 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:scale-110"
                  >
                    ✕
                  </button>
                </div>
              ))}

              {blocks.length === 0 && (
                <div className="flex flex-col items-center justify-center mt-20 text-gray-300">
                  <span className="text-4xl mb-4">🖨️</span>
                  <p className="text-center text-xs italic px-10">{t.empty}</p>
                </div>
              )}
            </div>

            <div className="absolute bottom-0 left-0 w-full h-2 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5" />
          </div>
        </section>
      </main>
    </ClientOnly>
  );
}
