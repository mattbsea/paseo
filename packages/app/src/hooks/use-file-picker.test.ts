import { describe, expect, it } from "vitest";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { APP_SETTINGS_KEY } from "@/hooks/use-settings/keys";
import { type PickedFileAccess, selectedFileFromPickerAsset } from "./use-file-picker";

const LIMIT = 50 * 1024 * 1024;

function fakeFiles(cachedSize: number): PickedFileAccess & { reads: string[] } {
  const reads: string[] = [];
  return {
    reads,
    size: () => cachedSize,
    bytes: async (uri) => {
      reads.push(uri);
      return new Uint8Array([1, 2, 3]);
    },
  };
}

function pick(input: { size: number | undefined; files: PickedFileAccess }) {
  return selectedFileFromPickerAsset({
    asset: {
      name: "video.mp4",
      mimeType: "video/mp4",
      size: input.size,
      uri: "file:///cache/video.mp4",
    },
    files: input.files,
  });
}

describe("native document picker files", () => {
  it("rejects a pick over the upload limit without reading it", async () => {
    const files = fakeFiles(0);

    await expect(pick({ size: LIMIT + 1, files }).readBytes()).rejects.toThrow(
      "video.mp4 is too large (max 50MB)",
    );
    expect(files.reads).toEqual([]);
  });

  it.each([undefined, 0])(
    "rejects an oversized pick the picker reported as %s without reading it",
    async (size) => {
      const files = fakeFiles(LIMIT + 1);

      await expect(pick({ size, files }).readBytes()).rejects.toThrow(
        "video.mp4 is too large (max 50MB)",
      );
      expect(files.reads).toEqual([]);
    },
  );

  it("reads a pick the picker did not size when its cached copy is within the limit", async () => {
    const files = fakeFiles(LIMIT);

    await expect(pick({ size: undefined, files }).readBytes()).resolves.toEqual(
      new Uint8Array([1, 2, 3]),
    );
    expect(files.reads).toEqual(["file:///cache/video.mp4"]);
  });

  it("reads a pick at the upload limit", async () => {
    const files = fakeFiles(0);

    await expect(pick({ size: LIMIT, files }).readBytes()).resolves.toEqual(
      new Uint8Array([1, 2, 3]),
    );
    expect(files.reads).toEqual(["file:///cache/video.mp4"]);
  });
});

describe("configured upload limit", () => {
  it("applies the limit saved in Settings and names it in the error", async () => {
    await AsyncStorage.setItem(APP_SETTINGS_KEY, JSON.stringify({ fileUploadMaxMb: 200 }));
    try {
      const allowed = fakeFiles(0);
      await expect(
        pick({ size: 150 * 1024 * 1024, files: allowed }).readBytes(),
      ).resolves.toBeDefined();

      await expect(
        pick({ size: 200 * 1024 * 1024 + 1, files: fakeFiles(0) }).readBytes(),
      ).rejects.toThrow("video.mp4 is too large (max 200MB)");
    } finally {
      await AsyncStorage.removeItem(APP_SETTINGS_KEY);
    }
  });
});
