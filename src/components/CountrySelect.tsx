import { useMemo, useRef, useState } from "react";
import { COUNTRIES, COUNTRY_BY_CODE } from "../data/countries";

export default function CountrySelect({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (code: string) => void;
  placeholder: string;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const selected = value ? COUNTRY_BY_CODE[value] : null;

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const base = s
      ? COUNTRIES.filter(
          (c) => c.name.toLowerCase().includes(s) || c.code.toLowerCase().includes(s)
        )
      : COUNTRIES;
    return base.slice(0, 40);
  }, [q]);

  function pick(code: string) {
    onChange(code);
    setOpen(false);
    setQ("");
  }

  return (
    <div className="cs" ref={boxRef}>
      {selected && !open ? (
        <button type="button" className="cs-selected" onClick={() => setOpen(true)}>
          <span className="flag">{selected.flag}</span>
          <span className="cs-name">{selected.name}</span>
          <span className="cs-code">{selected.code}</span>
        </button>
      ) : (
        <input
          className="input"
          autoFocus={open}
          value={q}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
        />
      )}

      {open && (
        <div className="cs-list">
          {results.map((c) => (
            <button
              key={c.code}
              type="button"
              className="cs-item"
              onMouseDown={(e) => {
                e.preventDefault();
                pick(c.code);
              }}
            >
              <span className="flag">{c.flag}</span>
              <span className="cs-name">{c.name}</span>
              <span className="cs-code">{c.code}</span>
            </button>
          ))}
          {results.length === 0 && <div className="cs-empty">검색 결과 없음</div>}
        </div>
      )}
    </div>
  );
}
