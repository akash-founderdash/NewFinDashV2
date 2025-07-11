"use client";
import { type Session, type User } from "@supabase/supabase-js";
import { type ReactNode, useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";
import { SessionContext } from "../lib/session-context";

export function SessionProvider({
	children,
}: {
	children: ReactNode;
}) {
	const [session, setSession] = useState<Session | null>(null);
	const [user, setUser] = useState<User | null>(null);
	const [loaded, setLoaded] = useState(false);

	useEffect(() => {
		// Get initial session
		supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
			setSession(session);
			setUser(session?.user ?? null);
			setLoaded(true);
		});

		// Listen for auth changes
		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((_event: any, session: Session | null) => {
			setSession(session);
			setUser(session?.user ?? null);
			setLoaded(true);
		});

		return () => subscription.unsubscribe();
	}, []);

	const reloadSession = async () => {
		const { data: { session } } = await supabase.auth.getSession();
		setSession(session);
		setUser(session?.user ?? null);
	};

	return (
		<SessionContext.Provider
			value={{
				loaded,
				session,
				user,
				reloadSession,
			}}
		>
			{children}
		</SessionContext.Provider>
	);
}
