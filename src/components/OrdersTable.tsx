"use client";

import React from "react";
import { localizedName, translate } from "@/lib/i18n";
import { formatMoney } from "@/lib/pricing";
import {
  useAppStore,
  type DriverDTO,
  type OrderDTO,
  type StoreDTO,
  type ZoneDTO,
} from "@/store/useAppStore";
import { EmptyState } from "./EmptyState";

interface OrdersTableProps {
  orders: OrderDTO[];
  drivers: DriverDTO[];
  storeMap: Map<string, StoreDTO>;
  zoneMap: Map<string, ZoneDTO>;
  busyOrderId: string | null;
  onAssignDriver: (orderId: string, driverId: string | null) => void;
  onAdvanceOrder: (orderId: string) => void;
}

export function OrdersTable({
  orders,
  drivers,
  storeMap,
  zoneMap,
  busyOrderId,
  onAssignDriver,
  onAdvanceOrder,
}: OrdersTableProps) {
  const lang = useAppStore((s) => s.lang);

  return (
    <div className="card">
      <h3>{translate(lang, "orders")}</h3>
      {orders.length === 0 ? (
        <EmptyState
          icon="truck"
          title={translate(lang, "noDeskOrdersTitle")}
          description={translate(lang, "noDeskOrders")}
          hint={translate(lang, "noDeskOrdersHint")}
        />
      ) : (
        <div className="tbl">
          <table>
            <thead>
              <tr>
                <th>{translate(lang, "colOrder")}</th>
                <th>{translate(lang, "colStore")}</th>
                <th>{translate(lang, "colZone")}</th>
                <th>{translate(lang, "colTotal")}</th>
                <th>{translate(lang, "colPay")}</th>
                <th>{translate(lang, "colStatus")}</th>
                <th>{translate(lang, "colDriver")}</th>
                <th>{translate(lang, "colAct")}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const st = storeMap.get(o.storeId);
                const z = zoneMap.get(o.zoneId);
                const statusKey = `st${o.status}` as
                  | "st0"
                  | "st1"
                  | "st2"
                  | "st3"
                  | "st4";
                const isBusy = busyOrderId === o.id;

                return (
                  <tr key={o.id} className={o.isMine ? "mine" : undefined}>
                    <td className="num">
                      <b>{o.id}</b>
                      <div className="note">{o.customerName}</div>
                    </td>
                    <td>{st ? localizedName(st, lang) : o.storeId}</td>
                    <td>{z ? localizedName(z, lang) : o.zoneId}</td>
                    <td className="num">{formatMoney(o.total, lang)}</td>
                    <td>
                      {o.paymentMethod ? (
                        <>
                          {translate(lang, o.paymentMethod)}
                          <div className="note">
                            {translate(lang, o.paid ? "paid" : "payOnDel")}
                          </div>
                        </>
                      ) : (
                        translate(lang, "comingSoon")
                      )}
                    </td>
                    <td>
                      <span className={`chip s${o.status}`}>
                        {translate(lang, statusKey)}
                      </span>
                    </td>
                    <td>
                      <select
                        aria-label={translate(lang, "colDriver")}
                        value={o.driverId ?? ""}
                        disabled={o.status >= 3 || isBusy}
                        onChange={(e) =>
                          onAssignDriver(o.id, e.target.value || null)
                        }
                      >
                        <option value="">{translate(lang, "unassigned")}</option>
                        {drivers.map((d) => {
                          const dis = d.state !== "free" && o.driverId !== d.id;
                          return (
                            <option key={d.id} value={d.id} disabled={dis}>
                              {d.name}
                            </option>
                          );
                        })}
                      </select>
                    </td>
                    <td>
                      {o.status < 4 ? (
                        <button
                          type="button"
                          className="btn sm"
                          disabled={isBusy}
                          onClick={() => onAdvanceOrder(o.id)}
                        >
                          {translate(lang, "advance")}
                        </button>
                      ) : (
                        <span className="note">{translate(lang, "done")}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
