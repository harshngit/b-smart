import React, { useEffect, useState } from 'react';
import { listTags } from '../services/marketplaceTagService';

// Multi-select checkbox list of admin-managed tags (e.g. "25% off", "New")
// for a given listing type — used in the Filters drawer on the Marketplace,
// Products, and Services pages. Renders nothing if no tags are configured
// for this type, so pages don't show an empty section.
const TagsCheckboxFilter = ({ type, selected = [], onChange, label = 'Tags' }) => {
  const [options, setOptions] = useState([]);

  useEffect(() => {
    let alive = true;
    listTags(type).then((list) => { if (alive) setOptions(list); }).catch(() => {});
    return () => { alive = false; };
  }, [type]);

  if (!options.length) return null;

  const toggle = (name) => {
    onChange(selected.includes(name) ? selected.filter((t) => t !== name) : [...selected, name]);
  };

  return (
    <div>
      <p className="mb-2 text-[11px] font-semibold normal-case tracking-normal text-gray-500 dark:text-gray-400">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((tag) => {
          const active = selected.includes(tag.name);
          return (
            <button
              key={tag._id}
              type="button"
              onClick={() => toggle(tag.name)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold normal-case tracking-normal transition-colors ${
                active ? 'border-[#fa3f5e] bg-[#fa3f5e] text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-[#fa3f5e] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300'
              }`}
            >
              {tag.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TagsCheckboxFilter;
