"use client";

import React, { useEffect, useState } from "react";
import { localizedName, translate } from "@/lib/i18n";
import {
  useAppStore,
  type SettingsDTO,
  type ZoneDTO,
} from "@/store/useAppStore";

interface ZoneEditorProps {
  zones: ZoneDTO[];
  settings: SettingsDTO;
  onSaveZoneFee: (zoneId: string, fee: number) => Promise<boolean>;
  onSaveZoneEta: (zoneId: string, eta: number) => Promise<boolean>;
  onSaveFreeOver: (freeOver: number) => Promise<boolean>;
  onSaveSvcFee: (svcFee: number) => Promise<boolean>;
}

export function ZoneEditor({
  zones,
  settings,
  onSaveZoneFee,
  onSaveZoneEta,
  onSaveFreeOver,
  onSaveSvcFee,
}: ZoneEditorProps) {
  const lang = useAppStore((s) => s.lang);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const next: Record<string, string> = {
      freeOver: String(settings.freeOver),
      svcFee: String(settings.svcFee),
    };
    for (const z of zones) {
      next[`fee:${z.id}`] = String(z.fee);
      next[`eta:${z.id}`] = String(z.eta);
    }
    setDrafts(next);
  }, [zones, settings.freeOver, settings.svcFee]);

  const setDraft = (key: string, value: string) => {
    setDrafts((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const commitDecimal = async (
    key: string,
    lastValid: number,
    saveFn: (val: number) => Promise<boolean>
  ) => {
    const raw = (drafts[key] ?? "").trim();
    const parsed = Number(raw);
    if (!raw || !Number.isFinite(parsed) || parsed < 0 || parsed > 5000) {
      setErrors((prev) => ({ ...prev, [key]: translate(lang, "errFeeInvalid") }));
      setDrafts((prev) => ({ ...prev, [key]: String(lastValid) }));
      return;
    }
    if (parsed === lastValid) return;
    const ok = await saveFn(parsed);
    if (!ok) {
      setDrafts((prev) => ({ ...prev, [key]: String(lastValid) }));
    }
  };

  const commitEta = async (zone: ZoneDTO) => {
    const key = `eta:${zone.id}`;
    const raw = (drafts[key] ?? "").trim();
    const parsed = Number(raw);
    if (!raw || !Number.isInteger(parsed) || parsed < 1 || parsed > 300) {
      setErrors((prev) => ({ ...prev, [key]: translate(lang, "errEtaInvalid") }));
      setDrafts((prev) => ({ ...prev, [key]: String(zone.eta) }));
      return;
    }
    if (parsed === zone.eta) return;
    const ok = await onSaveZoneEta(zone.id, parsed);
    if (!ok) {
      setDrafts((prev) => ({ ...prev, [key]: String(zone.eta) }));
    }
  };

  const firstError = Object.values(errors)[0];

  return (
    <div className="card">
      <h3>{translate(lang, "zones")}</h3>
      <div className="zr h">
        <span>{translate(lang, "zArea")}</span>
        <span>{translate(lang, "zFee")}</span>
        <span>{translate(lang, "zEta")}</span>
      </div>

      {zones.map((z) => {
        const feeKey = `fee:${z.id}`;
        const etaKey = `eta:${z.id}`;
        return (
          <div key={z.id} className="zr">
            <span>{localizedName(z, lang)}</span>
            <input
              type="text"
              inputMode="decimal"
              className={`num${errors[feeKey] ? " bad" : ""}`}
              aria-label={`${localizedName(z, lang)} ${translate(lang, "zFee")}`}
              aria-invalid={Boolean(errors[feeKey])}
              value={drafts[feeKey] ?? String(z.fee)}
              onChange={(e) => setDraft(feeKey, e.target.value)}
              onBlur={() =>
                commitDecimal(feeKey, z.fee, (val) => onSaveZoneFee(z.id, val))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") (e.target as HTMLInputElement).blur();
              }}
            />
            <input
              type="text"
              inputMode="numeric"
              className={`num${errors[etaKey] ? " bad" : ""}`}
              aria-label={`${localizedName(z, lang)} ${translate(lang, "zEta")}`}
              aria-invalid={Boolean(errors[etaKey])}
              value={drafts[etaKey] ?? String(z.eta)}
              onChange={(e) => setDraft(etaKey, e.target.value)}
              onBlur={() => commitEta(z)}
              onKeyDown={(e) => {
                if (e.key === "Enter") (e.target as HTMLInputElement).blur();
              }}
            />
          </div>
        );
      })}

      <div className="zr" style={{ marginTop: 8 }}>
        <span>{translate(lang, "freeOver")}</span>
        <input
          type="text"
          inputMode="decimal"
          className={`num${errors.freeOver ? " bad" : ""}`}
          aria-label={translate(lang, "freeOver")}
          aria-invalid={Boolean(errors.freeOver)}
          value={drafts.freeOver ?? String(settings.freeOver)}
          onChange={(e) => setDraft("freeOver", e.target.value)}
          onBlur={() =>
            commitDecimal("freeOver", settings.freeOver, onSaveFreeOver)
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          style={{ gridColumn: "2 / 4" }}
        />
      </div>

      <div className="zr">
        <span>{translate(lang, "svcFee")}</span>
        <input
          type="text"
          inputMode="decimal"
          className={`num${errors.svcFee ? " bad" : ""}`}
          aria-label={translate(lang, "svcFee")}
          aria-invalid={Boolean(errors.svcFee)}
          value={drafts.svcFee ?? String(settings.svcFee)}
          onChange={(e) => setDraft("svcFee", e.target.value)}
          onBlur={() => commitDecimal("svcFee", settings.svcFee, onSaveSvcFee)}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          style={{ gridColumn: "2 / 4" }}
        />
      </div>

      {firstError ? (
        <div className="field-err" role="alert" style={{ marginTop: 8 }}>
          {firstError}
        </div>
      ) : null}
    </div>
  );
}
