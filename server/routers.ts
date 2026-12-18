import { COOKIE_NAME } from "@shared/const";
import { timingSafeEqual } from "crypto";
import { getSessionCookieOptions } from "./_core/cookies";
import { ENV } from "./_core/env";
import { sdk } from "./_core/sdk";
import * as db from "./db";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createComponent,
  createManufacturer,
  deleteComponent,
  deleteManufacturer,
  listCatalog,
  updateComponent,
  updateManufacturer,
} from "./db";

const verificationStatus = z.enum(["pendiente", "en_revision", "verificado", "rechazado"]);
const componentType = z.enum(["larguero", "montante", "conector", "placa_base", "anclaje", "arriostramiento", "otro"]);

const manufacturerInput = z.object({
  brandName: z.string().trim().min(2).max(160),
  legalName: z.string().trim().max(220).nullable().optional(),
  country: z.string().trim().max(80).nullable().optional(),
  website: z.string().trim().url().max(500).nullable().optional(),
  contact: z.string().trim().max(320).nullable().optional(),
  verificationStatus,
  notes: z.string().trim().max(10000).nullable().optional(),
  isDemo: z.number().int().min(0).max(1).optional(),
});

const componentInput = z.object({
  manufacturerId: z.number().int().positive(),
  systemId: z.number().int().positive().nullable().optional(),
  componentType,
  reference: z.string().trim().min(1).max(160),
  revision: z.string().trim().min(1).max(80),
  geometry: z.string().trim().min(2).max(20000),
  material: z.string().trim().max(160).nullable().optional(),
  mechanicalProperties: z.string().trim().min(2).max(20000),
  sourceReference: z.string().trim().max(220).nullable().optional(),
  sourceRevision: z.string().trim().max(80).nullable().optional(),
  sourcePage: z.string().trim().max(40).nullable().optional(),
  verificationStatus,
  notes: z.string().trim().max(10000).nullable().optional(),
});

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    localLogin: publicProcedure.input(z.object({ password: z.string().min(1).max(200) })).mutation(async ({ input, ctx }) => {
      if (!ENV.localAuthEnabled || !ENV.localOfficePassword) {
        throw new Error("La autenticación local no está configurada");
      }
      const supplied = Buffer.from(input.password);
      const expected = Buffer.from(ENV.localOfficePassword);
      if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
        throw new Error("Contraseña incorrecta");
      }
      await db.upsertUser({
        openId: ENV.localAdminOpenId,
        name: "Administrador de oficina",
        loginMethod: "local",
        teamRole: "admin",
        role: "admin",
        lastSignedIn: new Date(),
      });
      const token = await sdk.createSessionToken(ENV.localAdminOpenId, { name: "Administrador de oficina" });
      ctx.res.cookie(COOKIE_NAME, token, { ...getSessionCookieOptions(ctx.req), maxAge: 1000 * 60 * 60 * 24 * 365 });
      return { success: true } as const;
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  catalog: router({
    list: publicProcedure.query(() => listCatalog()),
    createManufacturer: protectedProcedure.input(manufacturerInput).mutation(({ input }) => createManufacturer(input)),
    updateManufacturer: protectedProcedure.input(z.object({ id: z.number().int().positive(), data: manufacturerInput.partial() })).mutation(({ input }) => updateManufacturer(input.id, input.data)),
    deleteManufacturer: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ input }) => deleteManufacturer(input.id)),
    createComponent: protectedProcedure.input(componentInput).mutation(({ input }) => createComponent(input)),
    updateComponent: protectedProcedure.input(z.object({ id: z.number().int().positive(), data: componentInput.partial() })).mutation(({ input }) => updateComponent(input.id, input.data)),
    deleteComponent: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ input }) => deleteComponent(input.id)),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
