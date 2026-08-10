# XMLToCSV - XML to CSV / Excel Converter

A fully client-side English web tool built with Next.js that converts XML files to CSV or Excel directly in the browser.

[![XMLToCSV web application screenshot](public/screenshots/xml-to-csv-converter.png)](https://xml-to-csv-cathy.vercel.app)

## Project Introduction

XMLToCSV parses XML, flattens nested structures into rows, previews the first 50 rows, and exports data as CSV or XLSX.

- No file upload to any server
- No backend API routes
- Vercel-ready Next.js App Router project

## Tech Stack

- Next.js (App Router, TypeScript)
- Tailwind CSS
- fast-xml-parser (XML parsing + validation)
- xlsx (Excel generation)
- file-saver (browser file download)

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

## Vercel Deployment

1. Push this project to a Git repository.
2. Import the repository into Vercel.
3. Keep default framework settings (`Next.js`).
4. Deploy.

Recommended production site URL:

`https://xml-to-csv-cathy.vercel.app`

## Current UI/Feature Behavior

- Single `.xml` file only
- Click upload or drag-and-drop upload
- Upload area includes a top-left CTA label (`Click to Upload`) and centered guidance text
- After file selection, uploader shows the current file card with remove (`x`) action
- Left panel: File Upload, Options, Export
- Right panel: Preview table
- Preview displays first 50 rows with horizontal/vertical scrolling
- Compact table rows for higher data density
- Header includes a single top-right GitHub button
- CSV export (UTF-8 with BOM) and XLSX export

### Options

- `Numeric type inference`
- `Remove duplicate rows`
- `Remove empty columns` (removes columns where all rows are empty/whitespace)

## Supported Encoding Range

- UTF-8 BOM
- UTF-16 LE BOM
- UTF-16 BE BOM
- No BOM: UTF-8 decode attempt only

If decoding fails, the tool shows:

`Encoding not supported. Please convert the file to UTF-8.`

## Flattening Rule Explanation

1. Traverse XML nodes and count repeated node names.
2. Prefer repeated object-like nodes at shallower levels as record nodes.
3. Each record node instance becomes one row.
4. If no repeated node exists, use root direct children as a single-row record.
5. Use dot-path columns (`a.b.c`) and attribute keys with `@` (`book.@id`).
6. Text values are stored on the current path key (no `#text` column key output).
7. Nested arrays inside records are serialized into one cell (`JSON.stringify`) without Cartesian expansion.

## File Size Limitation

- Default max file size: 10 MB
- Configurable constant: `DEFAULT_MAX_FILE_SIZE_BYTES` in `/types/index.ts`
- Files above the limit are rejected immediately

## Known Limitations

- Extremely complex XML structures may require manual adjustment
- Only UTF-8 / UTF-16 supported
- Single-file workflow (no multi-file batch conversion)
