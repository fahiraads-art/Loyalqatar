"use client";

import React, { useRef } from "react";
import { translate } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";
import { SvgIcon } from "./Icons";

export function Hero() {
  const lang = useAppStore((s) => s.lang);
  const q = useAppStore((s) => s.q);
  const setQuery = useAppStore((s) => s.setQuery);
  const setCat = useAppStore((s) => s.setCat);
  const freeOver = useAppStore((s) => s.settings.freeOver);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCat("all");
    inputRef.current?.focus();
  };

  return (
    <div className="hero">
      <div className="main">
        <h1>{translate(lang, "heroT")}</h1>
        <p>{translate(lang, "heroS")}</p>
        <form className="search" role="search" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            id="q"
            type="text"
            value={q}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={translate(lang, "searchPh")}
            aria-label={translate(lang, "search")}
          />
          <button className="btn pri" type="submit">
            {translate(lang, "search")}
          </button>
        </form>
      </div>

      <div className="side">
        <div className="perk">
          <i>
            <SvgIcon name="pin" size={18} />
          </i>
          <div>
            <b>{translate(lang, "perkA")}</b>
            <span>{translate(lang, "perkAd", { n: freeOver })}</span>
          </div>
        </div>
        <div className="perk">
          <i>
            <SvgIcon name="card" size={18} />
          </i>
          <div>
            <b>{translate(lang, "perkB")}</b>
            <span>{translate(lang, "perkBd")}</span>
          </div>
        </div>
        <div className="perk">
          <i>
            <SvgIcon name="star" size={18} />
          </i>
          <div>
            <b>{translate(lang, "perkC")}</b>
            <span>
              {translate(lang, "perkCd")}{" "}
              <span className="code">LOYAL10</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
