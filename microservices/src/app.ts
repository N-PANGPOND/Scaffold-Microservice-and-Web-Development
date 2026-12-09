import { Elysia, t } from "elysia";
import { getCatalogProducts } from "./catalog";
import { authDemoRoutes } from './auth';
import {
  listProducts,
  createProducts,
  editProducts,
  deleteProducts,
} from "./product";
import type { UpdateProductInput } from "./product";

const CatalogProductSchema = t.Object({
  id: t.String(),
  name: t.String(),
  priceSatang: t.Number({ minimum: 0 }),
  available: t.Boolean(),
});

const CatalogListSchema = t.Object({
  data: t.Array(CatalogProductSchema),
});

const CatalogValidationErrorSchema = t.Object({
  error: t.Object({
    code: t.Literal("VALIDATION_ERROR"),
    message: t.Literal("available must be true or false"),
    details: t.Array(
      t.Object({
        field: t.Literal("available"),
        reason: t.Literal("invalid_value"),
      })
    ),
  }),
});

const ProductResponseSchema = t.Object({
  id: t.String(),
  sku: t.String(),
  name: t.String(),
  priceSatang: t.Number({ minimum: 0 }),
  createdAt: t.Date(),
});

const ProductErrorResponseSchema = t.Object({
  error: t.Object({
    code: t.String(),
    message: t.String(),
  }),
});

export const app = new Elysia()
  .use(authDemoRoutes)
  .get(
    "/health",
    () => ({ status: "ok" as const }),
    {
      response: t.Object({ status: t.Literal("ok") }),
    }
  )
  .get(
    "/api/v1/catalog/products",
    ({ query, set }) => {
      const value = query.available;
      if (value !== undefined && value !== "true" && value !== "false") {
        set.status = 422;
        return {
          error: {
            code: "VALIDATION_ERROR",
            message: "available must be true or false",
            details: [{ field: "available", reason: "invalid_value" }],
          },
        };
      }

      const available =
        value === undefined ? undefined : value === "true";
      return { data: getCatalogProducts(available) };
    },
    {
      query: t.Object({ available: t.Optional(t.String()) }),
      response: {
        200: CatalogListSchema,
        422: CatalogValidationErrorSchema,
      },
    }
  )
  .get("/products", () => listProducts())
  .post(
    "/products",
    ({ body, set }) => {
      const id = body.id.trim();
      const sku = body.sku.trim();
      const name = body.name.trim();

      if (!id || !sku || !name) {
        set.status = 422;
        return {
          error: {
            code: "INVALID_INPUT",
            message: "id, sku, and name must not be empty",
          },
        };
      }

      let createdAt: Date | undefined;
      if (body.createdAt !== undefined) {
        const parsedDate = new Date(body.createdAt);
        if (Number.isNaN(parsedDate.getTime())) {
          set.status = 400;
          return {
            error: {
              code: "INVALID_INPUT",
              message: "createdAt must be a valid date string",
            },
          };
        }
        createdAt = parsedDate;
      }

      try {
        const created = createProducts({
          id,
          sku,
          name,
          priceSatang: body.priceSatang,
          createdAt,
        });
        set.status = 201;
        return created;
      } catch {
        set.status = 409;
        return {
          error: {
            code: "CONFLICT",
            message: "Product sku already exists",
          },
        };
      }
    },
    {
      body: t.Object({
        id: t.String(),
        sku: t.String(),
        name: t.String(),
        priceSatang: t.Number({ minimum: 0 }),
        createdAt: t.Optional(t.String()),
      }),
      response: {
        201: ProductResponseSchema,
        400: ProductErrorResponseSchema,
        409: ProductErrorResponseSchema,
      },
    }
  )
  .put(
    "/products/:id",
    ({ params, body, set }) => {
      const patch: UpdateProductInput = {};

      if (body.sku !== undefined) {
        const trimmedSku = body.sku.trim();
        if (!trimmedSku) {
          set.status = 400;
          return {
            error: {
              code: "INVALID_INPUT",
              message: "sku must not be empty",
            },
          };
        }
        patch.sku = trimmedSku;
      }

      if (body.name !== undefined) {
        const trimmedName = body.name.trim();
        if (!trimmedName) {
          set.status = 400;
          return {
            error: {
              code: "INVALID_INPUT",
              message: "name must not be empty",
            },
          };
        }
        patch.name = trimmedName;
      }

      if (body.priceSatang !== undefined) {
        patch.priceSatang = body.priceSatang;
      }

      try {
        const updated = editProducts(params.id, patch);
        if (!updated) {
          set.status = 404;
          return {
            error: {
              code: "NOT_FOUND",
              message: "Product not found",
            },
          };
        }
        set.status = 200;
        return updated;
      } catch {
        set.status = 409;
        return {
          error: {
            code: "CONFLICT",
            message: "Product sku already exists",
          },
        };
      }
    },
    {
      body: t.Object({
        sku: t.Optional(t.String()),
        name: t.Optional(t.String()),
        priceSatang: t.Optional(t.Number({ minimum: 0 })),
      }),
      response: {
        200: ProductResponseSchema,
        400: ProductErrorResponseSchema,
        404: ProductErrorResponseSchema,
        409: ProductErrorResponseSchema,
      },
    }
  )
  .delete(
    "/products/:id",
    ({ params, set }) => {
      const deleted = deleteProducts(params.id);
      if (!deleted) {
        set.status = 404;
        return {
          error: {
            code: "NOT_FOUND",
            message: "Product not found",
          },
        };
      }
      set.status = 200;
      return deleted;
    },
    {
      response: {
        200: ProductResponseSchema,
        404: ProductErrorResponseSchema,
      },
    }
  );