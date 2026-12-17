const BYTES_PER_MB = 1024 * 1024;

/** The limit before the user changes it. */
export const DEFAULT_FILE_UPLOAD_MAX_MB = 50;
export const MIN_FILE_UPLOAD_MAX_MB = 1;
/**
 * Uploads stream in 128 KiB chunks, so the daemon accepts any size. The cap exists because the app
 * holds the whole file in memory while it uploads.
 */
export const MAX_FILE_UPLOAD_MAX_MB = 1024;

/** A whole number of megabytes within bounds, or null when the input is not a number. */
export function parseFileUploadMaxMb(value: unknown): number | null {
  let numericValue = NaN;
  if (typeof value === "number") {
    numericValue = value;
  } else if (typeof value === "string" && value.trim().length > 0) {
    numericValue = Number(value);
  }
  if (!Number.isFinite(numericValue)) {
    return null;
  }
  return Math.min(
    MAX_FILE_UPLOAD_MAX_MB,
    Math.max(MIN_FILE_UPLOAD_MAX_MB, Math.floor(numericValue)),
  );
}

/** The limit a committed field edit lands on: the clamped input, or the saved limit when it is blank or invalid. */
export function resolveCommittedUploadLimitMb(text: string, savedMb: number): number {
  return parseFileUploadMaxMb(text) ?? savedMb;
}

/** The limit the composer and terminal enforce, in bytes, with the label its error shows. */
export interface FileUploadLimit {
  maxBytes: number;
  label: string;
}

export function fileUploadLimitFromMb(maxMb: number): FileUploadLimit {
  return { maxBytes: maxMb * BYTES_PER_MB, label: `${maxMb}MB` };
}

export const DEFAULT_FILE_UPLOAD_LIMIT = fileUploadLimitFromMb(DEFAULT_FILE_UPLOAD_MAX_MB);
