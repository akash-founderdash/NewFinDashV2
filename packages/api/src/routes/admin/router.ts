import { Hono } from "hono";

import { userRouter } from "./users";

export const adminRouter = new Hono()
	.basePath("/admin")
	.route("/", userRouter);
