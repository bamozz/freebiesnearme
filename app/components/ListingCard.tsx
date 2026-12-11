import { formatTimeRange, hasClockTime } from '@/lib/datetime';
import { CATEGORY_COLOR, CATEGORY_LABEL } from '@/lib/categories';
import type { CityConfig } from '@/lib/cities';
import type { GroupedListing } from '@/lib/group-listings';
import {
  stripFreeWord,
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
export default function ListingCard({
  listing,
  cityConfig,
  isAndroid,
}: {
  listing: GroupedListing;
  cityConfig: CityConfig;
  isAndroid: boolean;
}) {
  const status = listing.groupStatus;
  const avail = availInfo(listing);
  return (
    <li
      className={`card${listing.sponsored ? ' sponsored' : ''}`}
      style={listing.sponsored ? undefined : { borderLeftColor: CATEGORY_COLOR[listing.category] }}
    >
      {listing.sponsored && <div className="sponsored-flag">Sponsored</div>}
      <div className={`card-main${listing.image_url ? '' : ' no-media'}`}>
        {listing.image_url && (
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
              <span className="tag cat" style={{ color: CATEGORY_COLOR[listing.category] }}>
                {CATEGORY_LABEL[listing.category]}
              </span>
            </div>
            <span className={`status-badge ${status}`}>
              {status !== 'ended' && <span className="dot" />}
              {statusLabel(status, listing.start_time)}
            </span>
          </div>
          <div className="card-text">
            <div className="card-what">{stripFreeWord(listing.what)}</div>
            <div className="card-brand">{listing.brand}</div>
          </div>
        </div>
      </div>
      <PhotoCredit listing={listing} />
      {listing.description && <div className="card-description">{listing.description}</div>}
      {listing.stops.length > 1 && (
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
                &#128205; Get directions
              </a>
            </div>
          ))}
        </div>
      )}
      <div className="card-meta">
        {listing.stops.length <= 1 && (
          <span>
            {formatTimeRange(listing.start_time, listing.end_time)} &middot; {listing.neighbourhood}
          </span>
        )}
        {avail && <span className={`avail ${avail.cls}`}>{avail.text}</span>}
      </div>
      <div className="card-actions">
        {listing.signup_url && (
          <a
            href={listing.signup_url}
            target="_blank"
            rel="noopener"
            className="signup-link"
          >
            &#128221; Register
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
              &#128197; Add to calendar
            </a>
          ) : (
            <a
              href={buildCalendarUrl(listing)}
              download={icsFilename(listing)}
              className="calendar-link"
            >
              &#128197; Add to calendar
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
            &#128205; Get directions
          </a>
        )}
        {/* Invisible stand-ins for any missing action keep the gap the same as a row with all three. */}
        {!listing.signup_url && <span className="card-action-ghost" aria-hidden="true">&#128221; Register</span>}
        {!hasClockTime(new Date(listing.start_time)) && <span className="card-action-ghost" aria-hidden="true">&#128197; Add to calendar</span>}
        {listing.stops.length > 1 && <span className="card-action-ghost" aria-hidden="true">&#128205; Get directions</span>}
      </div>
    </li>
  );
}
