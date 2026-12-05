"use client";

import { useEffect } from "react";
import { createClient } from "../../lib/supabase/client";

type Props = {
  articleId: string;
};

const VIEW_INTERVAL = 30 * 60 * 1000;

const pendingViews = new Set<string>();

export default function ArticleViewTracker({
  articleId,
}: Props) {
  useEffect(() => {
    if (!articleId) return;

    async function trackView() {
      const storageKey = `orvexa_view_${articleId}`;

      try {
        const lastView = localStorage.getItem(storageKey);

        const now = Date.now();

        // PREVENT REPEATED VIEWS WITHIN 30 MINUTES

        if (
          lastView &&
          now - Number(lastView) < VIEW_INTERVAL
        ) {
          return;
        }

        // PREVENT DUPLICATE REQUESTS

        if (pendingViews.has(articleId)) {
          return;
        }

        pendingViews.add(articleId);

        const supabase = createClient();

        // DO NOT COUNT ADMINISTRATOR VIEWS

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (
          user &&
          user.id === process.env.NEXT_PUBLIC_ADMIN_UID
        ) {
          return;
        }

        // RECORD ARTICLE VIEW

        const { data, error } = await supabase.rpc(
          "record_article_view",
          {
            p_article_id: articleId,
          }
        );

        if (error) {
          console.error(
            "Unable to record article view:",
            error.message
          );

          return;
        }

        if (data === true) {
          localStorage.setItem(
            storageKey,
            String(Date.now())
          );
        }

      } catch (error) {
        console.error(
          "Article tracking error:",
          error
        );

      } finally {
        pendingViews.delete(articleId);
      }
    }

    // COUNT ONLY AFTER THE PAGE HAS BEEN OPEN FOR 3 SECONDS

    const timer = window.setTimeout(() => {
      trackView();
    }, 3000);

    return () => {
      window.clearTimeout(timer);
    };

  }, [articleId]);

  return null;
}