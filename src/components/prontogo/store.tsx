import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";
import { initialState, providerReducer, type Action, type State } from "@/lib/provider-state";
const Context = createContext<{
  state: State;
  dispatch: Dispatch<Action>;
  now: number;
  ready: boolean;
} | null>(null);
export function ProviderStore({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(providerReducer, undefined, initialState);
  const [now, setNow] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    setNow(Date.now());
    const id = setInterval(() => {
      const time = Date.now();
      setNow(time);
      dispatch({ type: "tick", now: time });
    }, 250);
    return () => clearInterval(id);
  }, []);
  return <Context.Provider value={{ state, dispatch, now, ready }}>{children}</Context.Provider>;
}
export function useProvider() {
  const value = useContext(Context);
  if (!value) throw new Error("Provider store missing");
  return value;
}
