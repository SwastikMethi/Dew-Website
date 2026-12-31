-- Keep daily totals separate from feedback so counting never needs individual event records.
-- An empty button gives installer reports a single non-null key per day, version and event.
CREATE TABLE IF NOT EXISTS daily_metrics (
  day TEXT NOT NULL,
  version TEXT NOT NULL,
  event TEXT NOT NULL,
  button TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, version, event, button),
  CHECK ((event = 'download_click' AND button IN ('hero', 'setup'))
      OR (event IN ('fresh_install', 'upgrade') AND button = ''))
) WITHOUT ROWID;
