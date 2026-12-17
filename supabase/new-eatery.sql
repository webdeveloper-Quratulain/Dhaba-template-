insert into eateries (
  slug, name_en, name_ur, tagline_en, tagline_ur,
  phone, whatsapp, address_en, address_ur, lat, lng,
  currency_symbol, delivery_enabled, delivery_fee, min_delivery_order,
  default_lang, timezone, hours
) values (
  'my-eatery-slug',
  'Eatery Name', 'ریسٹورنٹ کا نام',
  'Short tagline', 'مختصر جملہ',
  '0300-0000000', '03000000000',
  'Full address in English', 'پتہ اردو میں', 32.5839, 71.5370,
  'Rs', true, 100, 500,
  'en', 'Asia/Karachi',
  '{
    "mon":{"closed":false,"slots":[{"from":"09:00","to":"23:00"}]},
    "tue":{"closed":false,"slots":[{"from":"09:00","to":"23:00"}]},
    "wed":{"closed":false,"slots":[{"from":"09:00","to":"23:00"}]},
    "thu":{"closed":false,"slots":[{"from":"09:00","to":"23:00"}]},
    "fri":{"closed":false,"slots":[{"from":"09:00","to":"23:00"}]},
    "sat":{"closed":false,"slots":[{"from":"09:00","to":"23:00"}]},
    "sun":{"closed":false,"slots":[{"from":"09:00","to":"23:00"}]}
  }'::jsonb
);

insert into categories (eatery_id, name_en, name_ur, sort_order)
select e.id, v.n, v.u, v.s
from eateries e,
  (values ('Breakfast','ناشتہ',1),('Lunch','لنچ',2),('Dinner','ڈنر',3),
          ('Snacks','سنیکس',4),('Drinks','مشروبات',5)) as v(n,u,s)
where e.slug = 'my-eatery-slug';

-- Link the owner (create the user first in Authentication > Users)
insert into eatery_owners (eatery_id, user_id)
select e.id, u.id from eateries e, auth.users u
where e.slug = 'my-eatery-slug' and u.email = 'owner@example.com';