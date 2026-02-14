"use client";

type OptionsPanelProps = {
  inferNumericTypes: boolean;
  removeDuplicateRows: boolean;
  removeEmptyColumns: boolean;
  disabled: boolean;
  onInferNumericTypesChange: (value: boolean) => void;
  onRemoveDuplicateRowsChange: (value: boolean) => void;
  onRemoveEmptyColumnsChange: (value: boolean) => void;
};

export function OptionsPanel({
  inferNumericTypes,
  removeDuplicateRows,
  removeEmptyColumns,
  disabled,
  onInferNumericTypesChange,
  onRemoveDuplicateRowsChange,
  onRemoveEmptyColumnsChange,
}: OptionsPanelProps) {
  return (
    <section className="rounded-xl border border-[#dbe2ea] bg-white p-3 shadow-[0_8px_24px_-20px_rgba(15,23,42,0.35)] sm:p-3.5">
      <h2 className="text-base font-semibold text-slate-900">Options</h2>
      <p className="mt-1 text-sm text-slate-600">Optional output controls.</p>

      <div className="mt-2 grid gap-2">
        <label className="flex items-center gap-2.5 rounded-md border border-[#dbe2ea] bg-[#f8fafc] p-2 text-sm text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-blue-600"
            checked={inferNumericTypes}
            onChange={(event) => onInferNumericTypesChange(event.target.checked)}
            disabled={disabled}
          />
          Numeric type inference
        </label>

        <label className="flex items-center gap-2.5 rounded-md border border-[#dbe2ea] bg-[#f8fafc] p-2 text-sm text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-blue-600"
            checked={removeDuplicateRows}
            onChange={(event) => onRemoveDuplicateRowsChange(event.target.checked)}
            disabled={disabled}
          />
          Remove duplicate rows
        </label>

        <label className="flex items-center gap-2.5 rounded-md border border-[#dbe2ea] bg-[#f8fafc] p-2 text-sm text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-blue-600"
            checked={removeEmptyColumns}
            onChange={(event) => onRemoveEmptyColumnsChange(event.target.checked)}
            disabled={disabled}
          />
          Remove empty columns
        </label>
      </div>
    </section>
  );
}
