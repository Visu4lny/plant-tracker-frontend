import { useEffect, useRef } from "react";

const SETTLING_MS = 1000;

/**
 * Tells whether the component has been there for a second without a change of the key. The second tap of a
 * double tap can land on something that has just taken the place of what the user saw.
 */
export const useSettled = (key: string | undefined) => {
  const changedAt = useRef(0);

  useEffect(() => {
    changedAt.current = Date.now();
  }, [key]);

  return () => Date.now() - changedAt.current > SETTLING_MS;
}
