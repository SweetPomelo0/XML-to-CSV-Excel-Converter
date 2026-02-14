import { XMLParser, XMLValidator } from "fast-xml-parser";
import type { ParseXmlResult, ParsedXmlDocument, SupportedEncoding } from "@/types";

const ENCODING_ERROR_MESSAGE = "Encoding not supported. Please convert the file to UTF-8.";

const XML_PARSER = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  trimValues: false,
  parseTagValue: false,
  parseAttributeValue: false,
});

const ILLEGAL_XML_CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

type EncodingDetectionResult = {
  encoding: SupportedEncoding;
  bomBytes: number;
};

function detectEncoding(bytes: Uint8Array): EncodingDetectionResult {
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return { encoding: "utf-8-bom", bomBytes: 3 };
  }

  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { encoding: "utf-16le", bomBytes: 2 };
  }

  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { encoding: "utf-16be", bomBytes: 2 };
  }

  return { encoding: "utf-8", bomBytes: 0 };
}

function decodeBytes(bytes: Uint8Array, detection: EncodingDetectionResult): string {
  const payload = bytes.slice(detection.bomBytes);

  if (detection.encoding === "utf-16le") {
    return new TextDecoder("utf-16le", { fatal: true }).decode(payload);
  }

  if (detection.encoding === "utf-16be") {
    return new TextDecoder("utf-16be", { fatal: true }).decode(payload);
  }

  return new TextDecoder("utf-8", { fatal: true }).decode(payload);
}

function toValidationError(result: unknown): ParseXmlResult {
  if (
    result &&
    typeof result === "object" &&
    "err" in result &&
    result.err &&
    typeof result.err === "object"
  ) {
    const err = result.err as { msg?: string; line?: number; col?: number };
    return {
      success: false,
      error: {
        message: err.msg ?? "Invalid XML format.",
        line: err.line,
        column: err.col,
      },
    };
  }

  return {
    success: false,
    error: {
      message: "Invalid XML format.",
    },
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function parseXml(arrayBuffer: ArrayBuffer): ParseXmlResult {
  const bytes = new Uint8Array(arrayBuffer);
  const detection = detectEncoding(bytes);

  let decodedText: string;
  try {
    decodedText = decodeBytes(bytes, detection);
  } catch {
    return {
      success: false,
      error: {
        message: ENCODING_ERROR_MESSAGE,
      },
    };
  }

  const xmlText = decodedText.replace(ILLEGAL_XML_CONTROL_CHARS, "");

  const validation = XMLValidator.validate(xmlText);
  if (validation !== true) {
    return toValidationError(validation);
  }

  let parsedUnknown: unknown;
  try {
    parsedUnknown = XML_PARSER.parse(xmlText);
  } catch {
    return {
      success: false,
      error: {
        message: "Invalid XML format.",
      },
    };
  }

  if (!parsedUnknown || typeof parsedUnknown !== "object" || Array.isArray(parsedUnknown)) {
    return {
      success: false,
      error: {
        message: "Invalid XML root structure.",
      },
    };
  }

  const parsedDocument = parsedUnknown as ParsedXmlDocument;
  const [rootName] = Object.keys(parsedDocument);

  if (!rootName) {
    return {
      success: false,
      error: {
        message: "XML document does not contain a root node.",
      },
    };
  }

  return {
    success: true,
    data: {
      encoding: detection.encoding,
      rootName,
      parsedDocument,
    },
  };
}
