import { displayColorName } from './colorNames';

// Turns a chosen/snapshotted variant into a display string, e.g.
// "Color: Red / Size: M". Handles both the current generic shape
// ({variant_type, value, dependent_type, dependent_value}) and the old flat
// {color, size} shape still present on historical cart/order records from
// before this system existed — those were never migrated (migrating live
// order history is out of scope), so display code must keep understanding both.
// A Color axis's value may be a raw hex (picked via the ColorPicker) — it
// always resolves to its nearest preset name here, so a hex code never
// reaches a buyer-facing label.
export const variantLabel = (variant) => {
  if (!variant) return '';
  if (variant.variant_type) {
    const value = variant.variant_type === 'Color' ? displayColorName(variant.value) : variant.value;
    const dependentValue = variant.dependent_type === 'Color' ? displayColorName(variant.dependent_value) : variant.dependent_value;
    const parts = [
      value ? `${variant.variant_type}: ${value}` : '',
      dependentValue ? `${variant.dependent_type}: ${dependentValue}` : '',
    ].filter(Boolean);
    return parts.join(' / ');
  }
  return [variant.color, variant.size].filter(Boolean).join(' / ');
};

// A stable identity for a chosen variant, used to tell apart two cart lines
// for the same product in different variants (e.g. Red/M vs Blue/L) — see
// cartSlice.js's dedupe key.
export const variantKey = (variant) => {
  if (!variant) return '';
  if (variant.variant_type) {
    return `${variant.variant_type}:${variant.value}|${variant.dependent_type || ''}:${variant.dependent_value || ''}`;
  }
  return `color:${variant.color || ''}|size:${variant.size || ''}`;
};
