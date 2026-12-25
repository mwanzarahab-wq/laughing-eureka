-- Seed data for Funn. Spots are inserted first (serial ids 1..9), then their
-- reviews and menu items reference those ids in insertion order.

INSERT INTO "spots" ("name", "category", "tagline", "description", "address", "neighborhood", "image_url", "price_level") VALUES
('Cinder & Rye', 'restaurant', 'Wood-fired bistro & bakery', 'A former grain mill turned all-day bistro. Everything passes through the wood oven at the center of the room — from morning sourdough to the evening whole-roast celeriac. Come for the smell alone.', '14 Miller''s Wynd', 'Old Mill Quarter', 'https://picsum.photos/seed/cinderrye/1200/900', '$$$'),
('Blue Marlin Counter', 'restaurant', 'Raw bar & day-boat catch', 'Fifteen stools around a marble counter and whatever the day boats brought in. No printed menu — the chalkboard changes twice a day. Oysters shucked to order and a short, sharp list of coastal whites.', '2 Ferry Slip', 'Harborside', 'https://picsum.photos/seed/bluemarlin/1200/900', '$$$'),
('Masa Madre', 'restaurant', 'Nixtamal taqueria', 'Corn is ground in-house every morning for tortillas that arrive still steaming. A tiny, loud, joyful room where the salsa flight is mandatory and the horchata is spiked with toasted rice.', '88 Calle Verde', 'Solano Flats', 'https://picsum.photos/seed/masamadre/1200/900', '$$'),
('Larkspur Commons', 'park', 'Wildflower meadow & lawns', 'Nineteen acres of restored meadow in the middle of the city. Mown paths wind through knee-high larkspur and coneflower, with a cluster of old oaks at the crown of the hill perfect for a slow afternoon.', 'Commons Gate, Elm Row', 'Highfield', 'https://picsum.photos/seed/larkspur/1200/900', 'Free'),
('Ironwood Ridge Trailhead', 'park', 'Ridge-line hiking & overlooks', 'The trailhead for a 6.4-mile ridge loop with three overlooks and a surprising amount of shade. Steep in the first half-mile, then it mellows into one of the best sunset walks around.', 'End of Quarry Road', 'North Bench', 'https://picsum.photos/seed/ironwood/1200/900', 'Free'),
('Tidewater Boardwalk', 'park', 'Salt marsh & tidal flats', 'A mile of raised boardwalk over a living salt marsh. Bring binoculars — herons, egrets and, if you time the low tide, fiddler crabs by the thousand. Benches every few hundred feet.', 'Marsh Landing Lot', 'Eastport', 'https://picsum.photos/seed/tidewater/1200/900', 'Free'),
('The Vinyl Vault', 'spot', 'Record shop & listening bar', 'Crate-dig by day, listening bar by night. Two turntables, a wall of secondhand jazz and soul, and a bartender who will absolutely play the whole B-side if you ask nicely.', '210 Ashcroft Lane', 'Printers'' Row', 'https://picsum.photos/seed/vinylvault/1200/900', '$$'),
('Skyline Rooftop Cinema', 'spot', 'Open-air rooftop films', 'Deck chairs, wool blankets and a big inflatable screen nine floors up. Double features on weekends, mostly repertory. The popcorn is real butter and the skyline does half the work.', 'Roof, 5 Beacon Tower', 'Downtown Core', 'https://picsum.photos/seed/skylinecinema/1200/900', '$$'),
('Lantern Alley Night Market', 'spot', 'After-dark street market', 'Every Friday and Saturday a back alley fills with lantern light, thirty-odd food stalls and a stage no bigger than a door. Go hungry, bring cash, follow the smoke.', 'Lantern Alley, off Cotton St', 'Solano Flats', 'https://picsum.photos/seed/lanternalley/1200/900', '$');

INSERT INTO "reviews" ("spot_id", "author", "rating", "comment") VALUES
(1, 'Priya Nadkarni', 5, 'The celeriac was the best thing I ate all month and I did not expect to write that sentence. Ask for a seat near the oven.'),
(1, 'Desmond Okafor', 4, 'Bread program is unreal. Mains slightly uneven — the fish was a touch over — but I''ll be back for the pastries alone.'),
(1, 'Marta Rusk', 5, 'Sunday morning here is a ritual now. The rye danish sells out by ten, be warned.'),
(2, 'Colin Vega', 5, 'Twelve oysters, a glass of muscadet, gone in forty minutes. This is my happy place.'),
(2, 'Hana Beck', 4, 'Tiny and loud in the best way. Get there at opening or wait an hour. The chalkboard scallops were worth it.'),
(3, 'Rafael Otieno', 5, 'Those tortillas ruined every other taco for me. The salsa flight is not optional, do it.'),
(3, 'Jenna Whitlow', 4, 'Cash-only line moves slow but the al pastor is genuinely special. Horchata is dangerously good.'),
(3, 'Sam Delacroix', 5, 'Grinding their own corn shows. Bright, loud, cheap, perfect.'),
(4, 'Eleanor Fitch', 5, 'Brought a book and a blanket and lost three hours. The oaks at the top are the move.'),
(4, 'Tomas Ilves', 4, 'Gorgeous in late spring when the larkspur is up. Fewer trash bins than I''d like but a lovely walk.'),
(5, 'Priya Nadkarni', 4, 'Steep start, then a dream. The middle overlook at sunset is worth the burning calves.'),
(5, 'Grace Amadi', 5, 'Did the full loop at golden hour. Three overlooks, each better than the last. Bring water.'),
(6, 'Owen Marsh', 5, 'Saw four heron species before 8am. The boardwalk keeps your shoes dry over the flats. Magic.'),
(6, 'Bianca Torres', 4, 'Peaceful and flat, great with kids. Time it for low tide to see the fiddler crabs.'),
(7, 'Dominic Lau', 5, 'Found a first-press Alice Coltrane and stayed for two negronis. The listening setup is no joke.'),
(7, 'Sasha Merrit', 4, 'Prices on the rare stuff are steep but the dollar bins are a goldmine. Great late-night hang.'),
(8, 'Nadia Farr', 5, 'Watched a double feature under actual stars with a blanket and hot cider. Unbeatable summer night.'),
(8, 'Elliot Reyes', 4, 'Bring a jacket, it gets breezy nine floors up. The programming leans repertory, which I loved.'),
(9, 'Kofi Mensah', 5, 'Followed the smoke to a dumpling stall and did not leave for an hour. Go hungry, bring cash.'),
(9, 'Lucia Barros', 4, 'Chaotic, crowded, wonderful. The little stage had a genuinely great band at 10pm.');

INSERT INTO "menu_items" ("spot_id", "section", "name", "description", "price") VALUES
(1, 'Bakery', 'Country sourdough loaf', 'Naturally leavened, 48-hour ferment, whole & half', 9.00),
(1, 'Bakery', 'Rye & caraway danish', 'Laminated rye, cultured butter, orange glaze', 6.50),
(1, 'Small plates', 'Wood-oven flatbread', 'Charred, stracciatella, wild honey, black pepper', 14.00),
(1, 'Mains', 'Whole-roast celeriac', 'Two-hour ember roast, brown butter, hazelnut, sage', 26.00),
(1, 'Mains', 'Mill-oven half chicken', 'Brined, wood-fired, dripping potatoes, salsa verde', 32.00),
(2, 'Raw bar', 'Oysters, half dozen', 'Daily selection, shucked to order, mignonette', 21.00),
(2, 'Raw bar', 'Scallop crudo', 'Day-boat scallop, citrus, chili oil, sea salt', 18.00),
(2, 'Plates', 'Whole grilled branzino', 'Charred lemon, herb butter, market greens', 34.00),
(2, 'Cellar', 'Coastal white, glass', 'Rotating muscadet or picpoul', 12.00),
(3, 'Tacos', 'Al pastor', 'Spit-roast pork, pineapple, onion, cilantro', 4.75),
(3, 'Tacos', 'Hongos', 'Roast mushrooms, salsa macha, queso fresco', 4.25),
(3, 'Sides', 'Salsa flight', 'Five house salsas, warm tortillas', 8.00),
(3, 'Drinks', 'Horchata', 'Toasted rice, cinnamon, a little spike optional', 5.50),
(7, 'Bar', 'House negroni', 'Batched, barrel-rested, orange twist', 13.00),
(7, 'Bar', 'Natural wine, glass', 'Ask the bartender, they''re usually right', 11.00),
(8, 'Concessions', 'Real-butter popcorn', 'Bottomless refills during the feature', 7.00),
(8, 'Concessions', 'Spiced hot cider', 'Local apples, star anise, optional bourbon', 8.50);
