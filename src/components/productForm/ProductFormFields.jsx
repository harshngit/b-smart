import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useFloating, autoUpdate, offset, flip, shift } from '@floating-ui/react-dom';
import { HexColorPicker } from 'react-colorful';
import { ChevronDown, ChevronUp, ImagePlus, GripVertical, X, Plus, Check, Clock } from 'lucide-react';
import { CUSTOM_VALUE, getAllVariantTypeNames, getRecommendedVariantTypes, getVariantType } from '../../data/variantTypes';
import { swatchHexFor, displayColorName, isHexColor } from '../../utils/colorNames';

// CATEGORIES used to be hardcoded here — it's now fetched live from
// GET /marketplace-categories?type=product (see marketplaceCategoryService.js)
// by AddProduct.jsx / EditProduct.jsx, since categories are admin-managed now.
export const STATUS_OPTIONS = ['Draft', 'Active', 'Out of Stock'];
export const RETURN_POLICY_OPTIONS = ['7 Days Replacement', '10 Days Return', '15 Days Return', 'No Returns'];
export const WARRANTY_OPTIONS = ['None', '3 Months Manufacturer Warranty', '6 Months Manufacturer Warranty', '1 Year Manufacturer Warranty'];
export const COUNTRY_OPTIONS = ['India', 'China', 'USA', 'Other'];
export const WEIGHT_UNITS = ['kg', 'g', 'lb', 'oz'];
export const MAX_IMAGES = 10;
export const MAX_HIGHLIGHTS = 5;
export const SWATCHES = [
  { name: 'Brown', hex: '#8B5E3C' },
  { name: 'Black', hex: '#111111' },
  { name: 'Tan',   hex: '#C9A27E' },
  { name: 'Beige', hex: '#E8DCC8' },
  { name: 'Red',   hex: '#E24C4C' },
  { name: 'Blue',  hex: '#3B6FE2' },
];

// [appearance:textfield] + the two webkit rules hide the native number-input
// spin buttons — the field still only accepts numbers, just without the arrows.
export const inputCls = "w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#fa3f5e]/20 focus:border-[#fa3f5e] dark:text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";
export const labelCls = "text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block";

// ─── Required-field marker — every "*" next to a label renders through this ───
export const Req = () => <span className="text-red-500">*</span>;

// ─── Stepper ────────────────────────────────────────────────────────────────────
export const Stepper = ({ steps, active, onStepClick }) => (
  <div className="flex items-center mb-6">
    {steps.map((step, i) => (
      <React.Fragment key={step.label}>
        <button
          type="button"
          onClick={() => onStepClick(i + 1)}
          className="flex items-center gap-2.5 text-left"
        >
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
              i + 1 <= active ? 'bg-[#fa3f5e] text-white' : 'bg-white dark:bg-gray-900 border-2 border-gray-300 dark:border-gray-700 text-gray-400'
            }`}
          >
            {i + 1}
          </span>
          <span className="hidden sm:block">
            <span className={`block text-sm font-semibold ${i + 1 === active ? 'text-[#fa3f5e]' : 'text-gray-700 dark:text-gray-300'}`}>
              {step.label}
            </span>
            <span className="block text-xs text-gray-400 dark:text-gray-500">{step.subtitle}</span>
          </span>
        </button>
        {i < steps.length - 1 && <div className="flex-1 border-t-2 border-dotted border-gray-200 dark:border-gray-800 mx-4" />}
      </React.Fragment>
    ))}
  </div>
);

// ─── Numbered, collapsible section card ────────────────────────────────────────
export const SectionCard = React.forwardRef(({ step, title, children, defaultOpen = true }, ref) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div ref={ref} className="border border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-950 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4"
      >
        <h2 className="text-base font-bold text-gray-900 dark:text-white">{step}. {title}</h2>
        {open ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
      </button>
      {open && <div className="px-5 pb-5 space-y-4">{children}</div>}
    </div>
  );
});
SectionCard.displayName = 'SectionCard';

// ─── Color picker: swatch button opens a react-colorful popover ───────────────
// `value` is a hex string (e.g. "#8B5E3C"), not a preset name — pick any color.
// The popover renders through a portal into document.body so it can't be
// clipped by a scrollable ancestor (e.g. the variants table's overflow-x-auto).
export const ColorPicker = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [hexInput, setHexInput] = useState(value);
  const popoverRef = useRef(null);

  const { refs, floatingStyles } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: 'bottom-start',
    whileElementsMounted: autoUpdate,
    middleware: [offset(4), flip(), shift({ padding: 8 })],
  });

  useEffect(() => { setHexInput(value); }, [value]);

  useEffect(() => {
    if (!open) return undefined;
    const handler = (e) => {
      if (refs.reference.current?.contains?.(e.target)) return;
      if (popoverRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, refs.reference]);

  const commitHex = (raw) => {
    const hex = raw.startsWith('#') ? raw : `#${raw}`;
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) onChange(hex);
  };

  return (
    <>
      <button
        ref={refs.setReference}
        type="button"
        onClick={() => setOpen((o) => !o)}
        title={value}
        className="w-9 h-9 rounded-lg border border-gray-200 dark:border-gray-700 flex-shrink-0"
        style={{ backgroundColor: value }}
      />
      {open && createPortal(
        <div
          ref={(node) => { refs.setFloating(node); popoverRef.current = node; }}
          style={floatingStyles}
          className="p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-xl z-50 w-48"
        >
          <HexColorPicker color={value} onChange={onChange} style={{ width: '100%', height: 140 }} />
          <input
            value={hexInput}
            onChange={(e) => setHexInput(e.target.value)}
            onBlur={(e) => commitHex(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') commitHex(e.target.value); }}
            placeholder="#8B5E3C"
            className="w-full mt-2 px-2 py-1.5 text-xs font-mono bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-[#fa3f5e]/20 focus:border-[#fa3f5e] dark:text-white"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {SWATCHES.map((s) => (
              <button
                key={s.name}
                type="button"
                title={s.name}
                onClick={() => onChange(s.hex)}
                className={`w-6 h-6 rounded-full flex-shrink-0 border border-black/10 transition-all ${
                  value.toLowerCase() === s.hex.toLowerCase() ? 'ring-2 ring-offset-1 ring-[#fa3f5e] dark:ring-offset-gray-900' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: s.hex }}
              />
            ))}
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

// ─── Checkbox ───────────────────────────────────────────────────────────────────
export const Checkbox = ({ checked, onChange, label }) => (
  <label className="flex items-center gap-2 cursor-pointer select-none">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="w-4 h-4 rounded border-gray-300 dark:border-gray-700 text-[#fa3f5e] accent-[#fa3f5e] focus:ring-2 focus:ring-[#fa3f5e]/30"
    />
    {label && <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>}
  </label>
);

// ─── Dimensions: Length x Width x Height, each with a "cm" unit ────────────────
export const DimensionsInput = ({ length, width, height, onChange }) => (
  <div>
    <label className={labelCls}>Dimensions (L x W x H) <Req /></label>
    <div className="grid grid-cols-3 gap-2">
      {[
        { key: 'length', value: length, placeholder: 'L' },
        { key: 'width', value: width, placeholder: 'W' },
        { key: 'height', value: height, placeholder: 'H' },
      ].map(({ key, value, placeholder }) => (
        <div key={key} className="relative">
          <input
            type="number" min="0" step="0.1"
            value={value}
            onChange={(e) => onChange(key, e.target.value)}
            required
            placeholder={placeholder}
            className={`${inputCls} pr-8`}
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">cm</span>
        </div>
      ))}
    </div>
  </div>
);

// Best-effort parse of a legacy "32 x 24 x 12 cm" / "32cm x 24cm x 12cm" style
// string back into three numbers, for editing products created before this field split.
export const parseDimensions = (str) => {
  const nums = (str || '').match(/[\d.]+/g) || [];
  return { length: nums[0] || '', width: nums[1] || '', height: nums[2] || '' };
};

// Best-effort parse of a legacy "0.75" (plain number) or "0.75 kg" (value + unit)
// package weight back into its two parts, for editing products created before the unit split.
export const parseWeight = (raw) => {
  const str = String(raw ?? '');
  const match = str.match(/^([\d.]+)\s*([a-zA-Z]*)/);
  const value = match?.[1] || '';
  const unit = match?.[2]?.toLowerCase();
  return { value, unit: WEIGHT_UNITS.includes(unit) ? unit : 'kg' };
};

// ─── Custom dropdown ────────────────────────────────────────────────────────────
export const Dropdown = ({ label, value, options, onChange, className = '', labelClassName = labelCls }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className={className}>
      {label && <label className={labelClassName}>{label}</label>}
      <div ref={ref} className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 bg-white dark:bg-gray-900 border rounded-lg text-sm text-left transition-all ${
            open ? 'border-[#fa3f5e] ring-2 ring-[#fa3f5e]/20' : 'border-gray-200 dark:border-gray-800'
          }`}
        >
          <span className="text-gray-900 dark:text-white truncate">{value}</span>
          <ChevronDown size={16} className={`text-gray-400 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-xl z-20 overflow-hidden max-h-56 overflow-y-auto">
            {options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => { onChange(opt); setOpen(false); }}
                className={`w-full text-left px-3.5 py-2.5 text-sm transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${
                  value === opt ? 'text-[#fa3f5e] font-semibold bg-pink-50 dark:bg-gray-800' : 'text-gray-700 dark:text-gray-200'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Optional, multi-select tag chips (e.g. "25% off", "New") ─────────────────
// Unlike Dropdown/Category, nothing here is required — a seller may pick
// zero, one, or several. `options` is the admin-managed tag list for this
// listing type (see marketplaceTagService.js); `value` is the array of
// currently-selected tag names.
export const TagPicker = ({ label = 'Tags (optional)', value = [], options = [], onChange }) => {
  const toggle = (name) => {
    onChange(value.includes(name) ? value.filter((t) => t !== name) : [...value, name]);
  };

  return (
    <div>
      {label && <label className={labelCls}>{label}</label>}
      {options.length === 0 ? (
        <p className="text-xs text-gray-400">No tags available yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {options.map((opt) => {
            const active = value.includes(opt.name);
            return (
              <button
                key={opt._id || opt.name}
                type="button"
                onClick={() => toggle(opt.name)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-[#fa3f5e] border-[#fa3f5e] text-white'
                    : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:border-[#fa3f5e]'
                }`}
              >
                {opt.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── Package weight: number + selectable unit (kg / g / lb / oz) ──────────────
export const WeightInput = ({ value, unit, onValueChange, onUnitChange }) => (
  <div>
    <label className={labelCls}>Package Weight <Req /></label>
    <div className="flex gap-2">
      <input
        type="number" min="0" step="0.01"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        required
        placeholder="0"
        className={inputCls}
      />
      <Dropdown className="w-20 flex-shrink-0" value={unit} options={WEIGHT_UNITS} onChange={onUnitChange} />
    </div>
  </div>
);

// ─── Key Highlights (max N, reorder handle is decorative) ─────────────────────
export const HighlightsList = ({ items, onChange, max = MAX_HIGHLIGHTS, placeholder = 'e.g. Premium full-grain leather for durability' }) => {
  const update = (i, val) => onChange(items.map((h, idx) => (idx === i ? val : h)));
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));
  const add = () => onChange([...items, '']);

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className={labelCls.replace('mb-1.5 block', '')}>Key Highlights <Req /></label>
      </div>
      <div className="space-y-2">
        {items.map((h, i) => (
          <div key={i} className="flex items-center gap-2">
            <GripVertical size={14} className="text-gray-300 dark:text-gray-600 flex-shrink-0" />
            <input
              value={h}
              onChange={(e) => update(i, e.target.value)}
              placeholder={placeholder}
              className={inputCls}
            />
            <button type="button" onClick={() => remove(i)} className="text-gray-400 hover:text-red-500 flex-shrink-0">
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      {items.length < max && (
        <div className="flex items-center gap-2 mt-2">
          <button type="button" onClick={add} className="flex items-center gap-1 text-xs font-semibold text-[#fa3f5e] hover:text-insta-purple">
            <Plus size={13} /> Add Highlight
          </button>
          <span className="text-xs text-gray-400 dark:text-gray-500">(Max {max})</span>
        </div>
      )}
    </div>
  );
};

// ─── Variants — generic variant-type system (Product Details section) ─────────
// One row per primary value (e.g. "Color: Red"), optionally with a dependent
// axis (e.g. "Size") whose available values for THAT row live in
// dependentValues. Stock/price apply per row (every dependent value under a
// row shares the row's stock/price) — see src/data/variantTypes.js for the
// master list of the 70 variant types this picks from, and docs/ for the
// full design writeup.
export const emptyVariantRow = (value, dependentValues = [], index = 0) => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  value,
  dependentValues,
  stock: '',
  price: '',
  image: null,
  isDefault: index === 0,
  isActive: true,
});

// A wrap-grid of checkboxes for one variant type's values — handles the
// "Custom" entry specially: checking it reveals a text field, and typed
// values get pushed into `selected` as their own chip rather than storing
// the literal word "Custom". For the Color type (`isColor`), preset chips
// get a swatch dot and "Custom" is replaced with the ColorPicker — a seller
// picks an exact shade instead of typing a color name, and the chip stores
// its hex (variantLabel.js resolves that hex back to a readable name
// wherever it's displayed, so a buyer never sees raw hex text).
const VariantValueChecklist = ({ values, selected, onChange, isColor = false }) => {
  const [customText, setCustomText] = useState('');
  const [customHex, setCustomHex] = useState('#8B5E3C');
  const chipValues = isColor ? values.filter((v) => v !== CUSTOM_VALUE) : values;
  const customValues = selected.filter((v) => !values.includes(v) || v === CUSTOM_VALUE).filter((v) => v !== CUSTOM_VALUE);
  const toggle = (value) => {
    if (value === CUSTOM_VALUE) return; // handled via the text field/color picker instead
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);
  };
  const addCustomText = () => {
    const trimmed = customText.trim();
    if (!trimmed || selected.includes(trimmed)) return;
    onChange([...selected, trimmed]);
    setCustomText('');
  };
  const addCustomColor = () => {
    if (!customHex || selected.includes(customHex)) return;
    onChange([...selected, customHex]);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      {chipValues.map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => (value === CUSTOM_VALUE ? document.getElementById(`custom-value-input-${values.join('')}`)?.focus() : toggle(value))}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            selected.includes(value) ? 'border-[#fa3f5e] bg-[#fa3f5e] text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-[#fa3f5e] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300'
          }`}
        >
          {isColor && <span className="h-3 w-3 rounded-full border border-black/10 flex-shrink-0" style={{ backgroundColor: swatchHexFor(value) }} />}
          {value}
        </button>
      ))}
      {customValues.map((value) => (
        <span key={value} title={isColor && isHexColor(value) ? value : undefined} className="flex items-center gap-1.5 rounded-full border border-[#fa3f5e] bg-[#fa3f5e] px-3 py-1.5 text-xs font-semibold text-white">
          {isColor && <span className="h-3 w-3 rounded-full border border-white/40 flex-shrink-0" style={{ backgroundColor: swatchHexFor(value) }} />}
          {isColor ? displayColorName(value) : value}
          <button type="button" onClick={() => onChange(selected.filter((v) => v !== value))} aria-label={`Remove ${value}`}><X size={11} /></button>
        </span>
      ))}
      {isColor ? (
        <span className="flex items-center gap-1.5">
          <ColorPicker value={customHex} onChange={setCustomHex} />
          <button type="button" onClick={addCustomColor} className="flex h-9 items-center gap-1 rounded-full border border-gray-200 px-2.5 text-xs font-semibold text-gray-500 hover:border-[#fa3f5e] hover:text-[#fa3f5e] dark:border-gray-700">
            <Plus size={13} /> Add color
          </button>
        </span>
      ) : values.includes(CUSTOM_VALUE) && (
        <span className="flex items-center gap-1">
          <input
            id={`custom-value-input-${values.join('')}`}
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomText(); } }}
            placeholder="Type a value..."
            className="h-8 w-32 rounded-full border border-gray-200 bg-white px-3 text-xs focus:outline-none focus:border-[#fa3f5e] dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <button type="button" onClick={addCustomText} className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-[#fa3f5e] hover:text-[#fa3f5e] dark:border-gray-700"><Plus size={13} /></button>
        </span>
      )}
    </div>
  );
};

// A proper custom-styled dropdown for picking a variant type (reuses the
// same click-to-open pattern as `Dropdown` above, instead of a native
// browser <select> — which renders as an ugly, inconsistent full-height
// list box on some systems and doesn't match the rest of this form's
// styling). The options panel renders through a portal into document.body
// (same fix as ColorPicker above) — otherwise it gets clipped by
// SectionCard's `overflow-hidden` whenever it opens near the bottom of a
// section. Defaults to a category-filtered shortlist with a "Show all
// variant types" escape hatch so a seller is never blocked if their
// category doesn't have a good mapping yet.
const VariantTypeDropdown = ({ category, value, onChange, exclude = [], placeholder }) => {
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [width, setWidth] = useState(0);
  const panelRef = useRef(null);

  const { refs, floatingStyles } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: 'bottom-start',
    whileElementsMounted: autoUpdate,
    middleware: [offset(4), flip(), shift({ padding: 8 })],
  });

  useEffect(() => {
    if (open && refs.reference.current) setWidth(refs.reference.current.offsetWidth);
  }, [open, refs.reference]);

  useEffect(() => {
    if (!open) return undefined;
    const handler = (e) => {
      if (refs.reference.current?.contains?.(e.target)) return;
      if (panelRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, refs.reference]);

  const options = (showAll ? getAllVariantTypeNames() : getRecommendedVariantTypes(category)).filter((name) => !exclude.includes(name));

  return (
    <div>
      <button
        ref={refs.setReference}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 bg-white dark:bg-gray-900 border rounded-lg text-sm text-left transition-all ${
          open ? 'border-[#fa3f5e] ring-2 ring-[#fa3f5e]/20' : 'border-gray-200 dark:border-gray-800'
        }`}
      >
        <span className={value ? 'text-gray-900 dark:text-white truncate' : 'text-gray-400 truncate'}>{value || placeholder || 'Select a variant type...'}</span>
        <ChevronDown size={16} className={`text-gray-400 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && createPortal(
        <div
          ref={(node) => { refs.setFloating(node); panelRef.current = node; }}
          style={{ ...floatingStyles, width }}
          className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-xl z-50 overflow-hidden max-h-56 overflow-y-auto"
        >
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => { onChange(opt); setOpen(false); }}
              className={`w-full text-left px-3.5 py-2.5 text-sm transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${
                value === opt ? 'text-[#fa3f5e] font-semibold bg-pink-50 dark:bg-gray-800' : 'text-gray-700 dark:text-gray-200'
              }`}
            >
              {opt}
            </button>
          ))}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setShowAll((s) => !s); }}
            className="w-full border-t border-gray-100 dark:border-gray-800 px-3.5 py-2 text-left text-[11px] font-semibold text-[#fa3f5e] hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {showAll ? 'Show recommended types only' : 'Show all variant types'}
          </button>
        </div>,
        document.body
      )}
    </div>
  );
};

// A numbered step heading — matches the rest of the app's Stepper/SectionCard
// visual language, so building variants reads as a short guided sequence
// instead of one dense wall of controls.
const VariantStep = ({ number, title, hint, children }) => (
  <div>
    <div className="flex items-center gap-2 mb-2">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#fa3f5e] text-xs font-bold text-white">{number}</span>
      <p className="text-sm font-bold text-gray-900 dark:text-white">{title}</p>
      {hint && <span className="text-xs font-normal text-gray-400">{hint}</span>}
    </div>
    <div className="ml-8">{children}</div>
  </div>
);

export const VariantBuilder = ({ category, variants, onChange }) => {
  const enabled = variants.length > 0;
  const [variantType, setVariantType] = useState(() => variants[0]?.variantType || '');
  const [selectedValues, setSelectedValues] = useState(() => [...new Set(variants.map((v) => v.value).filter(Boolean))]);
  const [wantsDependent, setWantsDependent] = useState(() => Boolean(variants[0]?.dependentType));
  const [dependentType, setDependentType] = useState(() => variants[0]?.dependentType || '');
  const [selectedDependentValues, setSelectedDependentValues] = useState(() => [...new Set(variants.flatMap((v) => v.dependentValues || []))]);
  const [combinationsByValue, setCombinationsByValue] = useState(() => Object.fromEntries(variants.map((v) => [v.value, v.dependentValues || []])));

  const typeDef = variantType ? getVariantType(variantType) : null;
  const dependentTypeDef = dependentType ? getVariantType(dependentType) : null;

  const toggleEnabled = () => {
    if (enabled) {
      onChange([]);
      setVariantType(''); setSelectedValues([]); setWantsDependent(false); setDependentType(''); setSelectedDependentValues([]); setCombinationsByValue({});
    } else {
      onChange([emptyVariantRow('')]);
    }
  };

  const generateCombinations = () => {
    const rows = selectedValues.map((value, index) => {
      const existing = variants.find((v) => v.value === value);
      return {
        ...(existing || emptyVariantRow(value, [], index)),
        value,
        variantType,
        dependentType: wantsDependent ? dependentType : '',
        dependentValues: wantsDependent ? (combinationsByValue[value] || []) : [],
      };
    });
    if (rows.length && !rows.some((r) => r.isDefault)) rows[0].isDefault = true;
    onChange(rows);
  };

  const updateRow = (id, patch) => onChange(variants.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  const setDefaultRow = (id) => onChange(variants.map((v) => ({ ...v, isDefault: v.id === id })));
  const removeRow = (id) => {
    const row = variants.find((v) => v.id === id);
    onChange(variants.filter((v) => v.id !== id));
    if (row) {
      setSelectedValues((vals) => vals.filter((v) => v !== row.value));
      setCombinationsByValue((c) => { const next = { ...c }; delete next[row.value]; return next; });
    }
  };

  const canGenerate = selectedValues.length > 0 && (!wantsDependent || selectedDependentValues.length > 0);

  return (
    <div>
      <label className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 px-3.5 py-2.5 dark:border-gray-800">
        <span className={labelCls + ' mb-0'}>This product has multiple variants</span>
        <input type="checkbox" checked={enabled} onChange={toggleEnabled} className="h-4 w-4 accent-[#fa3f5e]" />
      </label>

      {enabled && (
        <div className="mt-3 space-y-5 rounded-lg border border-gray-200 p-4 dark:border-gray-800">
          <VariantStep number={1} title="What varies?" hint="e.g. Color, Size, Material">
            <VariantTypeDropdown category={category} value={variantType} onChange={(v) => { setVariantType(v); setSelectedValues([]); }} placeholder="Choose a variant type" />
          </VariantStep>

          {typeDef && (
            <VariantStep number={2} title={`Which ${variantType.toLowerCase()}s do you offer?`} hint="tap to select, multiple allowed">
              <VariantValueChecklist values={typeDef.values} selected={selectedValues} onChange={setSelectedValues} isColor={variantType === 'Color'} />
            </VariantStep>
          )}

          {selectedValues.length > 0 && (
            <VariantStep number={3} title="Does each one come in more than one option?" hint={`optional — e.g. each ${variantType} also comes in different Sizes`}>
              <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 mb-3">
                <input
                  type="checkbox"
                  checked={wantsDependent}
                  onChange={(e) => { setWantsDependent(e.target.checked); if (!e.target.checked) { setDependentType(''); setSelectedDependentValues([]); setCombinationsByValue({}); } }}
                  className="h-4 w-4 accent-[#fa3f5e]"
                />
                Yes, add a second variant type
              </label>
              {wantsDependent && (
                <VariantTypeDropdown category={category} value={dependentType} onChange={(v) => { setDependentType(v); setSelectedDependentValues([]); setCombinationsByValue({}); }} exclude={[variantType]} placeholder="Choose a second variant type" />
              )}
            </VariantStep>
          )}

          {wantsDependent && dependentTypeDef && (
            <VariantStep number={4} title={`Which ${dependentType.toLowerCase()}s do you offer?`} hint="tap to select, multiple allowed">
              <VariantValueChecklist values={dependentTypeDef.values} selected={selectedDependentValues} onChange={setSelectedDependentValues} isColor={dependentType === 'Color'} />
            </VariantStep>
          )}

          {wantsDependent && dependentTypeDef && selectedDependentValues.length > 0 && (
            <VariantStep number={5} title="Match them up" hint={`pick which ${dependentType.toLowerCase()} is available for each ${variantType.toLowerCase()}`}>
              <div className="space-y-3">
                {selectedValues.map((value) => (
                  <div key={value} className="rounded-lg bg-gray-50 p-2.5 dark:bg-gray-900">
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-gray-300">
                      {variantType === 'Color' && <span className="h-3 w-3 rounded-full border border-black/10 flex-shrink-0" style={{ backgroundColor: swatchHexFor(value) }} />}
                      {variantType}: {variantType === 'Color' ? displayColorName(value) : value}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedDependentValues.map((dv) => {
                        const checked = (combinationsByValue[value] || []).includes(dv);
                        return (
                          <label key={dv} className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs dark:border-gray-700 dark:bg-gray-800">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => setCombinationsByValue((c) => ({
                                ...c,
                                [value]: e.target.checked ? [...(c[value] || []), dv] : (c[value] || []).filter((x) => x !== dv),
                              }))}
                              className="h-3.5 w-3.5 accent-[#fa3f5e]"
                            />
                            {dependentType === 'Color' && <span className="h-3 w-3 rounded-full border border-black/10 flex-shrink-0" style={{ backgroundColor: swatchHexFor(dv) }} />}
                            {dependentType === 'Color' ? displayColorName(dv) : dv}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </VariantStep>
          )}

          {canGenerate && (
            <VariantStep number={wantsDependent ? 6 : 4} title="Set stock & price" hint="generates one row per option below to fill in">
              <button type="button" onClick={generateCombinations} className="rounded-lg bg-gradient-to-r from-insta-purple via-insta-pink to-insta-orange px-4 py-2.5 text-sm font-bold text-white">
                Generate Rows
              </button>
            </VariantStep>
          )}

          {variants.length > 0 && variants.some((v) => v.value) && (
            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">
                    <th className="p-2.5">Default</th>
                    <th className="p-2.5">Active</th>
                    <th className="p-2.5">Image</th>
                    <th className="p-2.5">{variantType || 'Value'}</th>
                    {wantsDependent && dependentType && <th className="p-2.5">{dependentType}</th>}
                    <th className="p-2.5">Stock</th>
                    <th className="p-2.5">Price (₹)</th>
                    <th className="p-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {variants.filter((v) => v.value).map((v) => (
                    <tr key={v.id} className="border-t border-gray-100 dark:border-gray-800">
                      <td className="p-2.5"><input type="radio" name="default-variant" checked={v.isDefault} onChange={() => setDefaultRow(v.id)} className="h-4 w-4 accent-[#fa3f5e]" /></td>
                      <td className="p-2.5"><input type="checkbox" checked={v.isActive !== false} onChange={(e) => updateRow(v.id, { isActive: e.target.checked })} className="h-4 w-4 accent-[#fa3f5e]" /></td>
                      <td className="p-2.5"><VariantImagePicker image={v.image} onChange={(image) => updateRow(v.id, { image })} label={`${v.value} image`} /></td>
                      <td className="p-2.5 font-semibold text-gray-900 dark:text-white">
                        <span className="flex items-center gap-1.5">
                          {variantType === 'Color' && <span className="h-3 w-3 rounded-full border border-black/10 flex-shrink-0" style={{ backgroundColor: swatchHexFor(v.value) }} />}
                          {variantType === 'Color' ? displayColorName(v.value) : v.value}
                        </span>
                      </td>
                      {wantsDependent && dependentType && (
                        <td className="p-2.5 min-w-[140px] text-xs text-gray-500 dark:text-gray-400">
                          {(v.dependentValues || []).length ? (v.dependentValues || []).map((dv) => dependentType === 'Color' ? displayColorName(dv) : dv).join(', ') : '—'}
                        </td>
                      )}
                      <td className="p-2.5 min-w-[90px]"><input type="number" min="0" value={v.stock} onChange={(e) => updateRow(v.id, { stock: e.target.value })} placeholder="0" className={inputCls} /></td>
                      <td className="p-2.5 min-w-[100px]"><input type="number" min="0" step="1" value={v.price} onChange={(e) => updateRow(v.id, { price: e.target.value })} placeholder="0" className={inputCls} /></td>
                      <td className="p-2.5"><button type="button" onClick={() => removeRow(v.id)} className="text-gray-400 hover:text-red-500"><X size={16} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Single-image picker for a variant row. Mirrors ServiceForm.jsx's
// SubserviceImagePicker — {file, url} for a new upload, {url} for an
// already-saved image, so prepareVariantImages can handle both the same
// way the main product gallery's prepareProductImages does.
function VariantImagePicker({ image, onChange, label }) {
  const inputRef = useRef(null);
  const handleFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    onChange({ file, url: URL.createObjectURL(file) });
  };
  return (
    <div className="relative h-11 w-11">
      <input ref={inputRef} type="file" accept="image/*" className="hidden" aria-label={label} onChange={handleFile} />
      <button type="button" onClick={() => inputRef.current?.click()} className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 text-gray-400 hover:border-[#fa3f5e] dark:border-gray-800 dark:bg-gray-900">
        {image?.url ? <img src={image.url} alt="" className="h-full w-full object-cover" /> : <ImagePlus size={15} />}
      </button>
      {image?.url && (
        <button type="button" aria-label={`Remove ${label}`} onClick={() => onChange(null)} className="absolute -right-1.5 -top-1.5 rounded-full border border-gray-200 bg-white p-0.5 text-gray-400 hover:text-red-500 dark:border-gray-700 dark:bg-gray-900">
          <X size={10} />
        </button>
      )}
    </div>
  );
}

// ─── Product image gallery: main preview + thumbnail strip ─────────────────────
export const ImageGallery = ({ images, mainIndex, onSetMain, onAdd, onRemove, fileInputRef, onDrop, onDragOver, onDragLeave, isDragging, label = <>Product Images <Req /></> }) => (
  <div>
    <label className={labelCls}>{label}</label>
    <div
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      className={`rounded-xl border-2 border-dashed overflow-hidden ${isDragging ? 'border-[#fa3f5e] bg-pink-50 dark:bg-gray-900' : 'border-gray-200 dark:border-gray-800'}`}
    >
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="w-full aspect-square bg-gray-50 dark:bg-gray-900 flex items-center justify-center relative"
      >
        {images.length > 0 ? (
          <>
            <img src={images[mainIndex]?.url} alt="" className="w-full h-full object-cover" />
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-semibold">Main</span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-2 text-gray-400">
            <ImagePlus size={28} />
            <span className="text-xs font-medium">Click or drag images here</span>
          </span>
        )}
        <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={onAdd} />
      </button>
    </div>
    {images.length > 0 && (
      <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
        {images.map((img, i) => (
          <div key={img.id} className="relative flex-shrink-0">
            <button
              type="button"
              onClick={() => onSetMain(i)}
              className={`w-14 h-14 rounded-lg overflow-hidden border-2 ${i === mainIndex ? 'border-[#fa3f5e]' : 'border-transparent'}`}
            >
              <img src={img.url} alt="" className="w-full h-full object-cover" />
            </button>
            <button
              type="button"
              onClick={() => onRemove(img.id)}
              className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-black/70 text-white flex items-center justify-center"
            >
              <X size={10} />
            </button>
          </div>
        ))}
        {images.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Add more images"
            className="w-14 h-14 rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400 hover:border-[#fa3f5e] hover:text-[#fa3f5e] transition-colors flex-shrink-0"
          >
            <Plus size={20} />
          </button>
        )}
      </div>
    )}
  </div>
);

// ─── Listing completeness checklist ────────────────────────────────────────────
export const CompletenessCard = ({ sections }) => {
  const doneCount = sections.filter((s) => s.done).length;
  const pct = Math.round((doneCount / sections.length) * 100);

  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-bold text-gray-900 dark:text-white">Listing completeness</h2>
        <span className="text-sm font-bold text-[#fa3f5e]">{pct}%</span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-gray-800 mb-4 overflow-hidden">
        <div className="h-full bg-[#fa3f5e] transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="space-y-2 mb-3">
        {sections.map((s) => (
          <div key={s.label} className="flex items-center gap-2 text-sm">
            <span className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${s.done ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700'}`}>
              {s.done && <Check size={11} className="text-white" />}
            </span>
            <span className={s.done ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'}>{s.label}</span>
          </div>
        ))}
      </div>
      {pct === 100 && (
        <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-lg px-3 py-2">
          Great! Your listing is complete and ready to publish.
        </p>
      )}
    </div>
  );
};

// ─── Number stepper — a plain number input with always-visible +/- arrows ─────
export const NumberStepper = ({ id, value, onChange, min = 0, max, step = 1, placeholder = '0', prefix, className = '' }) => {
  const clamp = (n) => {
    let v = n;
    if (min != null) v = Math.max(min, v);
    if (max != null) v = Math.min(max, v);
    return v;
  };
  const bump = (delta) => {
    const base = value === '' || value == null || Number.isNaN(Number(value)) ? (min ?? 0) : Number(value);
    const next = clamp(Math.round((base + delta) * 100) / 100);
    onChange(String(next));
  };
  return (
    <div className={`relative ${className}`}>
      {prefix && <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none">{prefix}</span>}
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${inputCls} ${prefix ? 'pl-7' : ''} pr-9 font-semibold tabular-nums`}
      />
      <div className="absolute right-1 top-1 bottom-1 flex flex-col w-7">
        <button type="button" aria-label="Increase value" onClick={() => bump(step)} className="flex-1 flex items-center justify-center rounded-t-md text-gray-400 hover:text-[#fa3f5e] hover:bg-pink-50 dark:hover:bg-gray-800">
          <ChevronUp size={12} />
        </button>
        <button type="button" aria-label="Decrease value" onClick={() => bump(-step)} className="flex-1 flex items-center justify-center rounded-b-md text-gray-400 hover:text-[#fa3f5e] hover:bg-pink-50 dark:hover:bg-gray-800">
          <ChevronDown size={12} />
        </button>
      </div>
    </div>
  );
};

// ─── Time picker — 12-hour scroll-wheel clock popover; stores/emits "HH:MM" 24h ───
const HOURS_12 = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES_60 = Array.from({ length: 60 }, (_, i) => i);

const time24To12 = (hhmm) => {
  if (!hhmm) return { h: 9, m: 0, period: 'AM' };
  const [hStr, mStr] = hhmm.split(':');
  let h = parseInt(hStr, 10) || 0;
  const m = parseInt(mStr, 10) || 0;
  const period = h >= 12 ? 'PM' : 'AM';
  h %= 12;
  if (h === 0) h = 12;
  return { h, m, period };
};

const time12To24 = (h, m, period) => {
  let hh = h % 12;
  if (period === 'PM') hh += 12;
  return `${String(hh).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

function TimeWheel({ values, value, format, onChange }) {
  const activeRef = useRef(null);
  useEffect(() => { activeRef.current?.scrollIntoView({ block: 'center' }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="h-48 w-16 overflow-y-auto py-[76px] [scrollbar-width:thin]">
      {values.map((v) => (
        <button
          key={v}
          ref={v === value ? activeRef : null}
          type="button"
          onClick={() => onChange(v)}
          className={`w-full h-9 flex items-center justify-center text-sm font-semibold rounded-lg my-0.5 transition-colors ${
            v === value ? 'bg-[#fa3f5e] text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-pink-50 dark:hover:bg-gray-800'
          }`}
        >
          {format(v)}
        </button>
      ))}
    </div>
  );
}

export const TimePicker = ({ value, onChange, ariaLabel }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { h, m, period } = time24To12(value);

  useEffect(() => {
    if (!open) return undefined;
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const set = (nh, nm, nperiod) => onChange(time12To24(nh, nm, nperiod));

  return (
    <div ref={ref} className="relative flex-1 min-w-0">
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white dark:bg-gray-900 border rounded-lg text-sm transition-all ${
          open ? 'border-[#fa3f5e] ring-2 ring-[#fa3f5e]/20' : 'border-gray-200 dark:border-gray-800'
        }`}
      >
        <span className="text-gray-900 dark:text-white font-medium tabular-nums">
          {value ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}` : '--:-- --'}
        </span>
        <Clock size={15} className="text-gray-400 flex-shrink-0" />
      </button>
      {open && (
        <div className="absolute z-30 top-full left-0 mt-1.5 flex bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl overflow-hidden">
          <TimeWheel values={HOURS_12} value={h} format={(v) => String(v).padStart(2, '0')} onChange={(nh) => set(nh, m, period)} />
          <div className="border-l border-gray-100 dark:border-gray-800">
            <TimeWheel values={MINUTES_60} value={m} format={(v) => String(v).padStart(2, '0')} onChange={(nm) => set(h, nm, period)} />
          </div>
          <div className="flex flex-col border-l border-gray-100 dark:border-gray-800 p-2 gap-1.5 justify-center">
            {['AM', 'PM'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => set(h, m, p)}
                className={`w-11 py-2 rounded-lg text-xs font-bold transition-colors ${
                  p === period ? 'bg-[#fa3f5e] text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-pink-50 dark:hover:bg-gray-800'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
