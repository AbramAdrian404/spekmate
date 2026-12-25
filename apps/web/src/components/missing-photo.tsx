import { BrandLogo } from "./brand-logo";

/**
 * What a card shows when a laptop has no photo, or the photo will not load: the maker's own logo, quiet and centered.
 * Never a drawn laptop, which would look the same on every card and could pass for a picture of the product.
 * Model names in the data always start with the brand, so the first word is enough to find the logo.
 */
export function MissingPhoto({ name }: { name: string }) {
  const brand = name.trim().split(/\s+/)[0];
  return (
    <span aria-hidden="true" data-missing-photo="" className="grid size-full place-items-center p-4">
      <span className="flex h-7 max-w-28 items-center justify-center opacity-80">{brand ? <BrandLogo name={brand} className="!text-xl" /> : null}</span>
    </span>
  );
}
