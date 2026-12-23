"use client";

import { useState } from "react";

const copy = {
  en: {
    switchTo: "العربية",
    title: "Branches",
    columns: ["Branch", "Inventory", "Sales"],
    rows: ["Branch A", "Branch B", "Branch C"],
  },
  ar: {
    switchTo: "English",
    title: "الفروع",
    columns: ["الفرع", "المخزون", "المبيعات"],
    rows: ["الفرع أ", "الفرع ب", "الفرع ج"],
  },
};
const bars = [
  [82, 64],
  [56, 91],
  [71, 38],
];

/** An illustration of the dashboard's language switch, not the client's own screens. */
export default function StoresDemo() {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const t = copy[lang];

  return (
    <div className="demo" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="demo-head">
        <strong>{t.title}</strong>
        <button
          type="button"
          lang={lang === "en" ? "ar" : "en"}
          onClick={() => setLang(lang === "en" ? "ar" : "en")}
        >
          {t.switchTo}
        </button>
      </div>
      <table>
        <thead>
          <tr>
            {t.columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((row, i) => (
            <tr key={row}>
              <th scope="row">{row}</th>
              {bars[i].map((value, j) => (
                <td key={j}>
                  <span className="bar" style={{ inlineSize: `${value}%` }} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
