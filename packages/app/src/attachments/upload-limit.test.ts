import { describe, expect, it } from "vitest";
import {
  DEFAULT_FILE_UPLOAD_LIMIT,
  MAX_FILE_UPLOAD_MAX_MB,
  MIN_FILE_UPLOAD_MAX_MB,
  fileUploadLimitFromMb,
  parseFileUploadMaxMb,
  resolveCommittedUploadLimitMb,
} from "./upload-limit";

describe("parseFileUploadMaxMb", () => {
  it("accepts whole megabytes from numbers and strings", () => {
    expect(parseFileUploadMaxMb("200")).toBe(200);
    expect(parseFileUploadMaxMb(75)).toBe(75);
    expect(parseFileUploadMaxMb(" 12 ")).toBe(12);
  });

  it("rounds down fractions", () => {
    expect(parseFileUploadMaxMb("50.9")).toBe(50);
  });

  it("clamps zero, negative, and oversized input to the bounds", () => {
    expect(parseFileUploadMaxMb("0")).toBe(MIN_FILE_UPLOAD_MAX_MB);
    expect(parseFileUploadMaxMb(-5)).toBe(MIN_FILE_UPLOAD_MAX_MB);
    expect(parseFileUploadMaxMb("999999")).toBe(MAX_FILE_UPLOAD_MAX_MB);
  });

  it("rejects input that is not a number", () => {
    expect(parseFileUploadMaxMb("")).toBeNull();
    expect(parseFileUploadMaxMb("abc")).toBeNull();
    expect(parseFileUploadMaxMb(undefined)).toBeNull();
    expect(parseFileUploadMaxMb(Number.NaN)).toBeNull();
  });
});

describe("fileUploadLimitFromMb", () => {
  it("converts megabytes to bytes and labels the size for the error message", () => {
    expect(fileUploadLimitFromMb(200)).toEqual({ maxBytes: 200 * 1024 * 1024, label: "200MB" });
  });

  it("defaults to the historical 50 MB", () => {
    expect(DEFAULT_FILE_UPLOAD_LIMIT).toEqual({ maxBytes: 50 * 1024 * 1024, label: "50MB" });
  });
});

describe("resolveCommittedUploadLimitMb", () => {
  it("commits the clamped value the field should show", () => {
    expect(resolveCommittedUploadLimitMb("2048", 50)).toBe(1024);
    expect(resolveCommittedUploadLimitMb("0", 50)).toBe(1);
    expect(resolveCommittedUploadLimitMb("300", 50)).toBe(300);
  });

  it("restores the saved value for blank or invalid text", () => {
    expect(resolveCommittedUploadLimitMb("", 80)).toBe(80);
    expect(resolveCommittedUploadLimitMb("abc", 80)).toBe(80);
  });
});
