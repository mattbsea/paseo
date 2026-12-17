import { loadAppSettingsFromStorage } from "@/hooks/use-settings";
import { fileUploadLimitFromMb, type FileUploadLimit } from "./upload-limit";

/** Reads the limit when a file is checked, so a change in Settings applies to the next upload. */
export async function loadFileUploadLimit(): Promise<FileUploadLimit> {
  const settings = await loadAppSettingsFromStorage();
  return fileUploadLimitFromMb(settings.fileUploadMaxMb);
}
