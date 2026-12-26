// Authoritative server-side property config.
// create-checkout.js reads this to verify prices from the client
// and to calculate fees — never trust amounts sent from the browser.

const PROPERTIES = {
  // Harbour — Playa Gigante, Nicaragua
  'c14d1f89-cbac-499c-a4aa-f2b0e8f2278e': {
    name:         'Shankton Harbour',
    directOff:    9,      // percent off the calendar rate: about 5% under refundable Airbnb after tax
    weeklyOff:    17,     // percent off stays of 7+ nights, matches Airbnb's weekly discount
    maxGuests:    8,
    extraGuestFee: 2500,  // cents per guest per night, $5 under Airbnb
    image:        '/images/nica/harbour/hero.jpg',
    cleaningFee:  7500,   // cents
    petFee:       7500,   // $75 per stay, same as Hospitable
    taxRate:      15,     // percent — Nicaragua IVA
    taxLabel:     'Nicaragua IVA',
    // pricingPropertyId: same as propertyId (no separate pricing source)
  },

  // Tower — Playa Gigante, Nicaragua
  '9c4ac1ba-6bc9-40b6-9f8e-0d6d18ea39e5': {
    name:         'Shankton Tower',
    maxGuests:    12,
    extraGuestFee: 2500,  // cents per guest per night, $5 under Airbnb
    image:        '/images/nica/tower/hero.jpg',
    cleaningFee:  7500,
    petFee:       7500,   // $75 per stay, same as Hospitable
    taxRate:      15,
    taxLabel:     'Nicaragua IVA',
  },

  // Treehouse (Villa Orquídea) — Redonda Bay, Playa Gigante, Nicaragua
  '547ee70e-1467-4e57-bf19-5f120bc23058': {
    name:         'Shankton Treehouse',
    directOff:    9,      // percent off the calendar rate: about 5% under refundable Airbnb after tax
    weeklyOff:    15,     // percent off stays of 7+ nights, matches Airbnb's weekly discount
    maxGuests:    6,
    extraGuestFee: 2500,  // cents per guest per night, $5 under Airbnb
    image:        '/images/nica/treehouse/hero.jpg',
    cleaningFee:  7500,   // TODO(Clifton): confirm — placeholder mirrors Harbour/Tower
    petFee:       7500,   // $75 per stay
    taxRate:      15,
    taxLabel:     'Nicaragua IVA',
  },

  // Peninsula Unit A — Belmont Shore, Long Beach, CA
  'c4a7f5ea-4ad5-4051-91c0-e72573fc21ba': {
    name:            'Shankton Peninsula · Unit A',
    maxGuests:    6,
    extraGuestFee: 3500,  // cents per guest per night, $5 under Airbnb
    cleaningFee:     25000,
    petFee:          15000,
    taxRate:         13.02,  // Long Beach TOT
    taxLabel:        'Long Beach TOT',
    pricingPropertyId: 'd2840288-b09e-49e9-8f97-a69f6b34f6d4',
  },

  // Peninsula Unit B — Belmont Shore, Long Beach, CA
  'd2840288-b09e-49e9-8f97-a69f6b34f6d4': {
    name:         'Shankton Peninsula · Unit B',
    maxGuests:    6,
    extraGuestFee: 3500,  // cents per guest per night, $5 under Airbnb
    cleaningFee:  25000,
    petFee:       15000,
    taxRate:      13.02,
    taxLabel:     'Long Beach TOT',
  },
};

// The nightly rate covers this many guests at every home.
const GUESTS_INCLUDED = 2;

function extraGuestCents(cfg, guests, nights) {
  return Math.max(0, guests - GUESTS_INCLUDED) * nights * (cfg.extraGuestFee || 0);
}

// Direct price for the nights, from Hospitable calendar days.
// Quote and checkout both use this, so they always match.
function nightsCents(cfg, days) {
  const calendar = days.reduce((sum, d) => sum + d.price.amount, 0);
  const weekly = days.length >= 7 ? (cfg.weeklyOff || 0) : 0;
  return Math.round(calendar * (100 - (cfg.directOff || 0)) * (100 - weekly) / 1000000) * 100;  // whole dollars
}

module.exports = { PROPERTIES, GUESTS_INCLUDED, extraGuestCents, nightsCents };
