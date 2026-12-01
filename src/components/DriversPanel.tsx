"use client";

import React from "react";
import { translate } from "@/lib/i18n";
import { useAppStore, type DriverDTO } from "@/store/useAppStore";

interface DriversPanelProps {
  drivers: DriverDTO[];
  busyDriverId: string | null;
  onToggleDriver: (driverId: string, nextOffline: boolean) => void;
}

export function DriversPanel({
  drivers,
  busyDriverId,
  onToggleDriver,
}: DriversPanelProps) {
  const lang = useAppStore((s) => s.lang);
  const onlineDrivers = drivers.filter((d) => !d.offline);
  const noOnlineDrivers = drivers.length > 0 && onlineDrivers.length === 0;

  return (
    <div className={`card${noOnlineDrivers ? " highlight" : ""}`}>
      <h3>{translate(lang, "drivers")}</h3>
      {noOnlineDrivers ? (
        <div className="notice-box" role="status">
          {translate(lang, "noDriversOnlineAlert")}
        </div>
      ) : null}
      <div className="dl">
        {drivers.map((d) => {
          const stateLabel =
            d.state === "free"
              ? translate(lang, "dFree")
              : d.state === "busy"
                ? translate(lang, "dBusy")
                : translate(lang, "dOff");
          const isToggling = busyDriverId === d.id;

          return (
            <div key={d.id} className="r">
              <div>
                <b>{d.name}</b>
                <small>
                  {translate(lang, d.vehicle === "bike" ? "vBike" : "vCar")}
                </small>
              </div>
              <span className={`chip ${d.state}`}>{stateLabel}</span>
              <button
                type="button"
                className="btn sm"
                disabled={d.state === "busy" || isToggling}
                onClick={() => onToggleDriver(d.id, !d.offline)}
              >
                {translate(lang, d.offline ? "goOn" : "goOff")}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
