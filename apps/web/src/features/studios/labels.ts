import type { Studio } from "@dance/schemas";

export type StudioIdentity = Pick<Studio, "id" | "name" | "city" | "country">;

export function studioDisplayLabel(studio: StudioIdentity, peers: readonly StudioIdentity[]) {
  const name = studio.name.trim().toLowerCase();
  const sameNamed = peers.filter(peer => peer.id !== studio.id && peer.name.trim().toLowerCase() === name);
  if (!sameNamed.length) return studio.name;

  const suffix = studio.id.slice(-8);
  const reference = sameNamed.some(peer => peer.id.endsWith(suffix)) ? studio.id : suffix;
  const details = [studio.city, studio.country, reference].filter(Boolean).join(", ");
  return `${studio.name} (${details})`;
}
