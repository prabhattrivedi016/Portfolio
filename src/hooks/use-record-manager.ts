"use client";

import { useState } from "react";

/** What the drawer shows */
type Panel = { mode: "view" | "edit"; id: number } | { mode: "create" };

interface SavedRecord {
  id: number;
  active: boolean;
}

/**
 * List, drawer and save logic shared by the pages that manage records.
 * `api` receives POST requests: id 0 creates, any other id updates.
 */
export function useRecordManager<T extends SavedRecord, Values extends object>(
  initialItems: T[],
  api: string,
  onSaved?: () => void,
) {
  const [items, setItems] = useState(initialItems);
  const [panel, setPanel] = useState<Panel>({
    mode: "view",
    id: initialItems[0]?.id,
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  // Below the lg size the drawer is a bottom sheet that starts closed.
  const [isOpen, setIsOpen] = useState(false);

  const selected =
    panel.mode === "create" ? undefined : items.find((i) => i.id === panel.id);

  function openPanel(next: Panel) {
    setPanel(next);
    setIsOpen(true);
    setMessage("");
    setError("");
  }

  function closePanel() {
    setIsOpen(false);
    setPanel({ mode: "view", id: selected?.id ?? items[0]?.id });
  }

  async function save(values: object, url = api) {
    let result: { message: string; id?: number; items?: T[] };
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      result = await response.json();
    } catch {
      return { message: "Unable to save right now. Please try again." };
    }
    if (result.items) {
      setItems(result.items); // every row, because the order may have changed
      onSaved?.();
    }
    return result;
  }

  /** Saves the open form. Returns an error message, or undefined once saved. */
  async function saveForm(values: Values) {
    const { id, items, message } = await save({
      ...values,
      id: selected?.id ?? 0,
      active: selected?.active ?? true,
    });
    if (!items || !id) return message;
    setError("");
    setPanel({ mode: "view", id });
    setMessage(message);
  }

  /** Saves a new order at `${api}/sequence`. Returns an error message, or undefined once saved. */
  async function saveSequence(ids: number[]) {
    const { items, message } = await save({ ids }, `${api}/sequence`);
    if (!items) return message;
    setError("");
    setMessage(message);
  }

  /**
   * Saves a change to one record, such as a switch in the table. Returns an error message,
   * or undefined once saved.
   */
  async function saveChange(item: T & Values, change: Partial<T & Values>) {
    const result = await save({ ...item, ...change });
    const failed = result.items ? "" : result.message;
    setError(failed);
    return failed || undefined;
  }

  const toggleActive = (item: T & Values) =>
    saveChange(item, { active: !item.active } as Partial<T & Values>);

  return {
    items,
    selected,
    mode: panel.mode,
    isOpen,
    message,
    error,
    openPanel,
    closePanel,
    saveForm,
    saveSequence,
    saveChange,
    toggleActive,
  };
}
