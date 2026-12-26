"use client";

import { settings } from "@/config/settings";

export type ProductFilters = {
  search: string;
  category: string;
  brand: string;
  color: string;
  minPrice: string;
  maxPrice: string;
  sort: "newest" | "price-asc" | "price-desc";
};

export const EMPTY_FILTERS: ProductFilters = {
  search: "",
  category: "",
  brand: "",
  color: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

type Props = {
  brands: string[];
  categories: string[];
  colors: string[];
  filters: ProductFilters;
  onChange: (filters: ProductFilters) => void;
  onReset: () => void;
  idPrefix?: string;
};

const selectClass =
  "w-full rounded-xl border border-sand-200 bg-white px-3 py-2.5 font-semibold text-ink-900";
const labelClass = "mb-1.5 block text-sm font-extrabold text-ink-700";

function CheckboxGroup({
  legend,
  options,
  value,
  onSelect,
  namePrefix,
}: {
  legend: string;
  options: string[];
  value: string;
  onSelect: (value: string) => void;
  namePrefix: string;
}) {
  return (
    <fieldset>
      <legend className={labelClass}>{legend}</legend>
      <div className="space-y-1.5">
        <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-sand-100">
          <input
            type="radio"
            name={`${namePrefix}-${legend}`}
            checked={value === ""}
            onChange={() => onSelect("")}
            className="h-4 w-4 accent-brand-600"
          />
          <span className="font-semibold">الكل</span>
        </label>
        {options.map((option) => (
          <label
            key={option}
            className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-sand-100"
          >
            <input
              type="radio"
              name={`${namePrefix}-${legend}`}
              checked={value === option}
              onChange={() => onSelect(option)}
              className="h-4 w-4 accent-brand-600"
            />
            <span className="font-semibold">{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FilterPanel({ brands, categories, colors, filters, onChange, onReset, idPrefix = "filter" }: Props) {
  const set = (patch: Partial<ProductFilters>) => onChange({ ...filters, ...patch });

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => e.preventDefault()}
      aria-label="فلاتر المنتجات"
    >
      <div>
        <label htmlFor={`${idPrefix}-search`} className={labelClass}>
          بحث
        </label>
        <input
          id={`${idPrefix}-search`}
          type="search"
          value={filters.search}
          onChange={(e) => set({ search: e.target.value })}
          placeholder="ابحث بالاسم أو العلامة أو اللون"
          className={selectClass}
        />
      </div>

      <CheckboxGroup
        legend="الفئة"
        options={categories}
        value={filters.category}
        onSelect={(category) => set({ category })}
        namePrefix={idPrefix}
      />
      <CheckboxGroup
        legend="العلامة"
        options={brands}
        value={filters.brand}
        onSelect={(brand) => set({ brand })}
        namePrefix={idPrefix}
      />

      <div>
        <label htmlFor={`${idPrefix}-color`} className={labelClass}>
          اللون
        </label>
        <select
          id={`${idPrefix}-color`}
          value={filters.color}
          onChange={(e) => set({ color: e.target.value })}
          className={selectClass}
        >
          <option value="">كل الألوان</option>
          {colors.map((color) => (
            <option key={color} value={color}>
              {color}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className={labelClass}>
          نطاق سعر الزوج ({settings.currency})
        </legend>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`${idPrefix}-min-price`}>
            أقل سعر للزوج
          </label>
          <input
            id={`${idPrefix}-min-price`}
            type="number"
            inputMode="numeric"
            min={0}
            value={filters.minPrice}
            onChange={(e) => set({ minPrice: e.target.value })}
            placeholder="من"
            className={selectClass}
          />
          <span aria-hidden="true" className="font-bold text-ink-500">
            –
          </span>
          <label className="sr-only" htmlFor={`${idPrefix}-max-price`}>
            أعلى سعر للزوج
          </label>
          <input
            id={`${idPrefix}-max-price`}
            type="number"
            inputMode="numeric"
            min={0}
            value={filters.maxPrice}
            onChange={(e) => set({ maxPrice: e.target.value })}
            placeholder="إلى"
            className={selectClass}
          />
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${idPrefix}-sort`} className={labelClass}>
          الترتيب
        </label>
        <select
          id={`${idPrefix}-sort`}
          value={filters.sort}
          onChange={(e) => set({ sort: e.target.value as ProductFilters["sort"] })}
          className={selectClass}
        >
          <option value="newest">الأحدث</option>
          <option value="price-asc">الأقل سعراً (للزوج)</option>
          <option value="price-desc">الأعلى سعراً (للزوج)</option>
        </select>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="w-full rounded-xl border border-brand-600 px-4 py-2.5 font-extrabold text-brand-700 transition-colors hover:bg-brand-50"
      >
        إعادة تعيين الفلاتر
      </button>
    </form>
  );
}
