// Option list used by the Browse Jobs sidebar filters ("Job Type",
// "Job Category", "Work Arrangement").
//
// Selections are pushed straight into the URL, so the server component can
// filter the job list with real query params (`?jobType=full-time&...`).

"use client"

import { usePathname, useRouter } from "next/navigation"
import { Check } from "lucide-react"

export type FilterOption = {
  value: string
  label: string
  /** Shown right-aligned as in the Figma sidebar (e.g. "1.2k"). */
  count?: number
}

// Kept outside the component so the long class string reads cleanly.
const checkboxClass =
  "pointer-events-none flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-white/15 bg-white/[0.04] text-transparent transition-colors peer-checked:border-[#5C53FE] peer-checked:bg-[#5C53FE] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#5C53FE]/60"

export function FilterChecklist({
  legend,
  name,
  options,
  multiple = true,
  value = [],
  currentQuery = "",
}: {
  legend: string
  /** Query param key this group writes to. */
  name: string
  options: readonly FilterOption[]
  /** checkbox list (default) | radio list with one selectable option. */
  multiple?: boolean
  /** Values currently selected in the URL. */
  value?: readonly string[]
  /** Current URL query string (without "?") — preserves other filters. */
  currentQuery?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const inputType = multiple ? "checkbox" : "radio"

  const applyFilter = (option: string, checked: boolean) => {
    const params = new URLSearchParams(currentQuery)

    if (multiple) {
      const values = new Set(params.getAll(name))
      if (checked) values.add(option)
      else values.delete(option)
      params.delete(name)
      values.forEach((entry) => params.append(name, entry))
    } else if (checked) {
      params.set(name, option)
    } else {
      params.delete(name)
    }

    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-semibold tracking-[-0.01em] text-[#EDEDEF]">
        {legend}
      </legend>
      <div className="flex flex-col gap-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-3 py-1 text-[13px] font-medium text-white/50 capitalize transition-colors hover:text-white has-[:checked]:text-white"
          >
            <input
              type={inputType}
              name={name}
              value={option.value}
              checked={value.includes(option.value)}
              onChange={(event) =>
                applyFilter(option.value, event.target.checked)
              }
              className="peer sr-only"
            />
            <span aria-hidden className={checkboxClass}>
              <Check className="size-3" strokeWidth={3} />
            </span>
            <span className="truncate">{option.label}</span>
            {option.count != null ? (
              <span className="ml-auto text-xs text-white/35">
                {option.count}
              </span>
            ) : null}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
