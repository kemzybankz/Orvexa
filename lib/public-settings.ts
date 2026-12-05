import "server-only";

import { cache } from "react";
import { createPublicClient } from "./supabase/public";

import {
  getSiteSettings,
  defaultSettings,
  type SiteSettings,
} from "./settings";

export const getPublicSettings = cache(
  async (): Promise<SiteSettings> => {
    try {
      const supabase = createPublicClient();

      const settings = await getSiteSettings(supabase);

      return settings;

    } catch (error) {
      console.error(
        "Unable to retrieve public website settings:",
        error
      );

      return { ...defaultSettings };
    }
  }
);