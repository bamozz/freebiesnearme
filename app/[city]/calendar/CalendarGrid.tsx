'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { TORONTO_TZ, hasClockTime, torontoDateKey, formatTimeRange } from '@/lib/datetime';
import { CATEGORY_COLOR, CATEGORY_LABEL } from '@/lib/categories';
import { stripFreeWord, directionsUrlForStop, buildImageAlt } from '@/lib/listing-display';
import { cityForListing } from '@/lib/cities';
import { creditFor } from '@/lib/image-hosts';
import PhotoCredit from '@/app/components/PhotoCredit';
import type { GroupedListing, ListingStop } from '@/lib/group-listings';
import type { StockFields } from '@/lib/stock-photos';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LABELS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function dateKeysBetween(startKey: string, endKey: string): string[] {
  const [sy, sm, sd] = startKey.split('-').map(Number);
  const cursor = new Date(Date.UTC(sy, sm - 1, sd));
  const end = new Date(`${endKey}T00:00:00Z`);
  const keys: string[] = [];
  // Sanity cap so a corrupt/absurd date range can't hang the tab.
  for (let i = 0; i < 120 && cursor <= end; i++) {
    keys.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return keys;
}

// Every Toronto-local calendar date one time window occupies. Mirrors the
// half-open-midnight-end convention used everywhere else on the site
// (formatTimeRange, buildFeedIcs's all-day VEVENT end date).
function windowDateKeys(window: { start_time: string; end_time: string | null }): string[] {
  const start = new Date(window.start_time);
  const startKey = torontoDateKey(start);
  if (!window.end_time) return [startKey];

  const end = new Date(window.end_time);
  const effectiveEndKey = hasClockTime(end)
    ? torontoDateKey(end)
    : torontoDateKey(new Date(end.getTime() - 60000));

  if (effectiveEndKey <= startKey) return [startKey];
  return dateKeysBetween(startKey, effectiveEndKey);
}

// Every date a stop occupies, across all of its windows (a stop can now
// carry several dates at the same location, e.g. a book sale running
// Oct 1, 2, 3).
function stopDateKeys(stop: { windows: { start_time: string; end_time: string | null }[] }): string[] {
  const keys = new Set<string>();
  for (const w of stop.windows) {
    for (const key of windowDateKeys(w)) keys.add(key);
  }
  return [...keys];
}

// Union of every stop's dates, so a grouped listing gets a dot on any day
// at least one of its locations is running - not just its earliest stop.
function listingDateKeys(listing: GroupedListing): string[] {
  const keys = new Set<string>();
  for (const stop of listing.stops) {
    for (const key of stopDateKeys(stop)) keys.add(key);
  }
  return [...keys];
}

// Which of a grouped listing's stops are actually happening on a given
// day - a multi-location promo could in principle run different stops on
// different dates, so the day panel only shows what's really on that day.
function stopsOnDay(listing: GroupedListing, dayKey: string): ListingStop[] {
  return listing.stops.filter((stop) => stopDateKeys(stop).includes(dayKey));
}

// Within one stop, only the window(s) actually happening on the given
// day - so picking Oct 2 on a book sale running Oct 1-3 at one library
// shows just that day's hours, not all three dates again.
function windowsOnDay(
  stop: { windows: { start_time: string; end_time: string | null }[] },
  dayKey: string
): { start_time: string; end_time: string | null }[] {
  return stop.windows.filter((w) => windowDateKeys(w).includes(dayKey));
}

function getMonthWeeks(year: number, month: number): (string | null)[][] {
  const startWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (string | null)[] = Array(startWeekday).fill(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

// The next 60 days from today, for the pinned date strip on phones.
function stripKeys(fromKey: string): string[] {
  const [y, m, d] = fromKey.split('-').map(Number);
  const keys: string[] = [];
  for (let i = 0; i < 60; i++) keys.push(new Date(Date.UTC(y, m - 1, d + i)).toISOString().slice(0, 10));
  return keys;
}

function todayKey(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: TORONTO_TZ });
}

// Arrow-into-line icon: as given, points right (away from the line) - used
// as-is for "expand" (panel grows rightward). Mirrored left-right for
// "collapse" so the arrow points back toward the line (panel shrinks
// leftward). A vertical flip is a no-op here since the glyph is already
// symmetric top-to-bottom.
function PanelToggleIcon({ direction }: { direction: 'expand' | 'collapse' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      style={{ transform: direction === 'collapse' ? 'scaleX(-1)' : undefined }}
    >
      <path d="M0 0h24v24H0z" fill="none" />
      <path
        fill="currentColor"
        d="m17.172 11l-4.657-4.657l1.414-1.414L21 12l-7.071 7.071l-1.414-1.414L17.172 13H8v-2zM4 19V5h2v14z"
      />
    </svg>
  );
}

export default function CalendarGrid({ listings }: { listings: GroupedListing[] }) {
  const now = new Date();
  const nowParts = new Intl.DateTimeFormat('en-US', { timeZone: TORONTO_TZ, year: 'numeric', month: 'numeric' })
    .formatToParts(now)
    .reduce<Record<string, string>>((acc, p) => { acc[p.type] = p.value; return acc; }, {});
  const [year, setYear] = useState(Number(nowParts.year));
  const [month, setMonth] = useState(Number(nowParts.month) - 1);
  const [selectedKey, setSelectedKey] = useState<string | null>(todayKey());
  const [collapsed, setCollapsed] = useState(false);
  const [showMonth, setShowMonth] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const listingsByDate = useMemo(() => {
    const map = new Map<string, GroupedListing[]>();
    for (const listing of listings) {
      for (const key of listingDateKeys(listing)) {
        const arr = map.get(key) ?? [];
        arr.push(listing);
        map.set(key, arr);
      }
    }
    return map;
  }, [listings]);

  const weeks = useMemo(() => getMonthWeeks(year, month), [year, month]);
  const today = todayKey();
  const selectedListings = selectedKey ? listingsByDate.get(selectedKey) ?? [] : [];
  const strip = useMemo(() => stripKeys(today), [today]);

  // Keep the picked day in view inside the date strip.
  useEffect(() => {
    const row = stripRef.current;
    const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row || !chip) return;
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
  }, [selectedKey]);

  // Phones: pick a day from the pinned strip. The list starts right under the strip.
  function pickFromStrip(key: string) {
    setSelectedKey(key);
    setShowMonth(false);
    setYear(Number(key.slice(0, 4)));
    setMonth(Number(key.slice(5, 7)) - 1);
    scrollUnderStrip(panelRef.current);
  }

  // Phones: put an element just under the pinned header and strip.
  function scrollUnderStrip(el: HTMLElement | null) {
    requestAnimationFrame(() => {
      const bar = stripRef.current?.parentElement;
      if (!el || !bar || getComputedStyle(bar).display === 'none') return;
      const pinned = (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight + 8;
      const top = el.getBoundingClientRect().top + window.scrollY - pinned;
      if (Math.abs(top - window.scrollY) > 4) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  }

  function selectDay(key: string) {
    setCollapsed(false);
    // Phones: a day picked in the opened month closes it and shows the list under the strip.
    if (showMonth) {
      setSelectedKey(key);
      setShowMonth(false);
      scrollUnderStrip(panelRef.current);
      return;
    }
    setSelectedKey((prev) => (prev === key ? null : key));
    // On the mobile stacked layout the panel sits below the whole grid, so
    // bring it into view instead of leaving the user to scroll down past
    // every week row to see what they just picked.
    requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  function goToMonth(delta: number) {
    let newMonth = month + delta;
    let newYear = year;
    if (newMonth < 0) { newMonth = 11; newYear -= 1; }
    if (newMonth > 11) { newMonth = 0; newYear += 1; }
    setYear(newYear);
    setMonth(newMonth);
    setSelectedKey(null);
  }

  return (
    <div className={`cal-wrap${showMonth ? ' cal-month-open' : ''}`}>
      <div className="cal-strip-bar">
        <div className="cal-strip" ref={stripRef} role="group" aria-label="Pick a day">
          {strip.map((key) => {
            const n = (listingsByDate.get(key) ?? []).length;
            const d = new Date(`${key}T00:00:00Z`);
            return (
              <button
                type="button"
                key={key}
                className={`cal-chip${key === today ? ' cal-chip-today' : ''}`}
                aria-pressed={key === selectedKey}
                aria-label={`${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })}, ${n} ${n === 1 ? 'event' : 'events'}`}
                onClick={() => pickFromStrip(key)}
              >
                <span className="cal-chip-wd">{key === today ? 'Today' : WEEKDAY_LABELS[d.getUTCDay()]}</span>
                <span className="cal-chip-num">{d.getUTCDate()}</span>
                <span className="cal-chip-count">{n ? n : ''}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="cal-month-toggle"
          aria-expanded={showMonth}
          onClick={() => {
            const open = !showMonth;
            setShowMonth(open);
            scrollUnderStrip(open ? gridRef.current : panelRef.current);
          }}
        >
          {showMonth ? 'Hide month' : 'Month'}
        </button>
      </div>
      <div className="cal-layout">
        <div className={`cal-panel-col${collapsed ? ' cal-panel-collapsed' : ''}`}>
          <div className="cal-day-panel" ref={panelRef}>
            <div className="cal-day-panel-header">
              <h2 className="cal-day-panel-title">
                {selectedKey
                  ? new Date(`${selectedKey}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })
                  : 'Pick a day'}
              </h2>
              <button
                type="button"
                className="cal-panel-toggle"
                onClick={() => setCollapsed((c) => !c)}
                aria-expanded={!collapsed}
                aria-label={collapsed ? 'Expand event panel' : 'Collapse event panel'}
              >
                <PanelToggleIcon direction={collapsed ? 'expand' : 'collapse'} />
              </button>
            </div>

            <div className="cal-day-panel-body">
              {!selectedKey && (
                <p className="cal-day-panel-placeholder">Select a day on the calendar to see what&apos;s on.</p>
              )}

              {selectedKey && (
                selectedListings.length === 0 ? (
                  <p className="cal-day-empty-msg">No free listings on this day.</p>
                ) : (
                  <ul className="cal-day-list">
                    {selectedListings.map((listing) => {
                      const dayKey = selectedKey as string;
                      const stops = stopsOnDay(listing, dayKey);
                      const stock = (listing as GroupedListing & StockFields).image_stock
                        ? { alt: (listing as GroupedListing & StockFields).image_alt ?? '' }
                        : null;
                      return (
                        <li className="cal-day-item" key={listing.id}>
                          <div className={`card-main${listing.image_url ? '' : ' no-media'}`}>
                            {stock ? (
                              <div className="card-media stock">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={listing.image_url!} alt={`${stock.alt ? `${stock.alt}, ` : ''}stock photo, not from this event`} loading="lazy" />
                                <span className="stock-badge">Stock</span>
                              </div>
                            ) : listing.image_url && (
                              <div
                                className="card-media"
                                data-image={listing.image_url}
                                data-insta={listing.insta_url ?? ''}
                                data-image-source={listing.image_source ?? ''}
                                data-fit={listing.image_fit ?? ''}
                                data-author={creditFor(listing)?.author ?? ''}
                                data-licence={creditFor(listing)?.licence ?? ''}
                                style={listing.image_fit === 'contain' ? { background: `${CATEGORY_COLOR[listing.category]}1F` } : undefined}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={listing.image_url} alt={buildImageAlt(listing)} loading="lazy" />
                              </div>
                            )}
                            <div className="card-content">
                              <span className="tag cat">
                <span className="cat-dot" style={{ background: CATEGORY_COLOR[listing.category] }} />
                                {CATEGORY_LABEL[listing.category]}
                              </span>
                              <div className="cal-day-item-what">{stripFreeWord(listing.what)}</div>
                              <div className="cal-day-item-brand">{listing.brand}</div>
                            </div>
                          </div>
                          {stock ? (
                            <div className="photo-credit">
                              Stock photo, not from this event: {listing.image_author} on{' '}
                              <a href={listing.image_source ?? 'https://unsplash.com/'} target="_blank" rel="noopener">Unsplash</a>.
                            </div>
                          ) : (
                            <PhotoCredit listing={listing} />
                          )}
                          {listing.description && <div className="card-description">{listing.description}</div>}

                          {stops.length > 1 ? (
                            <div className="cal-day-item-stops">
                              {stops.map((stop, i) => (
                                <div className="cal-day-item-stop" key={i}>
                                  {windowsOnDay(stop, dayKey).map((w, wi) => (
                                    <div className="cal-day-item-meta" key={wi}>
                                      {formatTimeRange(w.start_time, w.end_time)} &middot; {stop.neighbourhood}
                                    </div>
                                  ))}
                                  <a href={directionsUrlForStop(stop, cityForListing(listing))} target="_blank" rel="noopener" className="directions-link">
                                    Get directions
                                  </a>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <>
                              {windowsOnDay(stops[0], dayKey).map((w, wi) => (
                                <div className="cal-day-item-meta" key={wi}>
                                  {formatTimeRange(w.start_time, w.end_time)} &middot; {stops[0].neighbourhood}
                                </div>
                              ))}
                              <a href={directionsUrlForStop(stops[0], cityForListing(listing))} target="_blank" rel="noopener" className="directions-link">
                                Get directions
                              </a>
                            </>
                          )}

                          {listing.signup_url && (
                            <a href={listing.signup_url} target="_blank" rel="noopener" className="signup-link">
                              Register
                            </a>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )
              )}
            </div>
          </div>
        </div>

        <div className="cal-grid-col" ref={gridRef}>
          <div className="cal-nav">
            <button type="button" className="cal-nav-btn" onClick={() => goToMonth(-1)} aria-label="Previous month">
              &#8592;
            </button>
            <div className="cal-nav-label">{MONTH_LABELS[month]} {year}</div>
            <button type="button" className="cal-nav-btn" onClick={() => goToMonth(1)} aria-label="Next month">
              &#8594;
            </button>
          </div>

          <div className="cal-grid">
            <div className="cal-weekdays">
              {WEEKDAY_LABELS.map((w) => <div key={w} className="cal-weekday">{w}</div>)}
            </div>
            {weeks.map((week, wi) => (
              <div className="cal-week" key={wi}>
                {week.map((key, di) => {
                  if (!key) return <div className="cal-day cal-day-empty" key={di} />;
                  const dayListings = listingsByDate.get(key) ?? [];
                  const dayNum = Number(key.slice(-2));
                  const isToday = key === today;
                  const isSelected = key === selectedKey;
                  return (
                    <button
                      type="button"
                      key={key}
                      className={`cal-day${isToday ? ' cal-day-today' : ''}${isSelected ? ' cal-day-selected' : ''}${dayListings.length ? ' cal-day-has-events' : ''}`}
                      onClick={() => selectDay(key)}
                    >
                      <span className="cal-day-num">{dayNum}</span>
                      {dayListings.length > 0 && (
                        <span className="cal-day-dots">
                          {dayListings.slice(0, 3).map((l) => (
                            <span key={l.id} className="cal-dot" style={{ background: CATEGORY_COLOR[l.category] }} />
                          ))}
                          {dayListings.length > 3 && <span className="cal-dot-more">+{dayListings.length - 3}</span>}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
