import { cn } from "../../utils/cn.js";
import { INTEREST_OPTIONS } from "../../utils/tripOptions.js";

export function InterestPicker({ value = [], onChange }) {
  function toggle(interest) {
    if (value.includes(interest)) {
      onChange(value.filter((i) => i !== interest));
    } else {
      onChange([...value, interest]);
    }
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {INTEREST_OPTIONS.map((interest) => {
        const selected = value.includes(interest);
        return (
          <button
            type="button"
            key={interest}
            onClick={() => toggle(interest)}
            className={cn(
              "rounded-md border px-3 py-2 text-left text-sm transition-colors",
              selected
                ? "border-primary bg-primary/10 text-primary"
                : "border-input hover:bg-accent"
            )}
          >
            {interest}
          </button>
        );
      })}
    </div>
  );
}
