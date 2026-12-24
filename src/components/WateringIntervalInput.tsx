import type { ComponentProps } from "react";

/** The browser refuses fractions and numbers outside the limits when the form is submitted. */
export const WateringIntervalInput = (props: ComponentProps<'input'>) => (
  <>
    <label className="input-name" htmlFor="watering-interval">Water every (days):</label>
    <input
      id="watering-interval"
      type="number"
      inputMode="numeric"
      min={1}
      max={365}
      placeholder="Empty for no schedule"
      {...props}
    />
  </>
)
