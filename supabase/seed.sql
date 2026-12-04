-- Shree Foodies Cafe — Initial Menu Seed Data (Jalgaon - Muktainagar, India)
-- Run once after 001_init.sql (safe to re-run: resets and inserts exact seed menu).

begin;

insert into public.settings (
  id, name, tagline, phone, instagram, banner_note, footer_text
) values (
  1,
  'Shree Foodies Cafe',
  'Good Food · Good Mood',
  '7219870156',
  'shree.foodies',
  'Extra Cheese for all +₹10 | सर्वांसाठी एक्स्ट्रा चीज +₹10',
  'Tasty Bites… Happy Vibes! | Thank You! Visit Again'
)
on conflict (id) do update set
  name        = excluded.name,
  tagline     = excluded.tagline,
  phone       = excluded.phone,
  instagram   = excluded.instagram,
  banner_note = excluded.banner_note,
  footer_text = excluded.footer_text,
  updated_at  = now();

-- Reset seed categories/items so re-running seed.sql stays idempotent
delete from public.items;
delete from public.categories;

with inserted_categories as (
  insert into public.categories (id, position, icon, name_en, name_mr, note)
  values
    ('11111111-1111-4111-8111-111111111101', 1, '☕', 'Chai & Snacks', 'चाय अँड स्नॅक्स', ''),
    ('11111111-1111-4111-8111-111111111102', 2, '🍟', 'Snacks & Bites', 'स्नॅक्स अँड बाइट्स', ''),
    ('11111111-1111-4111-8111-111111111103', 3, '🍕', 'Pizzas', 'पिझ्झा', '7" / 10"'),
    ('11111111-1111-4111-8111-111111111104', 4, '🌯', 'Rolls', 'रोल्स', ''),
    ('11111111-1111-4111-8111-111111111105', 5, '🥤', 'Cold Drinks', 'कोल्ड ड्रिंक्स', ''),
    ('11111111-1111-4111-8111-111111111106', 6, '🥛', 'Cold Coffee & Shakes', 'कोल्ड कॉफी अँड शेक्स', '')
  returning id, position
)
insert into public.items (
  category_id, position, name_en, name_mr, price_text, size_labels, photo_url, sold_out, popular
)
values
  -- 01. Chai & Snacks
  ('11111111-1111-4111-8111-111111111101', 1, 'Chai', 'चाय', '10', '', null, false, true),
  ('11111111-1111-4111-8111-111111111101', 2, 'Coffee', 'कॉफी', '15', '', null, false, false),
  ('11111111-1111-4111-8111-111111111101', 3, 'Doodh', 'दूध', '20', '', null, false, false),
  ('11111111-1111-4111-8111-111111111101', 4, 'Doodh Dabba', 'दूध डब्बा', '50', '', null, false, false),
  ('11111111-1111-4111-8111-111111111101', 5, 'Chai Dabba', 'चाय डब्बा', '40', '', null, false, false),
  ('11111111-1111-4111-8111-111111111101', 6, 'Bun Maska', 'बन मस्का', '30', '', null, false, false),
  ('11111111-1111-4111-8111-111111111101', 7, 'Bun Maska with Doodh', 'बन मस्का विथ दूध', '50', '', null, false, false),
  ('11111111-1111-4111-8111-111111111101', 8, 'Bun Maska with Chai', 'बन मस्का विथ चाय', '40', '', null, false, false),

  -- 02. Snacks & Bites
  ('11111111-1111-4111-8111-111111111102', 1, 'Plain Maggi', 'प्लेन मॅगी', '40', '', null, false, false),
  ('11111111-1111-4111-8111-111111111102', 2, 'Cheese Maggi', 'चीज मॅगी', '50', '', null, false, true),
  ('11111111-1111-4111-8111-111111111102', 3, 'French Fries', 'फ्रेंच फ्राईज', '50', '', null, false, false),
  ('11111111-1111-4111-8111-111111111102', 4, 'Peri Peri Fries', 'पेरी पेरी फ्राईज', '60', '', null, false, false),
  ('11111111-1111-4111-8111-111111111102', 5, 'Veg Momos', 'व्हेज मोमोज', '60', '', null, false, false),
  ('11111111-1111-4111-8111-111111111102', 6, 'Baby Corn Momos', 'बेबी कॉर्न मोमोज', '70', '', null, false, false),
  ('11111111-1111-4111-8111-111111111102', 7, 'Paneer Momos', 'पनीर मोमोज', '80', '', null, false, false),
  ('11111111-1111-4111-8111-111111111102', 8, 'Cheese Corn Momos', 'चीज कॉर्न मोमोज', '90', '', null, false, false),
  ('11111111-1111-4111-8111-111111111102', 9, 'Veg Burger', 'व्हेज बर्गर', '60', '', null, false, false),
  ('11111111-1111-4111-8111-111111111102', 10, 'Aalu Tikki Burger', 'आलू टिक्की बर्गर', '60', '', null, false, false),

  -- 03. Pizzas
  ('11111111-1111-4111-8111-111111111103', 1, 'Classic Cheese', 'क्लासिक चीज', '99/149', '7"|10"', null, false, false),
  ('11111111-1111-4111-8111-111111111103', 2, 'Baby Corn Delight', 'बेबी कॉर्न डिलाईट', '129/179', '7"|10"', null, false, false),
  ('11111111-1111-4111-8111-111111111103', 3, 'Tomato Cheese', 'टोमॅटो चीज', '129/179', '7"|10"', null, false, false),
  ('11111111-1111-4111-8111-111111111103', 4, 'Onion Cheese', 'ओनियन चीज', '129/179', '7"|10"', null, false, false),
  ('11111111-1111-4111-8111-111111111103', 5, 'Paneer Special', 'पनीर स्पेशल', '149/209', '7"|10"', null, false, true),
  ('11111111-1111-4111-8111-111111111103', 6, 'Mexican Loaded', 'मेक्सिकन लोडेड', '179/249', '7"|10"', null, false, false),

  -- 04. Rolls
  ('11111111-1111-4111-8111-111111111104', 1, 'Aalu Roll', 'आलू रोल', '60', '', null, false, false),
  ('11111111-1111-4111-8111-111111111104', 2, 'Paneer Roll', 'पनीर रोल', '70', '', null, false, false),
  ('11111111-1111-4111-8111-111111111104', 3, 'Mix Veg Roll', 'मिक्स व्हेज रोल', '60', '', null, false, false),
  ('11111111-1111-4111-8111-111111111104', 4, 'Cheese Roll', 'चीज रोल', '80', '', null, false, false),

  -- 05. Cold Drinks
  ('11111111-1111-4111-8111-111111111105', 1, 'Fanta', 'फँटा', '20', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 2, 'Thumps Up', 'थम्स अप', '20', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 3, 'Sprite', 'स्प्राईट', '20', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 4, 'Sting', 'स्टिंग', '20', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 5, 'Monster', 'मॉन्स्टर', '120', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 6, 'Predator', 'प्रिडेटर', '70', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 7, 'Jeera', 'जिरा', '10', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 8, 'Orange', 'ऑरेंज', '10', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 9, 'Lahori Nimbu', 'लाहोरी निंबू', '10', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 10, 'Lahori Jeera', 'लाहोरी जिरा', '10', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 11, 'Campa', 'कँपा', '30', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 12, 'Frooti', 'फ्रूटी', '10', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 13, 'Slice', 'स्लाईस', '10', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 14, 'Mazza', 'माझा', '10', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 15, 'Smoodh', 'स्मूद', '10', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 16, 'Hell', 'हेल', '60', '', null, false, false),
  ('11111111-1111-4111-8111-111111111105', 17, 'Nescafe Coffee Latte', 'नेस्कॅफे कॉफी लाटे', '80', '', null, false, false),

  -- 06. Cold Coffee & Shakes
  ('11111111-1111-4111-8111-111111111106', 1, 'Cold Coffee', 'कोल्ड कॉफी', '50', '', null, false, true),
  ('11111111-1111-4111-8111-111111111106', 2, 'Oreo Shake', 'ओरिओ शेक', '70', '', null, false, false),
  ('11111111-1111-4111-8111-111111111106', 3, 'Kitkat Shake', 'किटकॅट शेक', '70', '', null, false, false),
  ('11111111-1111-4111-8111-111111111106', 4, 'Chocolate Shake', 'चॉकलेट शेक', '80', '', null, false, false);

commit;
