import { z } from "zod";

export const databaseIdSchema = z.string().uuid();
