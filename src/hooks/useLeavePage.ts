import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/** For leaving a page after a request. Does nothing if the user has already left it. */
export const useLeavePage = () => {
  const navigate = useNavigate();
  const { key } = useLocation();
  const isOpen = useRef(false);

  useEffect(() => {
    isOpen.current = true;
    return () => { isOpen.current = false; };
  }, []);

  const leaveTo = (path: string) => {
    if (isOpen.current) navigate(path, { replace: true });
  }

  /** Goes back in the history, so that the back button doesn't lead here again. The path is for a page opened directly. */
  const goBack = (path: string) => {
    if (key === 'default') leaveTo(path);
    else if (isOpen.current) navigate(-1);
  }

  return { leaveTo, goBack };
}
