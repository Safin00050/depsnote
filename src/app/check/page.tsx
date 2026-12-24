import { CheckClient } from "./CheckClient";

export default async function CheckPage({
  searchParams,
}: {
  searchParams: Promise<{ system?: string; name?: string; version?: string }>;
}) {
  const params = await searchParams;
  return (
    <CheckClient
      system={params.system ?? "npm"}
      name={params.name ?? ""}
      version={params.version ?? ""}
    />
  );
}
