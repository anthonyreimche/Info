// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// A Keywords button in Develop's status bar, after core's flag, stars, label and
// keyword count (the develop-photo-metadata slot). It opens the Info panel's
// keyword editor above the bar, so keywords can be added and taken off without
// leaving Develop.

import { React, api } from "./rt";
import { KeywordEditor } from "./KeywordEditor";

export const KEYWORDS_SLOT_ID = "safelight.info.status-keywords";

export const STATUS_KEYWORDS_CLASS = "safelight-info-status-keywords";

export function statusKeywordsCss(): string {
  return `
:where(.${STATUS_KEYWORDS_CLASS}) { display: flex; align-items: center; }
`;
}

export function StatusKeywords() {
  const { StatusButton } = api.ui;
  const { Popover } = api.components;
  const hasPhoto = api.stores.useCatalogStore((s) => s.activePhotoId !== null);
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const t = api.i18n.useT();

  if (!hasPhoto) return null;

  return (
    <div ref={rootRef} className={STATUS_KEYWORDS_CLASS}>
      <StatusButton
        onClick={() => setOpen((o) => !o)}
        title={t("Add or remove this photo's keywords")}
        aria-haspopup="dialog"
        expanded={open}
      >
        {t("Keywords")}
      </StatusButton>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        ariaLabel={t("Keywords")}
        anchor={rootRef}
        placement="top-start"
      >
        <KeywordEditor focusOnOpen />
      </Popover>
    </div>
  );
}
