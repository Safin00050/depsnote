"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { SYSTEMS } from "@/lib/types";

export function LookupForm({
  initialSystem = "npm",
  initialName = "",
  initialVersion = "",
}: {
  initialSystem?: string;
  initialName?: string;
  initialVersion?: string;
}) {
  const router = useRouter();
  const [system, setSystem] = useState(initialSystem);
  const [name, setName] = useState(initialName);
  const [version, setVersion] = useState(initialVersion);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams({ system, name: name.trim(), version: version.trim() });
    router.push(`/check?${params.toString()}`);
  }

  return (
    <form className="lookup" onSubmit={onSubmit}>
      <label>
        Ecosystem
        <select value={system} onChange={(event) => setSystem(event.target.value)}>
          {SYSTEMS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label>
        Package
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="@babel/core"
          autoComplete="off"
          required
        />
      </label>
      <label>
        Version
        <input
          value={version}
          onChange={(event) => setVersion(event.target.value)}
          placeholder="4.17.20"
          autoComplete="off"
          required
        />
      </label>
      <button className="btn" type="submit">
        Look up
      </button>
    </form>
  );
}
