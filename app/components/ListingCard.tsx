import { formatTimeRange, hasClockTime } from '@/lib/datetime';
import { CATEGORY_COLOR, CATEGORY_LABEL } from '@/lib/categories';
import type { CityConfig } from '@/lib/cities';
import type { GroupedListing } from '@/lib/group-listings';
import type { StockFields } from '@/lib/stock-photos';
import {
  stripFreeWord,
  hasLimits,
  buildImageAlt,
  directionsUrlForStop,
  availInfo,
  statusLabel,
  buildCalendarUrl,
  buildGoogleCalendarUrl,
  icsFilename,
} from '@/lib/listing-display';
import { creditFor } from '@/lib/image-hosts';
import PhotoCredit from '@/app/components/PhotoCredit';

// One listing card, rendered on the server so the listing is in the raw HTML.
// Used by the hub pages and the city guide, today and this weekend pages.
// The place line of the city home cards (placeLabel() in public/<city>/index.html):
// the address, with the neighbourhood added when the address does not already
// name it. The city's own name is ignored in that comparison.
function placeLabel(address: string | null, neighbourhood: string, cityName: string): string {
  if (!address) return neighbourhood;
  const norm = (t: string) =>
    t.toLowerCase().replace(new RegExp(`\\b${cityName.toLowerCase()}\\b`, 'g'), '').replace(/\s+/g, ' ').trim();
  return norm(address).includes(norm(neighbourhood)) ? address : `${address}, ${neighbourhood}`;
}

// Long date and stop lists fold away so every card keeps the same height.
const DATES_SHOWN = 2;

export default function ListingCard({
  listing,
  cityConfig,
  isAndroid,
  area,
}: {
  listing: GroupedListing;
  cityConfig: CityConfig;
  isAndroid: boolean;
  // Set when the card is shown on another place's page: links to its own page.
  area?: { slug: string; label: string };
}) {
  const status = listing.groupStatus;
  const stock = (listing as GroupedListing & StockFields).image_stock
    ? { alt: (listing as GroupedListing & StockFields).image_alt ?? '' }
    : null;
  const avail = status === 'ended' ? null : availInfo(listing);
  const windows = listing.stops[0]?.windows ?? [{ start_time: listing.start_time, end_time: listing.end_time }];
  return (
    <li
      className={`card${listing.sponsored ? ' sponsored' : ''}`}
      style={listing.sponsored ? undefined : { borderLeftColor: CATEGORY_COLOR[listing.category] }}
    >
      {listing.sponsored && <div className="sponsored-flag">Sponsored</div>}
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
          <div className="card-top">
            <div className="tag-row">
              <span className="tag cat">
                <span className="cat-dot" style={{ background: CATEGORY_COLOR[listing.category] }} />
                {CATEGORY_LABEL[listing.category]}
              </span>
            </div>
            <span className={`status-badge ${status}`}>
              {status !== 'ended' && <span className="dot" />}
              {status === 'ended' ? 'Ended' : statusLabel(status, listing.start_time)}
            </span>
          </div>
          <div className="card-text">
            <div className="card-what">{stripFreeWord(listing.what)}</div>
            <div className="card-brand">{listing.brand}</div>
          </div>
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
      {listing.description && (
        <div className="card-desc-phone">
          <details className="desc-more" name="card-desc">
            <summary>About this event{hasLimits(listing.description) && <span className="desc-limits">Limits apply</span>}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></summary>
            <div className="card-description">{listing.description}</div>
          </details>
        </div>
      )}
      {listing.stops.length > 1 && (
        <details className="card-more">
          <summary>All {listing.stops.length} places and times</summary>
        <div className="card-stops">
          {listing.stops.map((stop, i) => (
            <div className="card-stop" key={i}>
              <div className="card-stop-meta-group">
                <span className="card-stop-meta card-stop-location">{stop.neighbourhood}</span>
                {stop.windows.map((w, wi) => (
                  <span className="card-stop-meta" key={wi}>
                    {formatTimeRange(w.start_time, w.end_time)}
                  </span>
                ))}
              </div>
              <a
                href={directionsUrlForStop(stop, cityConfig)}
                target="_blank"
                rel="noopener"
                className="directions-link"
              >
                Get directions
              </a>
            </div>
          ))}
        </div>
        </details>
      )}
      <div className="card-meta">
        {listing.stops.length <= 1 && (
          <>
            <a
              className="where-link"
              href={directionsUrlForStop(listing.stops[0], cityConfig)}
              target="_blank"
              rel="noopener"
            >
              {placeLabel(listing.address, listing.neighbourhood, cityConfig.name)}
            </a>
            {windows.slice(0, DATES_SHOWN).map((w, i) => (
              <span key={i}>{formatTimeRange(w.start_time, w.end_time)}</span>
            ))}
            {windows.length > DATES_SHOWN && (
              <details className="card-more">
                <summary>{windows.length - DATES_SHOWN} more {windows.length - DATES_SHOWN === 1 ? 'date' : 'dates'}</summary>
                {windows.slice(DATES_SHOWN).map((w, i) => (
                  <span key={i}>{formatTimeRange(w.start_time, w.end_time)}</span>
                ))}
              </details>
            )}
          </>
        )}
        {avail && <span className={`avail ${avail.cls}`}>{avail.text}</span>}
        {area && <a className="card-area" href={`/${cityConfig.slug}/${area.slug}`}>See {area.label}</a>}
      </div>
      {/* Nothing to register for or go to once it has ended. */}
      {status !== 'ended' && <div className="card-actions">
        {listing.signup_url && (
          <a
            href={listing.signup_url}
            target="_blank"
            rel="noopener"
            className="signup-link"
          >
            Register
          </a>
        )}
        {hasClockTime(new Date(listing.start_time)) && (
          isAndroid ? (
            <a
              href={buildGoogleCalendarUrl(listing)}
              target="_blank"
              rel="noopener"
              className="calendar-link"
            >
              Add to calendar
            </a>
          ) : (
            <a
              href={buildCalendarUrl(listing)}
              download={icsFilename(listing)}
              className="calendar-link"
            >
              Add to calendar
            </a>
          )
        )}
        {listing.stops.length <= 1 && (
          <a
            href={directionsUrlForStop(listing.stops[0], cityConfig)}
            target="_blank"
            rel="noopener"
            className="directions-link"
          >
            Get directions
          </a>
        )}
        {/* Invisible stand-ins for any missing action keep the gap the same as a row with all three. */}
        {!listing.signup_url && <span className="card-action-ghost" aria-hidden="true">Register</span>}
        {!hasClockTime(new Date(listing.start_time)) && <span className="card-action-ghost" aria-hidden="true">Add to calendar</span>}
        {listing.stops.length > 1 && <span className="card-action-ghost" aria-hidden="true">Get directions</span>}
      </div>}
    </li>
  );
}
