-- Starting content: the pieces and shop details the site shipped with. Run once, after schema.sql.
insert into public.products (id, name, category, image, image_alt, focus, description, price, whatsapp_message, position) values
  ('mint-pearl', 'Mint blouse with pearl and bead work', 'Designer Blouses', '/images/products/mint-pearl-blouse.webp', 'Mint green blouse with pearl, bead and gold embroidery around the neckline, peach brocade sleeves', null, null, null, null, 0),
  ('navy-bead-sleeve', 'Navy blouse with gold bead-work sleeves', 'Designer Blouses', '/images/products/navy-bead-sleeve-blouse.webp', 'Navy blouse held up outdoors, with gold bead embroidery on the sleeves and back', '50% 40%', null, null, null, 1),
  ('grey-pink-patchwork', 'Patchwork blouse in grey and pink', 'Designer Blouses', '/images/products/grey-pink-patchwork-blouse.webp', 'Blouse in grey and pink patterned panels, held up beside a stream', '40% 45%', null, null, null, 2),
  ('pink-kolam', 'Pink blouse with kolam embroidery', 'Designer Blouses', '/images/products/pink-kolam-blouse.webp', 'Pink blouse with cream kolam-pattern embroidery on the sleeves and borders, laid on grass', null, null, null, null, 3),
  ('turquoise-silver', 'Turquoise blouse with silver embroidery', 'Designer Blouses', '/images/products/turquoise-silver-blouse.webp', 'Turquoise blouse with silver floral embroidery and a pink border, laid on a pink and turquoise saree', '60% 50%', null, null, null, 4),
  ('slate-gold-motif', 'Slate blouse with gold motifs', 'Designer Blouses', '/images/products/slate-gold-motif-blouse.webp', 'Slate grey-blue blouse with small gold floral motifs', null, null, null, null, 5),
  ('navy-lime-check', 'Navy and lime checked blouse', 'Designer Blouses', '/images/products/navy-lime-check-blouse.webp', 'Navy checked blouse with a lime yoke cut in a zigzag, on a hanger outdoors', null, null, null, null, 6),
  ('navy-check-frock', 'Navy checked frock with red bow', 'Kidswear', '/images/products/navy-check-frock.webp', 'Child''s navy checked frock with puff sleeves and a red bow at the back, on a hanger', null, null, null, null, 7),
  ('mustard-open-back', 'Mustard blouse with open back', 'Designer Blouses', '/images/products/mustard-open-back-blouse.webp', 'Mustard blouse with a deep open back, laid on white fabric', '50% 38%', null, null, null, 8);

update public.products p set more_images = v.imgs
from (values
  ('mint-pearl', array['/images/boutique/mint-back-1440.webp', '/images/boutique/mint-sleeve-740.webp']),
  ('pink-kolam', array['/images/boutique/pink-front-1440.webp']),
  ('turquoise-silver', array['/images/boutique/turquoise-detail-1200.webp'])
) as v(id, imgs)
where p.id = v.id;

insert into public.settings (id, data) values (1, '{"whatsapp":"919566861116","phone":"","instagram":"seyon.threadline.designs","address":[],"hours":[],"mapsUrl":"","storePhoto":""}'::jsonb);
