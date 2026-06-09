#!/usr/bin/env node
// Fetches 5-star reviews from Google Places API (New) and updates src/data/reviews.json
// Requires: GOOGLE_PLACES_API_KEY environment variable
// Place ID: ChIJD_DXSq7umhIRCw-3QE4kKCg (Cárnicas Arroyo, Alcázar de San Juan)

import { writeFileSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REVIEWS_PATH = join(__dirname, '../src/data/reviews.json');
const PLACE_ID = 'ChIJD_DXSq7umhIRCw-3QE4kKCg';
const API_KEY = process.env.GOOGLE_PLACES_API_KEY;

if (!API_KEY) {
  console.error('❌ Missing GOOGLE_PLACES_API_KEY environment variable');
  process.exit(1);
}

async function fetchReviews() {
  const url = `https://places.googleapis.com/v1/places/${PLACE_ID}`;

  console.log(`📍 Fetching reviews for Place ID: ${PLACE_ID}`);

  const res = await fetch(url, {
    headers: {
      'X-Goog-Api-Key': API_KEY,
      'X-Goog-FieldMask': 'reviews',
      'Accept-Language': 'es',
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Places API error ${res.status}: ${body}`);
  }

  const data = await res.json();
  const allReviews = data.reviews ?? [];

  console.log(`📥 Total reviews received from API: ${allReviews.length}`);

  // Filter only 5-star reviews with actual text
  const fiveStarReviews = allReviews.filter(
    (r) => r.rating === 5 && r.text?.text?.trim().length > 0
  );

  console.log(`⭐ 5-star reviews with text: ${fiveStarReviews.length}`);

  if (fiveStarReviews.length === 0) {
    console.warn('⚠️  No 5-star reviews found. Keeping existing reviews.json unchanged.');
    return;
  }

  // Map to our schema
  const reviews = fiveStarReviews.map((r) => ({
    author: r.authorAttribution?.displayName ?? 'Cliente',
    rating: r.rating,
    text: r.text?.text ?? '',
    relativeTime: r.relativePublishTimeDescription ?? '',
    profilePhoto: r.authorAttribution?.photoUri ?? '',
  }));

  // Write to file
  writeFileSync(REVIEWS_PATH, JSON.stringify(reviews, null, 2) + '\n', 'utf8');
  console.log(`✅ Updated ${REVIEWS_PATH} with ${reviews.length} reviews`);

  // Print summary
  reviews.forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.author} — "${r.text.substring(0, 60)}..."`);
  });
}

fetchReviews().catch((err) => {
  console.error('❌ Error fetching reviews:', err.message);
  // Exit 0 so the GitHub Action doesn't fail the workflow if the API is down
  // The existing reviews.json will remain unchanged
  process.exit(0);
});
