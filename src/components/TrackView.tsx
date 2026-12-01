"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiClientError, apiFetch } from "@/lib/api/client";
import { RIDE_MS } from "@/lib/constants";
import { localizedName, translate } from "@/lib/i18n";
import { formatMoney } from "@/lib/pricing";
import {
  useAppStore,
  type DriverDTO,
  type OrderDTO,
} from "@/store/useAppStore";
import { EmptyState } from "./EmptyState";
import { ErrorCard } from "./ErrorCard";
import { RouteMap } from "./RouteMap";
import { TrackSkeleton } from "./Skeletons";

type OrderWithDriver = OrderDTO & {
  driver?: Pick<DriverDTO, "id" | "name" | "vehicle"> | null;
};

function getRideProgress(order: OrderWithDriver, nowMs: number): number {
  if (order.status === 4) return 1;
  if (order.status === 3 && order.onwayAt) {
    const start = new Date(order.onwayAt).getTime();
    return Math.max(0, Math.min(1, (nowMs - start) / RIDE_MS));
  }
  return 0;
}

export function TrackView() {
  const lang = useAppStore((s) => s.lang);
  const stores = useAppStore((s) => s.stores);
  const zones = useAppStore((s) => s.zones);
  const selectedOrderId = useAppStore((s) => s.selectedOrderId);
  const setSelectedOrderId = useAppStore((s) => s.setSelectedOrderId);
  const catalogLoaded = useAppStore((s) => s.catalogLoaded);

  const [orders, setOrders] = useState<OrderWithDriver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const hasOrdersRef = useRef(false);

  const fetchOrders = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const data = await apiFetch<{ orders: OrderWithDriver[] }>(
        "/api/orders?mine=true"
      );
      setOrders(data.orders);
      hasOrdersRef.current = data.orders.length > 0;
      setError(null);
    } catch (err) {
      if (isInitial || !hasOrdersRef.current) {
        const msg =
          err instanceof ApiClientError
            ? err.message
            : translate(useAppStore.getState().lang, "loadFailed");
        setError(msg);
      }
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders(true);
    const poll = setInterval(() => {
      fetchOrders(false);
    }, 2000);
    return () => clearInterval(poll);
  }, [fetchOrders]);

  // Smooth local animation for the route dot when an order is on the way
  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 300);
    return () => clearInterval(timer);
  }, []);

  const storeMap = useMemo(() => new Map(stores.map((s) => [s.id, s])), [stores]);
  const zoneMap = useMemo(() => new Map(zones.map((z) => [z.id, z])), [zones]);

  if ((loading || !catalogLoaded) && orders.length === 0 && !error) {
    return <TrackSkeleton />;
  }

  if (error && orders.length === 0) {
    return (
      <div className="wrap" style={{ paddingBlock: 32 }}>
        <ErrorCard
          title={translate(lang, "errorTitle")}
          message={error}
          retryLabel={translate(lang, "retry")}
          onRetry={() => fetchOrders(true)}
        />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="wrap">
        <div className="page-h">
          <h1>{translate(lang, "trackT")}</h1>
        </div>
        <EmptyState
          icon="truck"
          title={translate(lang, "noOrdersTitle")}
          description={translate(lang, "noOrders")}
          actionLabel={translate(lang, "startShop")}
          actionHref="/"
        />
      </div>
    );
  }

  const order = orders.find((o) => o.id === selectedOrderId) ?? orders[0];
  const store = storeMap.get(order.storeId);
  const zone = zoneMap.get(order.zoneId);
  const si = [0, 1, 1, 2, 3][order.status] ?? 0;
  const prog = getRideProgress(order, nowMs);
  const overall = [0.05, 0.3, 0.55, 0.55 + 0.45 * prog, 1][order.status] ?? 0.05;
  const mins = Math.max(
    order.status === 4 ? 0 : 2,
    Math.round(order.eta * (1 - overall))
  );
  const steps: ("t0" | "t1" | "t2" | "t3")[] = ["t0", "t1", "t2", "t3"];
  const driver = order.driver ?? null;

  return (
    <div className="wrap">
      <div className="page-h">
        <h1>{translate(lang, "trackT")}</h1>
        <div className="sp" />
        <label className="pill-sel">
          <span>{translate(lang, "pick")}</span>
          <select
            aria-label={translate(lang, "pick")}
            value={order.id}
            onChange={(e) => setSelectedOrderId(e.target.value)}
          >
            {orders.map((m) => {
              const st = storeMap.get(m.storeId);
              return (
                <option key={m.id} value={m.id}>
                  {m.id} · {st ? localizedName(st, lang) : m.storeId}
                </option>
              );
            })}
          </select>
        </label>
      </div>

      <div className="trk">
        <div className="card">
          <div className="note">
            {store ? localizedName(store, lang) : order.storeId} · {order.id}
          </div>
          <div className="eta num">
            {order.status === 4
              ? translate(lang, "delivered")
              : translate(lang, "minLeft", { n: mins })}
          </div>
          <div className="note">
            {order.status === 4
              ? zone
                ? localizedName(zone, lang)
                : order.zoneId
              : `${translate(lang, "arriving")} · ${
                  zone ? localizedName(zone, lang) : order.zoneId
                }`}
          </div>

          <ul className="tl">
            {steps.map((s, i) => {
              const isDone = i < si || order.status === 4;
              const isNow = !isDone && i === si;
              return (
                <li
                  key={s}
                  className={isDone ? "done" : isNow ? "now" : undefined}
                >
                  <span className="dot">{isDone ? "✓" : ""}</span>
                  <span>{translate(lang, s)}</span>
                </li>
              );
            })}
          </ul>

          <div className="drv">
            {driver ? (
              <>
                <span className="av">{driver.name.charAt(0)}</span>
                <div>
                  <b>{driver.name}</b>
                  <div className="note">
                    {translate(lang, "yourDriver")} ·{" "}
                    {translate(lang, driver.vehicle === "bike" ? "vBike" : "vCar")}
                  </div>
                </div>
              </>
            ) : (
              <div className="note">{translate(lang, "driverWait")}</div>
            )}
          </div>
        </div>

        <div className="card">
          <RouteMap
            categoryId={store?.categoryId ?? "food"}
            status={order.status}
            progress={prog}
          />
          <div
            style={{
              marginTop: 14,
              display: "flex",
              gap: "10px 24px",
              flexWrap: "wrap",
            }}
            className="sum num"
          >
            {order.paymentMethod ? (
              <div style={{ gap: 8 }}>
                <span className="note">{translate(lang, "paidWith")}</span>
                <b>
                  {translate(lang, order.paymentMethod)} ·{" "}
                  {translate(lang, order.paid ? "paid" : "payOnDel")}
                </b>
              </div>
            ) : (
              <div style={{ gap: 8 }}>
                <b>{translate(lang, "paymentComingSoonLine")}</b>
              </div>
            )}
            <div style={{ gap: 8 }}>
              <span className="note">{translate(lang, "total")}</span>
              <b>{formatMoney(order.total, lang)}</b>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
