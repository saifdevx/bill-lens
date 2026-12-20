import { Camera, Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { PrimaryButton } from "./PrimaryButton";
import { SecondaryButton } from "./SecondaryButton";

/** Phones and tablets. A laptop would open a file window for "Scan", so it gets Upload only. */
const hasCameraCapture = () => window.matchMedia("(pointer: coarse)").matches;

export function BillPicker({ onPick }: { onPick: (file: File) => void }) {
  const { t } = useLanguage();
  const [canScan] = useState(hasCameraCapture);
  const camera = useRef<HTMLInputElement>(null);
  const files = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Cleared so that choosing the same file again still counts as a change
    event.target.value = "";
    if (file) onPick(file);
  };

  const upload = (
    <>
      <Upload className="size-5.5 shrink-0" aria-hidden />
      {t("home.upload")}
    </>
  );
  const openFiles = () => files.current?.click();

  return (
    <div className="space-y-3">
      {canScan ? (
        <>
          <PrimaryButton pulse onClick={() => camera.current?.click()}>
            <Camera className="size-6 shrink-0" aria-hidden />
            {t("home.scan")}
          </PrimaryButton>
          <SecondaryButton onClick={openFiles}>{upload}</SecondaryButton>
          <input
            ref={camera}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={handleChange}
          />
        </>
      ) : (
        <PrimaryButton pulse onClick={openFiles}>{upload}</PrimaryButton>
      )}
      <input ref={files} type="file" accept="image/*,application/pdf" hidden onChange={handleChange} />
    </div>
  );
}
