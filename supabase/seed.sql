-- =========================================================
-- SEED: Sample dhaba (generic)
-- =========================================================
insert into eateries (
  slug, name_en, name_ur, tagline_en, tagline_ur, about_en, about_ur,
  phone, whatsapp, address_en, address_ur, lat, lng, map_embed_url,
  currency_symbol, delivery_enabled, delivery_fee, min_delivery_order,
  default_lang, timezone, hours
) values (
  'dhaba-al-madina',
  'Dhaba Al-Madina',
  'ڈھابہ المدینہ',
  'Fresh desi food, cooked with love',
  'تازہ دیسی کھانا، محبت سے پکایا',
  'Since 1998 we have served fresh, hearty desi food on charcoal and wood fire. From a hot halwa puri breakfast to a late-night karahi, everything is cooked fresh every day with pure ingredients.',
  '1998 سے ہم کوئلوں اور لکڑی کی آگ پر تازہ اور مزیدار دیسی کھانا پیش کر رہے ہیں۔ صبح کے گرما گرم حلوہ پوری ناشتے سے لے کر رات گئے کڑاہی تک، ہر چیز روزانہ تازہ اور خالص اجزاء سے تیار کی جاتی ہے۔',
  '0300-1234567',
  '03001234567',
  'Main Bazar Road, near Chowk, Mianwali, Punjab',
  'مین بازار روڈ، چوک کے قریب، میانوالی، پنجاب',
  32.5839, 71.5370,
  'https://maps.google.com/maps?q=32.5839,71.5370&z=15&output=embed',
  'Rs', true, 100, 500,
  'en', 'Asia/Karachi',
  '{
    "mon":{"closed":false,"slots":[{"from":"06:00","to":"23:30"}]},
    "tue":{"closed":false,"slots":[{"from":"06:00","to":"23:30"}]},
    "wed":{"closed":false,"slots":[{"from":"06:00","to":"23:30"}]},
    "thu":{"closed":false,"slots":[{"from":"06:00","to":"23:30"}]},
    "fri":{"closed":false,"slots":[{"from":"06:00","to":"23:30"}]},
    "sat":{"closed":false,"slots":[{"from":"06:00","to":"23:30"}]},
    "sun":{"closed":false,"slots":[{"from":"06:00","to":"23:30"}]}
  }'::jsonb
) on conflict (slug) do nothing;

-- Categories
insert into categories (eatery_id, name_en, name_ur, sort_order)
select e.id, v.name_en, v.name_ur, v.sort_order
from eateries e,
(values
  ('Breakfast','ناشتہ',1),
  ('Lunch','لنچ',2),
  ('Dinner','ڈنر',3),
  ('Snacks','سنیکس',4),
  ('Drinks','مشروبات',5)
) as v(name_en, name_ur, sort_order)
where e.slug = 'dhaba-al-madina';

-- Menu items (28)
insert into menu_items
  (eatery_id, category_id, name_en, name_ur, description_en, description_ur,
   price, is_veg, is_popular, sort_order)
select c.eatery_id, c.id, v.name_en, v.name_ur, v.desc_en, v.desc_ur,
       v.price, v.is_veg, v.is_popular, v.sort_order
from (values
  -- Breakfast
  ('Breakfast','Halwa Puri','حلوہ پوری','2 crispy pooris with halwa, chana and achar','دو کرارے پوری، حلوہ، چنے اور اچار',250,true,true,1),
  ('Breakfast','Chana Puri','چنا پوری','Spicy chickpea curry with 2 pooris','مصالحے دار چنے کے ساتھ دو پوری',200,true,false,2),
  ('Breakfast','Aloo Paratha with Lassi','آلو پراٹھا مع لسی','Stuffed potato paratha, butter and a glass of lassi','مکھن اور لسی کے ساتھ آلو والا پراٹھا',220,true,false,3),
  ('Breakfast','Paratha Omelette','پراٹھا آملیٹ','Crispy paratha with a masala omelette','کرارا پراٹھا اور مصالحہ آملیٹ',180,false,false,4),
  ('Breakfast','Nihari with Naan','نہاری مع نان','Slow-cooked beef nihari with fresh naan','آہستہ آنچ پر پکی بیف نہاری اور گرم نان',450,false,true,5),
  ('Breakfast','Siri Paye','سری پائے','Traditional slow-cooked trotters, served with naan','روایتی سری پائے نان کے ساتھ',500,false,false,6),
  -- Lunch
  ('Lunch','Chicken Biryani','چکن بریانی','Fragrant rice layered with spiced chicken, with raita','خوشبودار چکن بریانی رائتے کے ساتھ',350,false,true,1),
  ('Lunch','Beef Pulao','بیف پلاؤ','Yakhni pulao with tender beef','نرم بیف کے ساتھ یخنی پلاؤ',380,false,false,2),
  ('Lunch','Daal Mash','دال ماش','Creamy urad daal with desi tarka','تڑکے والی دال ماش',250,true,false,3),
  ('Lunch','Mix Sabzi','مکس سبزی','Seasonal vegetables cooked home-style','گھر جیسی مکس سبزی',260,true,false,4),
  ('Lunch','Chicken Karahi (Half)','چکن کڑاہی (آدھی)','Tomato and ginger karahi, serves 2','ٹماٹر اور ادرک والی کڑاہی، دو افراد کے لیے',1100,false,true,5),
  ('Lunch','Palak Paneer','پالک پنیر','Spinach cooked with soft paneer','پالک اور نرم پنیر',380,true,false,6),
  -- Dinner
  ('Dinner','Mutton Karahi (Half)','مٹن کڑاہی (آدھی)','Desi ghee karahi, serves 2','دیسی گھی کی مٹن کڑاہی، دو افراد کے لیے',1800,false,true,1),
  ('Dinner','Chicken Handi (Half)','چکن ہانڈی (آدھی)','Creamy handi with fresh cream and spices','کریم اور مصالحوں والی چکن ہانڈی',1000,false,false,2),
  ('Dinner','Seekh Kabab (4 pcs)','سیخ کباب (4 عدد)','Charcoal-grilled minced beef kababs','کوئلوں پر بھنے ہوئے بیف سیخ کباب',480,false,true,3),
  ('Dinner','Chicken Tikka (Leg)','چکن تکہ (ران)','Marinated leg piece grilled on charcoal','مسالے میں لپٹی ران، کوئلوں پر گرل',350,false,false,4),
  ('Dinner','Tandoori Naan','تندوری نان','Fresh from the tandoor','تندور سے تازہ نان',40,true,false,5),
  ('Dinner','Tandoori Roti','تندوری روٹی','Soft whole wheat roti','نرم گندم کی روٹی',25,true,false,6),
  -- Snacks
  ('Snacks','Samosa (2 pcs)','سموسے (2 عدد)','Crispy aloo samosas with chutney','چٹنی کے ساتھ کرارے آلو سموسے',60,true,true,1),
  ('Snacks','Chicken Roll','چکن رول','Paratha roll with chicken, onion and sauce','چکن، پیاز اور چٹنی والا پراٹھا رول',220,false,false,2),
  ('Snacks','French Fries','فرنچ فرائز','Hot and salted fries','گرما گرم نمکین فرائز',150,true,false,3),
  ('Snacks','Dahi Bhallay','دہی بھلے','Soft lentil dumplings in yogurt with imli chutney','دہی اور املی کی چٹنی کے ساتھ نرم بھلے',180,true,false,4),
  ('Snacks','Chana Chaat','چنا چاٹ','Tangy and spicy chickpea chaat','چٹپٹی چنا چاٹ',120,true,false,5),
  -- Drinks
  ('Drinks','Doodh Patti Chai','دودھ پتی چائے','Strong tea boiled with milk','دودھ میں پکی کڑک چائے',80,true,true,1),
  ('Drinks','Kashmiri Chai','کشمیری چائے','Pink tea with dry fruits','خشک میوہ جات والی گلابی چائے',150,true,false,2),
  ('Drinks','Sweet Lassi','میٹھی لسی','Thick chilled yogurt drink','ٹھنڈی گاڑھی میٹھی لسی',130,true,true,3),
  ('Drinks','Mint Margarita','منٹ مارگریٹا','Cool mint and lemon drink','پودینہ اور لیموں کا ٹھنڈا مشروب',120,true,false,4),
  ('Drinks','Soft Drink (345ml)','کولڈ ڈرنک (345 ملی لیٹر)','Chilled bottle','ٹھنڈی بوتل',80,true,false,5)
) as v(cat, name_en, name_ur, desc_en, desc_ur, price, is_veg, is_popular, sort_order)
join categories c on c.name_en = v.cat
 and c.eatery_id = (select id from eateries where slug = 'dhaba-al-madina');

-- Today's special
update menu_items
   set is_special_today = true, special_price = 299
 where name_en = 'Chicken Biryani'
   and eatery_id = (select id from eateries where slug = 'dhaba-al-madina');

-- Reviews (approved)
insert into reviews (eatery_id, name, rating, comment, is_approved)
select e.id, v.name, v.rating, v.comment, true
from eateries e,
(values
  ('Ahmed Raza', 5, 'Best halwa puri in town. Always hot and fresh!'),
  ('Bilal Khan', 5, 'The karahi is outstanding. Fair prices and quick service.'),
  ('Usman Ali', 4, 'Great nihari. A bit crowded on Fridays but worth the wait.'),
  ('Hamza Malik', 5, 'Clean place, friendly staff. The sweet lassi is a must.')
) as v(name, rating, comment)
where e.slug = 'dhaba-al-madina';
