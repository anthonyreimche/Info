// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

import { React, api } from "./rt";
import type { KeywordSuggestion } from "./safelight";

export function KeywordEditor({ focusOnOpen = false }: { focusOnOpen?: boolean }) {
  const { KeywordInput, Stack, Text } = api.ui;
  const useCatalogStore = api.stores.useCatalogStore;
  const photos = useCatalogStore((s) => s.photos);
  const selectedIds = useCatalogStore((s) => s.selectedIds);
  const activePhotoId = useCatalogStore((s) => s.activePhotoId);
  const addKeyword = useCatalogStore((s) => s.addKeyword);
  const removeKeyword = useCatalogStore((s) => s.removeKeyword);
  const addKeywords = useCatalogStore((s) => s.addKeywords);
  const removeKeywords = useCatalogStore((s) => s.removeKeywords);
  const fieldRef = React.useRef<HTMLInputElement>(null);
  const t = api.i18n.useT();

  const targetIds = React.useMemo(() => {
    if (selectedIds.size > 1) return [...selectedIds];
    if (activePhotoId) return [activePhotoId];
    return [];
  }, [selectedIds, activePhotoId]);

  const targetPhotos = React.useMemo(
    () => {
      const idSet = new Set(targetIds);
      return photos.filter((p) => idSet.has(p.id));
    },
    [photos, targetIds],
  );

  const sharedKeywords = React.useMemo(() => {
    if (targetPhotos.length === 0) return [];
    if (targetPhotos.length === 1) return targetPhotos[0].keywords;
    const first = new Set(targetPhotos[0].keywords);
    for (let i = 1; i < targetPhotos.length; i++) {
      const kws = new Set(targetPhotos[i].keywords);
      for (const k of first) if (!kws.has(k)) first.delete(k);
    }
    return [...first];
  }, [targetPhotos]);

  const suggestions = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of photos) {
      for (const k of p.keywords) {
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
    }
    return [...counts].map(([value, count]): KeywordSuggestion => ({ value, count }));
  }, [photos]);

  // The Library's K shortcut asks for the keyword field.
  React.useEffect(() => {
    const event = api.events.FOCUS_KEYWORD_INPUT;
    const handler = () => fieldRef.current?.focus();
    window.addEventListener(event, handler);
    return () => window.removeEventListener(event, handler);
  }, []);

  // Runs before the effect of a Popover the editor is in, which keeps focus
  // that is already inside its card.
  React.useEffect(() => {
    if (focusOnOpen) fieldRef.current?.focus();
  }, [focusOnOpen]);

  if (targetIds.length === 0) return null;

  const add = (keyword: string) => {
    if (targetIds.length > 1) {
      void addKeywords(targetIds, [keyword]);
    } else {
      void addKeyword(targetIds[0], keyword);
    }
  };

  const remove = (keyword: string) => {
    if (targetIds.length > 1) {
      void removeKeywords(targetIds, [keyword]);
    } else {
      void removeKeyword(targetIds[0], keyword);
    }
  };

  return (
    <Stack gap={4}>
      {targetIds.length > 1 && (
        <Text size="xs" tone="muted">
          {t("Editing {count} photos (shared keywords)", { count: targetIds.length })}
        </Text>
      )}
      <KeywordInput
        values={sharedKeywords}
        onAdd={add}
        onRemove={remove}
        suggestions={suggestions}
        placeholder={t("Add keyword…")}
        ariaLabel={t("Add keyword")}
        removeLabel={(k) => t("Remove keyword {keyword}", { keyword: k })}
        inputRef={fieldRef}
      />
    </Stack>
  );
}
