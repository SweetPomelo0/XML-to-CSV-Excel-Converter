import type { FlattenResult, FlattenedRow, ParsedXmlDocument, XmlValue } from "@/types";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

type NodeStats = {
  count: number;
  objectLikeCount: number;
  minDepth: number;
};

function countNodeOccurrences(
  value: unknown,
  statsByNode: Map<string, NodeStats>,
  instances: Map<string, XmlValue[]>,
  depth: number,
): void {
  if (!isObject(value)) {
    return;
  }

  for (const [key, child] of Object.entries(value)) {
    if (key === "#text" || key.startsWith("@")) {
      continue;
    }

    const childItems = Array.isArray(child) ? child : [child];
    let objectLikeCount = 0;
    for (const item of childItems) {
      if (isObject(item)) {
        objectLikeCount += 1;
      }
    }

    const previousStats = statsByNode.get(key);
    statsByNode.set(key, {
      count: (previousStats?.count ?? 0) + childItems.length,
      objectLikeCount: (previousStats?.objectLikeCount ?? 0) + objectLikeCount,
      minDepth:
        typeof previousStats?.minDepth === "number"
          ? Math.min(previousStats.minDepth, depth)
          : depth,
    });

    const bucket = instances.get(key) ?? [];

    for (const item of childItems) {
      bucket.push(item as XmlValue);
      countNodeOccurrences(item, statsByNode, instances, depth + 1);
    }

    instances.set(key, bucket);
  }
}

function flattenValue(value: unknown, path: string, row: FlattenedRow): void {
  if (Array.isArray(value)) {
    row[path] = value.length === 0 ? [] : JSON.stringify(value);
    return;
  }

  if (isObject(value)) {
    const keys = Object.keys(value);
    if (keys.length === 0) {
      row[path] = {};
      return;
    }

    const textValue = value["#text"];
    if (typeof textValue !== "undefined") {
      row[path] = textValue;
    }

    for (const [childKey, childValue] of Object.entries(value)) {
      if (childKey === "#text") {
        continue;
      }

      const childPath = path ? `${path}.${childKey}` : childKey;
      flattenValue(childValue, childPath, row);
    }

    return;
  }

  row[path] = value;
}

function collectHeaders(rows: FlattenedRow[]): string[] {
  const orderedHeaders: string[] = [];
  const seen = new Set<string>();

  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        orderedHeaders.push(key);
      }
    }
  }

  return orderedHeaders;
}

function detectRecordNode(statsByNode: Map<string, NodeStats>): string | null {
  const repeated = Array.from(statsByNode.entries()).filter(([, stats]) => stats.count > 1);
  if (repeated.length === 0) {
    return null;
  }

  // Prefer repeated object-like nodes at shallower depth to avoid selecting deep leaf nodes.
  const repeatedObjectLike = repeated.filter(([, stats]) => stats.objectLikeCount > 0);
  const pool = repeatedObjectLike.length > 0 ? repeatedObjectLike : repeated;

  pool.sort((a, b) => {
    const [, aStats] = a;
    const [, bStats] = b;

    if (aStats.minDepth !== bStats.minDepth) {
      return aStats.minDepth - bStats.minDepth;
    }
    if (aStats.count !== bStats.count) {
      return bStats.count - aStats.count;
    }
    if (aStats.objectLikeCount !== bStats.objectLikeCount) {
      return bStats.objectLikeCount - aStats.objectLikeCount;
    }

    return a[0].localeCompare(b[0]);
  });

  return pool[0]?.[0] ?? null;
}

export function flattenXml(parsedDocument: ParsedXmlDocument, rootName: string): FlattenResult {
  const statsByNode = new Map<string, NodeStats>();
  const instances = new Map<string, XmlValue[]>();

  countNodeOccurrences(parsedDocument, statsByNode, instances, 0);
  const recordNodeName = detectRecordNode(statsByNode);

  const rows: FlattenedRow[] = [];

  if (recordNodeName) {
    const recordInstances = instances.get(recordNodeName) ?? [];
    for (const recordValue of recordInstances) {
      const row: FlattenedRow = {};
      flattenValue(recordValue, recordNodeName, row);
      rows.push(row);
    }
  } else {
    const rootValue = parsedDocument[rootName];
    const row: FlattenedRow = {};

    if (isObject(rootValue)) {
      for (const [childName, childValue] of Object.entries(rootValue)) {
        flattenValue(childValue, childName, row);
      }
    } else {
      flattenValue(rootValue, rootName, row);
    }

    rows.push(row);
  }

  const headers = collectHeaders(rows);

  return {
    recordNodeName,
    headers,
    rows,
  };
}
