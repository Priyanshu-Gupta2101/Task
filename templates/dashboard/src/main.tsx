import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import { AppProviders } from "@/app/providers";
import { router } from "@/app/router";
import { site } from "@/config/site";
import "@/styles/index.css";

// Brand colour comes from src/config/site.ts so rebranding is a one-line change.
document.documentElement.style.setProperty("--brand", site.brandColor);
document.title = site.name;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
);
