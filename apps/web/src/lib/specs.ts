/**
 * Turns one configuration into rows of plain words for the detail page.
 * Pure functions on API data, so the wording can be tested without rendering anything.
 */
import { formatNumber, formatStorage } from "./format";
import { sentenceCase, storageTypeLabel, yesNo } from "./labels";
import type { ModelDetail, Variant } from "./types";

export interface SpecRow {
  label: string;
  /** null = not known. Rows marked `important` are still shown then, as "Belum diketahui". */
  value: string | null;
  detail?: string | null;
  important?: boolean;
  tier?: { value: number; meaning: string | null } | null;
}

export interface SpecGroup {
  id: string;
  title: string;
  rows: SpecRow[];
}

const present = <T,>(value: T | null | undefined): value is T => value !== null && value !== undefined && value !== ("" as unknown as T);

const join = (parts: Array<string | null | undefined | false>, separator = " · "): string | null => {
  const kept = parts.filter((part): part is string => Boolean(part));
  return kept.length > 0 ? kept.join(separator) : null;
};

export function portsText(ports: ModelDetail["ports"]): { value: string | null; missing: string | null } {
  const have: string[] = [];
  const missing: string[] = [];

  if (present(ports.usb_a_count) && ports.usb_a_count > 0) have.push(`${ports.usb_a_count} USB-A`);
  if (present(ports.usb_c_count) && ports.usb_c_count > 0) {
    const extras = join([ports.usb_c_kind, yesNo(ports.usb_c_charging) === "Ya" ? "bisa buat charging" : null], ", ");
    have.push(`${ports.usb_c_count} USB-C${extras ? ` (${extras})` : ""}`);
  }

  const optional: Array<[string | null | undefined, string, string]> = [
    [ports.hdmi, join(["HDMI", ports.hdmi_version?.replace(/^HDMI\s*/i, "")], " ") ?? "HDMI", "HDMI"],
    [ports.sd_card, "SD card reader", "SD card reader"],
    [ports.lan, "port LAN", "port LAN"],
  ];
  for (const [answer, yesText, noText] of optional) {
    const value = yesNo(answer);
    if (value === "Ya") have.push(yesText);
    if (value === "Nggak") missing.push(noText);
  }

  return { value: have.length > 0 ? have.join(", ") : null, missing: missing.length > 0 ? missing.join(", ") : null };
}

const GPU_KIND: Record<string, string> = { bawaan: "integrated", terpisah: "dedicated" };

export function buildSpecGroups(variant: Variant, model?: Pick<ModelDetail, "screen_inches" | "body_material" | "ports">): SpecGroup[] {
  const { specs } = variant;
  const { cpu, gpu, ram, storage, display } = specs;
  const batteries = specs.battery_options_wh ?? [];
  const ports = model ? portsText(model.ports) : { value: null, missing: null };

  const groups: SpecGroup[] = [
    {
      id: "cpu",
      title: "Prosesor",
      rows: [
        {
          label: "Prosesor",
          value: cpu?.name ?? null,
          detail: cpu?.plain,
          important: true,
          tier: cpu && present(cpu.tier) ? { value: cpu.tier, meaning: cpu.tier_meaning ?? null } : null,
        },
        { label: "Core / thread", value: cpu && present(cpu.cores) ? join([`${cpu.cores} core`, present(cpu.threads) ? `${cpu.threads} thread` : null], ", ") : null },
        {
          label: "Windows 11",
          value: cpu ? yesNo(cpu.windows11, "Supported", "Nggak di-support Microsoft") : null,
        },
      ],
    },
    {
      id: "gpu",
      title: "GPU",
      rows: [
        {
          label: "GPU",
          value: gpu ? join([gpu.name, gpu.kind ? `(${GPU_KIND[gpu.kind] ?? gpu.kind})` : null], " ") : null,
          detail: gpu?.plain,
          important: true,
          tier: gpu && present(gpu.tier) ? { value: gpu.tier, meaning: gpu.tier_meaning ?? null } : null,
        },
        { label: "VRAM", value: gpu && present(gpu.vram_gb) && gpu.vram_gb > 0 ? `${formatNumber(gpu.vram_gb)} GB` : null },
      ],
    },
    {
      id: "ram",
      title: "RAM",
      rows: [
        {
          label: "RAM",
          value: present(ram.gb) ? join([`${formatNumber(ram.gb)} GB`, ram.type, present(ram.speed_mts) ? `${formatNumber(ram.speed_mts)} MT/s` : null, ram.channel]) : null,
          detail: sentenceCase(ram.upgrade_note) + ".",
          important: true,
        },
      ],
    },
    {
      id: "storage",
      title: "Storage",
      rows: [
        {
          label: "Storage",
          value: present(storage.gb) ? join([formatStorage(storage.gb), storageTypeLabel(storage.type)]) : null,
          detail: sentenceCase(storage.upgrade_note) + ".",
          important: true,
        },
        { label: "Interface", value: join([storage.interface, storage.form_factor]) },
      ],
    },
    {
      id: "display",
      title: "Layar",
      rows: [
        { label: "Panel", value: display.panel ?? null, detail: display.panel_note, important: true },
        { label: "Ukuran", value: model && present(model.screen_inches) ? `${formatNumber(model.screen_inches)} inch` : null },
        { label: "Resolusi", value: display.resolution ?? null },
        { label: "Refresh rate", value: present(display.refresh_hz) ? `${formatNumber(display.refresh_hz)} Hz` : null },
        { label: "Touchscreen", value: yesNo(display.touch, "Ya", "Nggak") },
      ],
    },
    {
      id: "battery",
      title: "Baterai dan body",
      rows: [
        {
          label: "Baterai",
          value: batteries.length > 1 ? `${batteries.map(formatNumber).join(" atau ")} Wh` : present(specs.battery_wh) ? `${formatNumber(specs.battery_wh)} Wh` : null,
          detail: specs.battery_note,
        },
        { label: "Charger", value: present(specs.charger_w) ? `${formatNumber(specs.charger_w)} W` : null },
        { label: "Berat", value: present(specs.weight_kg) ? `${formatNumber(specs.weight_kg)} kg` : null },
        { label: "Material", value: model?.body_material ?? null },
      ],
    },
    {
      id: "connect",
      title: "Port dan konektivitas",
      rows: [
        { label: "Port", value: ports.value, detail: ports.missing ? `Nggak ada: ${ports.missing}.` : null },
        { label: "Wi-Fi", value: specs.wifi ?? null },
        { label: "Bluetooth", value: specs.bluetooth ?? null },
        { label: "Webcam", value: specs.webcam ?? null },
        { label: "Fingerprint", value: yesNo(specs.fingerprint, "Ada", "Nggak ada") },
        { label: "Backlit keyboard", value: yesNo(specs.backlit_keyboard, "Ada", "Nggak ada") },
      ],
    },
    {
      id: "system",
      title: "OS dan garansi",
      rows: [
        { label: "OS", value: join([specs.os, specs.os_edition], " ") },
        { label: "Microsoft Office", value: specs.office ?? null },
        {
          label: "Garansi",
          value: join([specs.warranty_type, present(specs.warranty_months) ? `${formatNumber(specs.warranty_months)} bulan` : null], ", "),
        },
        {
          label: "Garansi baterai",
          value: present(specs.battery_warranty_months) ? `${formatNumber(specs.battery_warranty_months)} bulan` : null,
        },
      ],
    },
    {
      id: "identity",
      title: "Info produk",
      rows: [
        { label: "Kode produk", value: variant.code ?? null },
        { label: "Tahun", value: present(variant.year) ? String(variant.year) : null },
        { label: "Pasar", value: variant.market ?? null },
        { label: "Segmen", value: variant.official_segment ?? null },
        { label: "Target user", value: variant.official_target ?? null },
      ],
    },
  ];

  return groups
    .map((group) => ({ ...group, rows: group.rows.filter((row) => row.value !== null || row.important) }))
    .filter((group) => group.rows.length > 0);
}

// --------------------------------------------------------------------------- //
// Upgrade facts, spelled out
// --------------------------------------------------------------------------- //
type Ram = Variant["specs"]["ram"];
type Storage = Variant["specs"]["storage"];

export function ramFacts(ram: Ram): string[] {
  const facts: string[] = [];
  if (present(ram.gb)) facts.push(`Terpasang ${formatNumber(ram.gb)} GB`);
  if (present(ram.soldered_gb) && ram.soldered_gb > 0) facts.push(`${formatNumber(ram.soldered_gb)} GB soldered`);
  if (present(ram.slots_total) && ram.slots_total > 0) {
    facts.push(`${ram.slots_total} slot${present(ram.slots_free) ? `, ${ram.slots_free} kosong` : ""}`);
  }
  if (present(ram.max_gb)) facts.push(`Maksimal ${formatNumber(ram.max_gb)} GB`);
  return facts;
}

export function storageFacts(storage: Storage): string[] {
  const facts: string[] = [];
  if (present(storage.gb)) facts.push(`Terpasang ${formatStorage(storage.gb)}`);
  if (present(storage.m2_slots_total) && storage.m2_slots_total > 0) {
    facts.push(`${storage.m2_slots_total} slot M.2${present(storage.m2_slots_free) ? `, ${storage.m2_slots_free} kosong` : ""}`);
  }
  const bay = yesNo(storage.bay_25_free);
  if (bay === "Ya") facts.push("Ada slot 2,5 inch kosong");
  if (bay === "Nggak") facts.push("Nggak ada slot 2,5 inch kosong");
  return facts;
}
