import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Plus, Trash2, ArrowLeft } from "lucide-react";
import { createSpot } from "@/server/spots.functions";
import { CATEGORY_META, CATEGORY_ORDER, type Category } from "@/lib/spots";

export const Route = createFileRoute("/submit")({
  component: SubmitSpot,
});

interface MenuRow {
  section: string;
  name: string;
  description: string;
  price: string;
}

const emptyRow: MenuRow = { section: "", name: "", description: "", price: "" };

function SubmitSpot() {
  const navigate = useNavigate();
  const submit = useServerFn(createSpot);

  const [category, setCategory] = useState<Category>("restaurant");
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [address, setAddress] = useState("");
  const [priceLevel, setPriceLevel] = useState("$$");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [menu, setMenu] = useState<MenuRow[]>([{ ...emptyRow }]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const updateRow = (i: number, patch: Partial<MenuRow>) =>
    setMenu((rows) => rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const addRow = () => setMenu((rows) => [...rows, { ...emptyRow }]);
  const removeRow = (i: number) =>
    setMenu((rows) => rows.filter((_, idx) => idx !== i));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setError("Give the place a name.");

    const cleanMenu = menu
      .filter((r) => r.name.trim() && r.price.trim() !== "")
      .map((r) => ({
        section: r.section.trim() || "Menu",
        name: r.name.trim(),
        description: r.description.trim(),
        price: Number(r.price),
      }));

    if (cleanMenu.some((r) => !Number.isFinite(r.price) || r.price < 0)) {
      return setError("Menu prices must be valid numbers.");
    }

    setSaving(true);
    try {
      const spot = await submit({
        data: {
          name: name.trim(),
          category,
          tagline: tagline.trim(),
          description: description.trim(),
          address: address.trim(),
          neighborhood: neighborhood.trim(),
          imageUrl: imageUrl.trim(),
          priceLevel: priceLevel.trim() || "$$",
          menu: cleanMenu,
        },
      });
      navigate({ to: "/spots/$spotId", params: { spotId: String(spot.id) } });
    } catch (err) {
      setSaving(false);
      setError(err instanceof Error ? err.message : "Could not save the spot.");
    }
  };

  const accent = CATEGORY_META[category].color;

  return (
    <div className="mx-auto max-w-2xl px-6 pb-8"
      style={{ paddingTop: "calc(3.5rem + env(safe-area-inset-top, 0px))" }}>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft size={16} /> All places
      </Link>

      <h1 className="mt-4 text-2xl font-medium text-ink">
        Put a place on the map
      </h1>
      <p className="mt-2 text-ink-soft">
        Found somewhere worth sharing? Add the details below. A menu is optional
        — leave it blank for parks and hangouts.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-8">
        {/* Category */}
        <Field label="What kind of place is it?">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_ORDER.map((cat) => {
              const meta = CATEGORY_META[cat];
              const Icon = meta.icon;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors ${
                    active ? "text-paper" : "border-ink bg-card text-ink"
                  }`}
                  style={
                    active
                      ? { backgroundColor: meta.color, borderColor: meta.color }
                      : undefined
                  }
                >
                  <Icon size={16} />
                  {meta.label}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="Name">
          <Input value={name} onChange={setName} placeholder="e.g. Cinder & Rye" />
        </Field>

        <Field label="Tagline" hint="A short, punchy summary">
          <Input
            value={tagline}
            onChange={setTagline}
            placeholder="Wood-fired bistro & bakery"
          />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Neighborhood">
            <Input
              value={neighborhood}
              onChange={setNeighborhood}
              placeholder="Old Mill Quarter"
            />
          </Field>
          <Field label="Price level" hint="e.g. $, $$, $$$ or Free">
            <Input value={priceLevel} onChange={setPriceLevel} placeholder="$$" />
          </Field>
        </div>

        <Field label="Address">
          <Input
            value={address}
            onChange={setAddress}
            placeholder="14 Miller's Wynd"
          />
        </Field>

        <Field label="Photo URL" hint="Optional — we'll generate one if blank">
          <Input
            value={imageUrl}
            onChange={setImageUrl}
            placeholder="https://…"
          />
        </Field>

        <Field label="Description">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="What makes it special?"
            className="w-full resize-y rounded-3xl bg-paper-soft px-5 py-3.5 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ink"
          />
        </Field>

        {/* Menu */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="font-display text-xl font-semibold text-ink">
                Menu & prices
              </p>
              <p className="text-sm text-ink-soft">Optional. Add priced items.</p>
            </div>
          </div>

          <div className="space-y-4">
            {menu.map((row, i) => (
              <div
                key={i}
                className="rounded-2xl border border-line bg-card p-4"
              >
                <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
                  <Input
                    value={row.name}
                    onChange={(v) => updateRow(i, { name: v })}
                    placeholder="Item name"
                    compact
                  />
                  <Input
                    value={row.price}
                    onChange={(v) => updateRow(i, { price: v })}
                    placeholder="Price"
                    type="number"
                    compact
                  />
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-[160px_1fr]">
                  <Input
                    value={row.section}
                    onChange={(v) => updateRow(i, { section: v })}
                    placeholder="Section (e.g. Mains)"
                    compact
                  />
                  <Input
                    value={row.description}
                    onChange={(v) => updateRow(i, { description: v })}
                    placeholder="Short description"
                    compact
                  />
                </div>
                {menu.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(i)}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-clay"
                  >
                    <Trash2 size={15} /> Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addRow}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
          >
            <Plus size={16} /> Add menu item
          </button>
        </div>

        {error && (
          <p className="rounded-lg bg-clay/10 px-3 py-2.5 text-sm font-medium text-clay">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-full px-5 py-3.5 text-sm font-semibold text-paper transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          style={{ backgroundColor: accent }}
        >
          {saving ? "Publishing…" : "Publish spot"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-ink">{label}</span>
        {hint && <span className="text-xs text-ink-soft">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function Input({
  value,
  onChange,
  placeholder,
  type = "text",
  compact = false,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  compact?: boolean;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      step={type === "number" ? "0.01" : undefined}
      min={type === "number" ? "0" : undefined}
      className={`w-full rounded-3xl bg-paper-soft text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ink ${
        compact ? "px-3 py-2 text-sm" : "px-3.5 py-2.5"
      }`}
    />
  );
}
