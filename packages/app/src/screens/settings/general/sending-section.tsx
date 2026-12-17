import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet } from "react-native-unistyles";
import { useTranslation } from "react-i18next";
import { SettingsCard, SettingsRow, SettingsSection, SettingsSelect } from "@/components/settings";
import { FormTextInput } from "@/components/ui/form-field";
import {
  MAX_FILE_UPLOAD_MAX_MB,
  MIN_FILE_UPLOAD_MAX_MB,
  resolveCommittedUploadLimitMb,
} from "@/attachments/upload-limit";
import { useAppSettings, type SendShortcut, type SendBehavior } from "@/hooks/use-settings";
import { useHardwareKeyboardPresent, supportsConfigurableComposerSendKeys } from "@/keyboard";
import { getShortcutOs } from "@/utils/shortcut-platform";

const SEND_BEHAVIORS: readonly SendBehavior[] = ["interrupt", "steer", "queue"];

export function SendingSection() {
  const { t } = useTranslation();
  const { settings, updateSettings } = useAppSettings();
  const shortcutsAvailable = useHardwareKeyboardPresent() && supportsConfigurableComposerSendKeys;
  const modifier = getShortcutOs() === "mac" ? "⌘" : "Ctrl";
  const options = useMemo(
    () =>
      SEND_BEHAVIORS.map((value) => ({
        value,
        label: t(`settings.general.defaultSend.options.${value}`),
      })),
    [t],
  );
  const change = useCallback(
    (sendBehavior: SendBehavior) => void updateSettings({ sendBehavior }),
    [updateSettings],
  );
  const shortcutOptions = useMemo(
    () =>
      (["enter", "mod-enter"] as const).map((value) => ({
        value,
        label: t(`settings.general.sendShortcut.options.${value}`, { modifier }),
      })),
    [t, modifier],
  );
  const changeSendShortcut = useCallback(
    (sendShortcut: SendShortcut) => void updateSettings({ sendShortcut }),
    [updateSettings],
  );
  const [uploadLimitValue, setUploadLimitValue] = useState(String(settings.fileUploadMaxMb));
  const changeUploadLimitText = useCallback((value: string) => {
    setUploadLimitValue(value.replace(/[^\d]/g, ""));
  }, []);
  // FormTextInput only reads initialValue on mount, so remount it to show the committed value.
  const [uploadLimitFieldKey, setUploadLimitFieldKey] = useState(0);
  const commitUploadLimit = useCallback(() => {
    const next = resolveCommittedUploadLimitMb(uploadLimitValue, settings.fileUploadMaxMb);
    setUploadLimitValue(String(next));
    setUploadLimitFieldKey((key) => key + 1);
    if (next !== settings.fileUploadMaxMb) {
      void updateSettings({ fileUploadMaxMb: next });
    }
  }, [uploadLimitValue, settings.fileUploadMaxMb, updateSettings]);
  useEffect(() => {
    setUploadLimitValue(String(settings.fileUploadMaxMb));
  }, [settings.fileUploadMaxMb]);
  return (
    <SettingsSection title={t("settings.general.sending")}>
      <SettingsCard>
        {shortcutsAvailable ? (
          <SettingsSelect
            label={t("settings.general.sendShortcut.label")}
            value={settings.sendShortcut}
            options={shortcutOptions}
            onValueChange={changeSendShortcut}
          />
        ) : null}
        <SettingsSelect
          label={t("settings.general.defaultSend.label")}
          hint={t(
            shortcutsAvailable && settings.sendShortcut === "mod-enter"
              ? `settings.general.defaultSend.commandEnterDescriptions.${settings.sendBehavior}`
              : `settings.general.defaultSend.descriptions.${settings.sendBehavior}`,
            { modifier },
          )}
          value={settings.sendBehavior}
          options={options}
          onValueChange={change}
        />
        <SettingsRow
          label={t("settings.general.fileUploadLimit.label")}
          hint={t("settings.general.fileUploadLimit.description", {
            min: MIN_FILE_UPLOAD_MAX_MB,
            max: MAX_FILE_UPLOAD_MAX_MB,
          })}
        >
          <FormTextInput
            key={uploadLimitFieldKey}
            initialValue={uploadLimitValue}
            onChangeText={changeUploadLimitText}
            onBlur={commitUploadLimit}
            onSubmitEditing={commitUploadLimit}
            keyboardType="number-pad"
            inputMode="numeric"
            selectTextOnFocus
            frameStyle={styles.limitFrame}
            inputStyle={styles.limitInput}
            accessibilityLabel={t("settings.general.fileUploadLimit.accessibilityLabel")}
          />
        </SettingsRow>
      </SettingsCard>
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
  limitFrame: {
    width: 112,
  },
  limitInput: {
    textAlign: "right",
  },
});
