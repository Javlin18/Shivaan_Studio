import React from "react";
import { query } from "@/lib/db";
import CMSBuilder from "./CMSBuilder";

export default async function CMSPage() {
  let initialConfig = null;
  try {
    const rows = await query(
      `SELECT payload FROM cms_blocks WHERE id = 'halden_homepage'`
    );
    if (rows.length > 0) {
      initialConfig = typeof rows[0].payload === "string"
        ? JSON.parse(rows[0].payload)
        : rows[0].payload;
    }
  } catch (e) {
    console.error("CMS page: failed to load config from DB", e);
  }

  return <CMSBuilder initialConfig={initialConfig} />;
}
