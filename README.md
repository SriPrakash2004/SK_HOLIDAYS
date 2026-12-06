# SK Holidays website

Static website for the private Dzire cab service based in Vadagarai, Periyakulam, Theni District, Tamil Nadu. The booking calendar reads the manually maintained `availability.json` file; it does not require a database or server function.

## Booking availability: daily manual update

Edit [`availability.json`](./availability.json) and deploy the change whenever dates become booked or open:

```json
{
  "bookedDates": [
    "2026-12-10",
    "2026-12-12"
  ],
  "bookedRanges": [
    {
      "start": "2026-12-15",
      "end": "2026-12-17"
    }
  ]
}
```

Use `YYYY-MM-DD` dates. `bookedRanges` includes both its start and end date, making it convenient for round trips. Remove dates/ranges when they become available again. Keep the arrays empty when there are no booked dates. If the file cannot be loaded, the calendar shows future dates as open with a warning instead of incorrectly disabling every date.

Deploy this folder to Netlify. The booking form opens WhatsApp with the trip details filled in; the customer reviews the message and taps Send. WhatsApp must be configured on the phone or browser. A WhatsApp enquiry does not automatically change the calendar: update `availability.json` yourself when you confirm a booking.

## Local preview

Serve this folder with a static web server to test the calendar and form, for example:

```powershell
npx serve .
```

The calendar reads `availability.json` over HTTP. Opening the HTML directly using `file://` may prevent the browser from reading that file; use a local server for a full preview.

## Launch and local SEO

The production domain has not been supplied yet. Before launch, replace `https://skholidays.example` with the final HTTPS domain in every page's canonical and Open Graph URLs, the BlogPosting structured data, `assets/js/seo.js`, `robots.txt` and `sitemap.xml`. The competitor website is not used as SK Holidays' domain. The current business location and service area content is Vadagarai, Periyakulam, Theni District, Tamil Nadu.

The gallery and blog use optimized JPEG versions of the supplied car photos to keep page loads lighter; the original PNG files remain in `assets/images/`.

After launch, verify the site in Google Search Console, submit the live `/sitemap.xml`, and keep the Google Business Profile business name, phone and address consistent with the website. Rankings for competitor searches cannot be guaranteed; they depend on relevance, competition, reviews, links and ongoing content quality.

The contact email and phone numbers are already shown in the site. Confirm the WhatsApp number in `assets/js/seo.js`. Have the owner approve actual fares, payments, toll/parking, cancellation and refund policies in `pages/terms-and-conditions.html` before publishing final terms.

## Main pages

- `index.html` — homepage, booking calendar and vehicle gallery.
- `pages/` — separate about, service, destination, contact, policy, terms, blog index and blog detail pages.
- `availability.json` — manually maintained booked dates and date ranges.
- `assets/css/` and `assets/js/` — shared styles and page interactions.
