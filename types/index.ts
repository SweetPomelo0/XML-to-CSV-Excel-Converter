export const DEFAULT_MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export type SupportedEncoding = "utf-8" | "utf-8-bom" | "utf-16le" | "utf-16be";

export type XmlNode = {
  [key: string]: XmlValue;
};

export type XmlValue = XmlNode | XmlValue[] | string | number | boolean | null;

export type ParsedXmlDocument = Record<string, XmlValue>;

export type FlattenedRow = Record<string, unknown>;

export type CleanedCellValue = string | number | boolean;

export type CleanedRow = Record<string, CleanedCellValue>;

export type ParseXmlSuccess = {
  success: true;
  data: {
    encoding: SupportedEncoding;
    rootName: string;
    parsedDocument: ParsedXmlDocument;
  };
};

export type ParseXmlFailure = {
  success: false;
  error: {
    message: string;
    line?: number;
    column?: number;
  };
};

export type ParseXmlResult = ParseXmlSuccess | ParseXmlFailure;

export type FlattenResult = {
  recordNodeName: string | null;
  headers: string[];
  rows: FlattenedRow[];
};

export type CleanDataOptions = {
  inferNumericTypes: boolean;
  removeDuplicateRows: boolean;
  removeEmptyColumns: boolean;
};

export type CleanDataResult = {
  headers: string[];
  rows: CleanedRow[];
};

export type UploadedFileMeta = {
  name: string;
  sizeBytes: number;
  sizeLabel: string;
};
