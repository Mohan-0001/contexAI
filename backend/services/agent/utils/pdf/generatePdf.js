
import PdfPrinter from "pdfmake";

import { fonts } from "./pdfStyles.js";

const printer = new PdfPrinter(fonts);

export const generatePdfBuffer = (documentDefinition) => {
  return new Promise((resolve, reject) => {
    try {
      const pdfDocument = printer.createPdfKitDocument(
        documentDefinition
      );

      const chunks = [];

      pdfDocument.on("data", (chunk) => {
        chunks.push(chunk);
      });

      pdfDocument.on("end", () => {
        const buffer = Buffer.concat(chunks);

        if (!buffer.length) {
          return reject(
            new Error("Generated PDF buffer is empty")
          );
        }

        resolve(buffer);
      });

      pdfDocument.on("error", reject);

      pdfDocument.end();

    } catch (error) {
      reject(error);
    }
  });
};
