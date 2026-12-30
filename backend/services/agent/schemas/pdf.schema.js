
import { z } from "zod";

const ParagraphBlock = z.object({
  type: z.literal("paragraph"),
  text: z.string().min(1),
}).strict();

const HeadingBlock = z.object({
  type: z.literal("heading"),
  level: z.number().int().min(2).max(3),
  text: z.string().min(1),
}).strict();

const BulletListBlock = z.object({
  type: z.literal("bulletList"),
  items: z.array(z.string().min(1)).min(1),
}).strict();

const NumberedListBlock = z.object({
  type: z.literal("numberedList"),
  items: z.array(z.string().min(1)).min(1),
}).strict();

const QuoteBlock = z.object({
  type: z.literal("quote"),
  text: z.string().min(1),
}).strict();

const TableBlock = z.object({
  type: z.literal("table"),
  headers: z.array(z.string().min(1)).min(1),
  rows: z.array(z.array(z.string())).min(1),
}).strict().superRefine((table, ctx) => {
  table.rows.forEach((row, index) => {
    if (row.length !== table.headers.length) {
      ctx.addIssue({
        code: "custom",
        message: `Table row ${index + 1} must have ${table.headers.length} cells.`,
      });
    }
  });
});

const CodeBlock = z.object({
  type: z.literal("code"),
  language: z.string().min(1),
  code: z.string().min(1),
}).strict();

const DocumentBlock = z.discriminatedUnion("type", [
  ParagraphBlock,
  HeadingBlock,
  BulletListBlock,
  NumberedListBlock,
  QuoteBlock,
  TableBlock,
  CodeBlock,
]);

export const PdfDocumentSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string(),
  author: z.string().min(1),
  language: z.string().min(1),
  sections: z.array(
    z.object({
      heading: z.string().min(1),
      blocks: z.array(DocumentBlock).min(1),
    }).strict()
  ).min(1),
}).strict();
