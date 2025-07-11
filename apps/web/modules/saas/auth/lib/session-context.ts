import type { Session, User } from "@supabase/supabase-js";
import React from "react";

export const SessionContext = React.createContext<
	| {
			session: Session | null;
			user: User | null;
			loaded: boolean;
			reloadSession: () => Promise<void>;
	  }
	| undefined
>(undefined);
