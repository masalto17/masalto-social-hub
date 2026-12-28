import { expect, test } from "@playwright/test";

const eventPath = "/sabroso-san-juan-2026";

test("renders the Sabroso event landing", async ({ page }) => {
  const response = await page.goto(eventPath);

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Sabroso en San Juan/);
  await expect(page.getByRole("heading", { level: 1, name: "Sabroso" })).toBeVisible();
  await expect(page.getByText("28 de agosto de 2026").first()).toBeVisible();
});

test("does not promote the past event or offer tickets", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Todavía no hay próximos eventos publicados.")).toBeVisible();
  await expect(page.getByRole("link", { name: /ver evento/i })).toHaveCount(0);
  await page.goto(eventPath);
  await expect(page.getByText(/La fecha programada ya pasó/)).toBeVisible();
  await expect(page.getByRole("link", { name: /comprar entradas|entradas en entradaweb/i })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ver agenda actualizada" })).toHaveAttribute("href", "/");
});

test("publishes Event structured data", async ({ page }) => {
  await page.goto(eventPath);

  const jsonLd = page.locator('script[type="application/ld+json"]');
  const event = JSON.parse((await jsonLd.textContent()) ?? "{}");

  expect(event["@type"]).toBe("Event");
  expect(event.startDate).toBe("2026-08-28T23:00:00-03:00");
  expect(event.location.name).toBe("Hugo Espectáculos");
  expect(event.offers).toBeUndefined();
  expect(event.eventStatus).toBeUndefined();
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Archivo de la fecha anunciada/);
});

test("keeps optional analytics disabled until the visitor consents", async ({ page }) => {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.hostname === "127.0.0.1" || url.hostname === "localhost" ? route.continue() : route.abort();
  });
  await page.goto(eventPath);

  await expect(page.locator("#meta-pixel")).toHaveCount(0);
  await expect(page.locator("#ga4")).toHaveCount(0);
  await expect(page.locator('script[src*="googletagmanager.com"]')).toHaveCount(0);
  await expect(page.getByLabel("Preferencias de privacidad")).toBeVisible();

  await page.getByRole("button", { name: "Aceptar medición" }).click();

  await expect(page.locator("#meta-pixel")).toHaveCount(1);
  await expect(page.locator("#ga4")).toHaveCount(1);
  await expect(page.locator('script[src*="googletagmanager.com"]')).toHaveCount(1);
});

test("publishes the approved privacy route without indexing it", async ({ page }) => {
  const response = await page.goto("/privacidad");

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Privacidad/);
  await expect(page.getByRole("heading", { name: "Política de privacidad" })).toBeVisible();
  await expect(page.getByText("Política vigente desde el 19 de agosto de 2026")).toBeVisible();
  await expect(page.getByRole("link", { name: "info@masalto.com.ar" })).toHaveAttribute(
    "href",
    "mailto:info@masalto.com.ar",
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});
