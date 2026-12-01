"use client";

import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ApiClientError, apiFetch } from "@/lib/api/client";
import { translate } from "@/lib/i18n";
import {
  useAppStore,
  type DriverDTO,
  type OrderDTO,
  type SettingsDTO,
  type ZoneDTO,
} from "@/store/useAppStore";
import { CatalogRefreshContext } from "./AppShell";
import { DriversPanel } from "./DriversPanel";
import { ErrorCard } from "./ErrorCard";
import { SvgIcon } from "./Icons";
import { OrdersTable } from "./OrdersTable";
import { DeskSkeleton } from "./Skeletons";
import { ZoneEditor } from "./ZoneEditor";

export function DeskView() {
  const refreshCatalog = useContext(CatalogRefreshContext);
  const lang = useAppStore((s) => s.lang);
  const stores = useAppStore((s) => s.stores);
  const zones = useAppStore((s) => s.zones);
  const settings = useAppStore((s) => s.settings);
  const showToast = useAppStore((s) => s.showToast);
  const showToastKey = useAppStore((s) => s.showToastKey);

  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [drivers, setDrivers] = useState<DriverDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [busyDriverId, setBusyDriverId] = useState<string | null>(null);

  const deskRootRef = useRef<HTMLDivElement>(null);
  const hasOrdersRef = useRef(false);

  const fetchDeskData = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const [ordersRes, driversRes] = await Promise.all([
        apiFetch<{ orders: OrderDTO[] }>("/api/orders"),
        apiFetch<{ drivers: DriverDTO[] }>("/api/drivers"),
      ]);
      setOrders(ordersRes.orders);
      hasOrdersRef.current = ordersRes.orders.length > 0;
      setDrivers(driversRes.drivers);
      setLoadError(null);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (isInitial || !hasOrdersRef.current) {
        setLoadError(
          err instanceof ApiClientError
            ? err.message
            : translate(useAppStore.getState().lang, "loadFailed")
        );
      }
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch<{ authenticated: boolean }>("/api/desk/auth");
        if (!active) return;
        setAuthenticated(res.authenticated);
        setAuthChecked(true);
        if (res.authenticated) {
          await fetchDeskData(true);
        } else {
          setLoading(false);
        }
      } catch (err) {
        if (!active) return;
        setAuthChecked(true);
        setLoading(false);
        setLoadError(
          err instanceof ApiClientError
            ? err.message
            : translate(useAppStore.getState().lang, "loadFailed")
        );
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchDeskData]);

  // Live polling when authenticated, pausing if user is editing a desk input/select
  useEffect(() => {
    if (!authenticated) return;
    const timer = setInterval(() => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        deskRootRef.current?.contains(activeEl) &&
        (activeEl.tagName === "INPUT" || activeEl.tagName === "SELECT")
      ) {
        return;
      }
      fetchDeskData(false);
    }, 2500);
    return () => clearInterval(timer);
  }, [authenticated, fetchDeskData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authSubmitting) return;
    if (!password.trim()) {
      setAuthError(translate(lang, "staffPassEmpty"));
      return;
    }
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      await apiFetch<{ authenticated: boolean }>("/api/desk/auth", {
        method: "POST",
        body: { password },
      });
      setAuthenticated(true);
      setPassword("");
      await fetchDeskData(true);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setAuthError(translate(lang, "staffPassWrong"));
      } else {
        setAuthError(
          err instanceof ApiClientError
            ? err.message
            : translate(lang, "errorTitle")
        );
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch("/api/desk/auth", { method: "DELETE" });
    } catch {
      // Ignore logout errors
    }
    setAuthenticated(false);
    setOrders([]);
    setDrivers([]);
  };

  const handleAssignDriver = async (orderId: string, driverId: string | null) => {
    setBusyOrderId(orderId);
    try {
      await apiFetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        body: { action: "assignDriver", driverId },
      });
      if (driverId) showToastKey("assigned", undefined, "ok");
      await fetchDeskData(false);
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : translate(lang, "errorTitle"),
        "error"
      );
      await fetchDeskData(false);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleAdvanceOrder = async (orderId: string) => {
    setBusyOrderId(orderId);
    try {
      await apiFetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        body: { action: "advance" },
      });
      await fetchDeskData(false);
    } catch (err) {
      if (err instanceof ApiClientError && err.code === "NO_DRIVER_AVAILABLE") {
        showToastKey("noDriver", undefined, "error");
      } else {
        showToast(
          err instanceof ApiClientError
            ? err.message
            : translate(lang, "errorTitle"),
          "error"
        );
      }
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleToggleDriver = async (driverId: string, nextOffline: boolean) => {
    setBusyDriverId(driverId);
    try {
      await apiFetch("/api/drivers", {
        method: "PATCH",
        body: { driverId, offline: nextOffline },
      });
      await fetchDeskData(false);
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : translate(lang, "errorTitle"),
        "error"
      );
    } finally {
      setBusyDriverId(null);
    }
  };

  const patchZoneOrSetting = async (payload: Record<string, unknown>) => {
    try {
      await apiFetch<{ zones: ZoneDTO[]; settings: SettingsDTO }>("/api/zones", {
        method: "PATCH",
        body: payload,
      });
      refreshCatalog();
      return true;
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : translate(lang, "errorTitle"),
        "error"
      );
      return false;
    }
  };

  const storeMap = useMemo(() => new Map(stores.map((s) => [s.id, s])), [stores]);
  const zoneMap = useMemo(() => new Map(zones.map((z) => [z.id, z])), [zones]);

  if (!authChecked || (authenticated && loading && orders.length === 0 && !loadError)) {
    return <DeskSkeleton />;
  }

  if (loadError && orders.length === 0) {
    return (
      <div className="wrap" style={{ paddingBlock: 32 }}>
        <ErrorCard
          title={translate(lang, "errorTitle")}
          message={loadError}
          retryLabel={translate(lang, "retry")}
          onRetry={() => fetchDeskData(true)}
        />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="wrap">
        <div className="page-h">
          <h1>{translate(lang, "deskT")}</h1>
        </div>
        <div className="empty" style={{ maxWidth: 460, marginInline: "auto" }}>
          <div className="empty-ic">
            <SvgIcon name="lock" size={22} />
          </div>
          <div className="empty-t">{translate(lang, "staffOnlyTitle")}</div>
          <p className="empty-d">{translate(lang, "staffOnlyDesc")}</p>
          <form
            onSubmit={handleLogin}
            noValidate
            style={{ width: "100%", textAlign: "start", marginTop: 8 }}
          >
            <div className="fld">
              <label htmlFor="staffPass">{translate(lang, "staffPassLabel")}</label>
              <input
                id="staffPass"
                type="password"
                placeholder={translate(lang, "staffPassPh")}
                className={authError ? "bad" : undefined}
                aria-invalid={Boolean(authError)}
                aria-describedby={authError ? "err-staffPass" : undefined}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authError) setAuthError(null);
                }}
              />
              {authError ? (
                <span id="err-staffPass" className="field-err" role="alert">
                  {authError}
                </span>
              ) : null}
            </div>
            <button
              type="submit"
              className="btn pri lg"
              disabled={authSubmitting}
            >
              {translate(lang, "staffLoginBtn")}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeCount = orders.filter((o) => o.status < 4).length;
  const unassignedCount = orders.filter(
    (o) => o.status === 2 && !o.driverId
  ).length;
  const freeDriversCount = drivers.filter((d) => d.state === "free").length;
  const doneCount = orders.filter((o) => o.status === 4).length;

  return (
    <div className="wrap" ref={deskRootRef} id="v-desk">
      <div className="page-h">
        <h1>{translate(lang, "deskT")}</h1>
        <div className="sp" />
        <label className="tgl">
          <input
            type="checkbox"
            checked={settings.demoMode}
            onChange={(e) => patchZoneOrSetting({ demoMode: e.target.checked })}
          />
          {translate(lang, "auto")}
        </label>
        <button type="button" className="btn sm" onClick={handleLogout}>
          {translate(lang, "staffLogoutBtn")}
        </button>
      </div>

      <div className="kpis num">
        <div className="kpi">
          <small>{translate(lang, "kActive")}</small>
          <b>{activeCount}</b>
        </div>
        <div className="kpi">
          <small>{translate(lang, "kUnassigned")}</small>
          <b>{unassignedCount}</b>
        </div>
        <div className="kpi">
          <small>{translate(lang, "kDrivers")}</small>
          <b>
            {freeDriversCount} / {drivers.length}
          </b>
        </div>
        <div className="kpi">
          <small>{translate(lang, "kDone")}</small>
          <b>{doneCount}</b>
        </div>
      </div>

      <div className="desk">
        <OrdersTable
          orders={orders}
          drivers={drivers}
          storeMap={storeMap}
          zoneMap={zoneMap}
          busyOrderId={busyOrderId}
          onAssignDriver={handleAssignDriver}
          onAdvanceOrder={handleAdvanceOrder}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <DriversPanel
            drivers={drivers}
            busyDriverId={busyDriverId}
            onToggleDriver={handleToggleDriver}
          />
          <ZoneEditor
            zones={zones}
            settings={settings}
            onSaveZoneFee={(zoneId, fee) => patchZoneOrSetting({ zoneId, fee })}
            onSaveZoneEta={(zoneId, eta) => patchZoneOrSetting({ zoneId, eta })}
            onSaveFreeOver={(freeOver) => patchZoneOrSetting({ freeOver })}
            onSaveSvcFee={(svcFee) => patchZoneOrSetting({ svcFee })}
          />
        </div>
      </div>
    </div>
  );
}
