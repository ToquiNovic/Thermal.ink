# 🖨️ Thermal.ink

**Diseña un ticket en el navegador e imprímelo por Bluetooth.** Sin instalar drivers y sin cables.

**[Pruébalo aquí](https://thermal-ink.vercel.app/)**

![Editor de Thermal.ink con un ticket de ejemplo: título, pedido, productos y código QR](docs/editor.png)

## Imprime tu primer ticket

1. Enciende la impresora térmica y abre la [app](https://thermal-ink.vercel.app/) en Chrome o Edge.
2. Agrega títulos, textos, separadores o códigos QR. Haz clic en cada texto para editarlo.
3. Pulsa **Imprimir diseño** y elige tu impresora en la ventana del navegador.

La interfaz está en español e inglés.

## ¿Funciona con mi equipo?

| Necesitas | Detalle |
| --- | --- |
| Navegador | Uno con [Web Bluetooth](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API#browser_compatibility), como Chrome o Edge en computador, o Chrome en Android. Safari y Firefox no lo incluyen. |
| Impresora | Térmica, compatible con ESC/POS y con Bluetooth Low Energy (BLE). Las que solo usan Bluetooth clásico no funcionan. |
| Servicio BLE | `18f0` o `ff00`. Si tu impresora usa otro, verás "Impresora no compatible". |

## Cómo viaja un ticket

```mermaid
flowchart LR
    A[Bloques del editor] --> B[Comandos ESC/POS]
    B --> C[Paquetes de 20 bytes]
    C --> D[Web Bluetooth]
    D --> E[Impresora]
```

Los datos van en paquetes de 20 bytes porque es lo que cabe en un envío BLE con el tamaño por defecto. Es más lento, pero no depende de que la impresora negocie uno mayor.

| Archivo | Qué hace |
| --- | --- |
| [`src/app/page.tsx`](src/app/page.tsx) | Editor y vista previa |
| [`src/hooks/usePrinter.ts`](src/hooks/usePrinter.ts) | Estado de la impresión y envío por paquetes |
| [`src/services/printer.service.ts`](src/services/printer.service.ts) | Conexión Bluetooth y conversión a ESC/POS |
| [`tests/printer.test.mjs`](tests/printer.test.mjs) | Pruebas de caracteres, mensajes y manifiesto |
| [`src/i18n/dictionaries.ts`](src/i18n/dictionaries.ts) | Textos en español e inglés |

Hecho con Next.js 16, React 19, TypeScript, Tailwind CSS 4 y [esc-pos-encoder](https://github.com/NielsLeenheer/EscPosEncoder).

## Córrelo en tu computador

Necesitas Node.js 20.9 o superior y pnpm.

```bash
git clone https://github.com/ToquiNovic/Thermal.ink.git
cd Thermal.ink
pnpm install
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000). Web Bluetooth solo funciona en `localhost` o con HTTPS: si entras desde el celular por la IP de tu red, no podrás imprimir.

Para ejecutar las pruebas usa `pnpm test` (necesita Node.js 22.18 o superior).

## Lo que todavía no hace

- Imprimir códigos de barras.
- Cambiar la alineación: todo sale centrado.
- Mostrar el QR en la vista previa. Ahí ves su contenido; el código aparece en el papel.
- Guardar diseños. Si recargas la página, el ticket se pierde.

---

Hecho por [Daniel Toquica](https://github.com/ToquiNovic). ¿Tu impresora no aparece? [Abre un issue](https://github.com/ToquiNovic/Thermal.ink/issues) con el modelo.
