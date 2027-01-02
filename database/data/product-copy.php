<?php

/*
 * Starting copy for the seeded products: a card summary, an overview and typical uses.
 * General trade descriptions only: no origin, certification or capacity claims.
 * Edit any of it from Admin → Products; the seeder and migration never overwrite text an admin saved.
 */

return [
    // Grains and pulses
    'long-grain-white-rice' => [
        'summary' => 'Slender, non-sticky long grain rice, milled and polished, supplied in bulk for importers, wholesalers and food service.',
        'about' => 'Long grain white rice cooks up light and separate, which makes it the everyday rice for households, restaurants and caterers in many markets. We supply it milled and polished, with broken percentage, moisture and grain length agreed before packing.',
        'uses' => ['Retail repacking and wholesale distribution', 'Restaurants, caterers and institutional kitchens', 'Ready meals and food manufacturing'],
    ],
    'parboiled-rice' => [
        'summary' => 'Parboiled long grain rice that stays firm and separate after cooking, for wholesale, catering and food processing.',
        'about' => 'Parboiling steams the paddy before milling, giving a tougher, more nutritious grain that holds its shape in long cooking and hot holding. It is a favourite for catering and for markets that prefer a firm, golden grain.',
        'uses' => ['Catering, canteens and hot-holding service', 'Biryani, pilaf and rice dishes', 'Canned and ready-meal production'],
    ],
    'green-mung-beans' => [
        'summary' => 'Whole green mung beans, cleaned and sorted, for sprouting, cooking, flour milling and snack production.',
        'about' => 'Green mung beans are small, quick-cooking pulses used whole, split or ground across Asian, Middle Eastern and African cuisines. We supply machine-cleaned beans sorted for size and germination where sprouting quality matters.',
        'uses' => ['Bean sprout growers', 'Dal, soups and desserts', 'Starch, noodle and snack manufacturing'],
    ],
    'black-matpe' => [
        'summary' => 'Black matpe (urad) beans, whole or split, cleaned and graded for wholesale and food processing buyers.',
        'about' => 'Black matpe, also known as urad, is an essential pulse in South Asian cooking, used whole, split and as flour for batters. Grades are agreed on size, foreign matter and moisture before shipment.',
        'uses' => ['Dal and whole-bean dishes', 'Batter and flour for dosa, idli and papad', 'Repacking for ethnic retail'],
    ],
    'red-kidney-beans' => [
        'summary' => 'Dark and light red kidney beans, sorted for size and colour, for canners, packers and wholesale distribution.',
        'about' => 'Red kidney beans are prized for their full flavour and firm texture after cooking. We source beans sorted by size count and colour so canners and packers get a consistent product lot after lot.',
        'uses' => ['Canning and ready meals', 'Retail repacking', 'Food service and catering'],
    ],
    'chickpeas' => [
        'summary' => 'Kabuli and desi chickpeas in a range of size counts, cleaned and graded for importers, packers and processors.',
        'about' => 'Chickpeas are one of the world’s most traded pulses, used whole, split and as flour. We supply kabuli and desi types, graded by size count, with moisture and admixture agreed to your specification.',
        'uses' => ['Hummus, falafel and snack production', 'Canning and retail repacking', 'Gram flour (besan) milling'],
    ],
    'yellow-maize' => [
        'summary' => 'Yellow maize for feed milling and food processing, supplied in bulk with moisture and quality parameters agreed.',
        'about' => 'Yellow maize is a staple raw material for animal feed and for food and industrial processing. Shipments are arranged to agreed limits on moisture, broken kernels and foreign matter.',
        'uses' => ['Poultry and livestock feed milling', 'Corn flour and grits', 'Starch and industrial processing'],
    ],

    // Spices and herbs
    'black-pepper' => [
        'summary' => 'Whole black pepper graded by density and size, cleaned and dried, for spice processors, grinders and wholesalers.',
        'about' => 'Black pepper is the world’s most traded spice. We supply whole peppercorns graded by bulk density (grams per litre) and size, with moisture and light-berry content agreed before shipment.',
        'uses' => ['Grinding and spice blending', 'Retail packing', 'Food manufacturing and seasoning'],
    ],
    'dried-ginger-slices' => [
        'summary' => 'Sun- or machine-dried ginger slices with a warm, pungent aroma, for grinding, tea blends and spice trading.',
        'about' => 'Dried ginger slices keep the full pungency of fresh ginger in a stable, easy-to-ship form. They are ground for powder, steeped for teas and used in spice mixes and traditional remedies.',
        'uses' => ['Ginger powder milling', 'Herbal tea and beverage blends', 'Spice mixes and confectionery'],
    ],
    'turmeric-powder' => [
        'summary' => 'Finely ground turmeric with rich colour, supplied in bulk packs for food manufacturers, blenders and repackers.',
        'about' => 'Turmeric powder brings colour and earthy flavour to curries, seasonings and processed foods. Mesh size and colour strength can be agreed to your specification, with lab reports available on request.',
        'uses' => ['Curry powders and seasoning blends', 'Natural colouring for processed foods', 'Retail repacking'],
    ],
    'dried-red-chilli' => [
        'summary' => 'Whole dried red chillies, stem-on or stemless, graded by heat and colour for grinders, packers and food service.',
        'about' => 'Dried red chillies are available in a range of heat levels and colour values. Stem-on or stemless, whole or crushed, they are sorted to keep broken pods and discoloured pieces within agreed limits.',
        'uses' => ['Chilli powder and flake production', 'Sauces, pastes and seasonings', 'Retail and restaurant supply'],
    ],
    'cumin-seeds' => [
        'summary' => 'Machine-cleaned cumin seeds with strong aroma and agreed purity, for spice traders, grinders and food processors.',
        'about' => 'Cumin is a core spice in South Asian, Middle Eastern and Latin American cooking. Seeds are cleaned and graded by purity, with admixture and moisture agreed to your specification.',
        'uses' => ['Whole-spice retail packs', 'Grinding and spice blends', 'Seasonings, snacks and ready meals'],
    ],
    'cinnamon-sticks' => [
        'summary' => 'Cassia and cinnamon sticks, cut to length or in bulk, for spice packers, bakeries and beverage producers.',
        'about' => 'Cinnamon sticks bring sweet, woody warmth to food and drink. We supply cassia and cinnamon in whole quills, cut sticks or broken pieces, graded by length, thickness and oil content.',
        'uses' => ['Retail spice packs', 'Bakery, confectionery and beverages', 'Grinding for cinnamon powder'],
    ],
    'star-anise' => [
        'summary' => 'Whole star anise with full, unbroken pods and strong aroma, for spice traders, food processors and extractors.',
        'about' => 'Star anise is valued for its sweet liquorice aroma in Asian cooking, spice blends and beverages. Grades are set by the share of whole, unbroken stars, colour and aroma.',
        'uses' => ['Five-spice and curry blends', 'Soups, braises and sauces', 'Beverage and essential-oil production'],
    ],

    // Nuts, seeds and dried fruit
    'white-sesame-seeds' => [
        'summary' => 'Natural and hulled white sesame seeds, cleaned to agreed purity, for bakeries, tahini makers and oil mills.',
        'about' => 'White sesame is used whole on breads and snacks, pressed for oil and ground for tahini and sweets. We supply natural and hulled seed with purity, moisture and free fatty acid levels agreed before shipment.',
        'uses' => ['Bakery and snack topping', 'Tahini, halva and confectionery', 'Sesame oil pressing'],
    ],
    'black-sesame-seeds' => [
        'summary' => 'Cleaned black sesame seeds with rich, nutty flavour, for confectionery, bakery, paste and oil production.',
        'about' => 'Black sesame has a deeper, richer taste than white and is popular in East Asian desserts, pastes and bakery. Seeds are cleaned and sorted for purity and even colour.',
        'uses' => ['Black sesame paste and desserts', 'Bakery and snack topping', 'Oil pressing and health foods'],
    ],
    'cashew-kernels' => [
        'summary' => 'Whole and split cashew kernels in standard grades, vacuum-packed for roasters, snack makers and distributors.',
        'about' => 'Cashew kernels are graded internationally by size and colour, from large wholes to splits and pieces. Kernels are typically vacuum packed in tins or bags to protect freshness in transit.',
        'uses' => ['Roasted and salted snacks', 'Bakery, confectionery and dairy-free products', 'Retail packing and food service'],
    ],
    'raw-peanuts' => [
        'summary' => 'Raw in-shell and blanched peanut kernels sorted by size count, for roasters, snack producers and oil mills.',
        'about' => 'Peanuts are supplied in-shell, as red-skin kernels or blanched, sorted by count per ounce. Aflatoxin and moisture limits are agreed before shipment to suit your destination market.',
        'uses' => ['Roasted and coated snacks', 'Peanut butter and confectionery', 'Oil pressing'],
    ],
    'dried-tamarind' => [
        'summary' => 'Seedless and with-seed tamarind pulp blocks with a tangy flavour, for sauce makers, food service and retail.',
        'about' => 'Tamarind adds a distinctive sweet-sour note to sauces, chutneys, drinks and confectionery. We supply pressed pulp blocks, seedless or with seed, packed to keep the fruit moist and clean.',
        'uses' => ['Sauces, chutneys and pastes', 'Beverages and candy', 'Ethnic retail and restaurants'],
    ],
    'raisins' => [
        'summary' => 'Sun-dried and processed raisins, cleaned and sorted, for bakeries, cereal makers and retail packers.',
        'about' => 'Raisins are supplied in a range of colours and sizes, cleaned, stem-removed and sorted to keep foreign matter and damaged fruit within agreed limits.',
        'uses' => ['Bakery and confectionery', 'Breakfast cereals and trail mixes', 'Retail packing'],
    ],

    // Areca nuts (betel nuts)
    'whole-dried-areca-nuts' => [
        'summary' => 'Whole sun-dried areca nuts (betel nuts), sorted by size and moisture, for importers, wholesalers and processors.',
        'about' => 'Whole dried areca nuts are the most widely traded form of the nut. They are sun-dried, then sorted by size, colour and moisture, with broken and damaged nuts kept within agreed limits. Import rules for areca nut differ by country, so we confirm destination requirements before quoting.',
        'uses' => ['Wholesale distribution', 'Cutting and slicing by processors', 'Repacking for retail markets'],
    ],
    'split-areca-nuts' => [
        'summary' => 'Split areca nut halves, dried and graded, showing the marbled kernel buyers use to judge quality.',
        'about' => 'Split areca nuts are whole kernels cut in half, so buyers can see the internal colour and marbling that indicate quality. They are dried, graded by size and colour and packed in bags to agreed specifications. We confirm destination import requirements before quoting.',
        'uses' => ['Wholesale and distribution', 'Further slicing and processing', 'Repacking for retail markets'],
    ],
    'sliced-areca-nuts' => [
        'summary' => 'Sliced and cut areca nut pieces, dried and packed for distributors, repackers and processors.',
        'about' => 'Sliced areca nuts are cut from dried kernels into thin slices or small pieces, ready for repacking and further processing. Slice size, colour and moisture are agreed per order, and product is packed to keep out moisture in transit. Import rules for areca nut vary by country, so we check destination requirements first.',
        'uses' => ['Repacking for retail', 'Distributors and wholesalers', 'Further processing'],
    ],

    // Seafood
    'frozen-shrimp' => [
        'summary' => 'Frozen shrimp in shell-on, peeled and deveined styles, graded by count and shipped under temperature control.',
        'about' => 'Frozen shrimp is supplied in the styles buyers ask for most, from head-on shell-on to peeled and deveined, tail-on or tail-off. Product is graded by count per pound and kept frozen through the cold chain.',
        'uses' => ['Food service and restaurants', 'Retail frozen packs', 'Ready meals and processing'],
    ],
    'frozen-fish-fillets' => [
        'summary' => 'Skinless, boneless frozen fish fillets, individually or block frozen, for food service, retail and processors.',
        'about' => 'Frozen fillets give kitchens and processors consistent portions with no waste. Species, fillet size, glaze and packing are agreed per order, and product ships frozen under temperature control.',
        'uses' => ['Restaurants, caterers and canteens', 'Breaded and ready-meal production', 'Retail frozen packs'],
    ],
    'dried-shrimp' => [
        'summary' => 'Sun-dried shrimp with a concentrated savoury flavour, sorted by size for Asian grocery, food service and processors.',
        'about' => 'Dried shrimp is a staple flavouring in Asian cooking, used in soups, stir-fries, sauces and pastes. It is sorted by size and colour and packed to keep out moisture.',
        'uses' => ['Asian grocery and retail', 'Sauces, pastes and seasonings', 'Restaurants and food service'],
    ],
    'dried-anchovy' => [
        'summary' => 'Cleaned, sun-dried anchovies sorted by size, for stock making, snacks, sauces and Asian grocery distribution.',
        'about' => 'Dried anchovies are used across Asia for stocks, sambals, snacks and side dishes. They are sorted by size, with colour, salt level and moisture agreed before packing.',
        'uses' => ['Soup stocks and broths', 'Snacks and side dishes', 'Sauces, pastes and seasonings'],
    ],

    // Processed foods
    'fried-garlic' => [
        'summary' => 'Crispy golden fried garlic, ready to use, packed for food service, noodle makers and seasoning producers.',
        'about' => 'Fried garlic adds crunch and a rich roasted flavour to noodles, rice, soups and salads. It is fried to an even golden colour and packed to keep it crisp.',
        'uses' => ['Instant noodle and seasoning sachets', 'Restaurant garnish and toppings', 'Retail jars and packs'],
    ],
    'fried-onion' => [
        'summary' => 'Crispy fried onion flakes with an even golden colour, for food manufacturers, caterers and retail packers.',
        'about' => 'Fried onions bring sweetness and crunch to rice dishes, salads, burgers and ready meals. Flakes are fried evenly, drained and packed to keep their texture.',
        'uses' => ['Biryani, rice dishes and ready meals', 'Salad and burger toppings', 'Retail and food service packs'],
    ],
    'mango-pickle' => [
        'summary' => 'Traditional spiced mango pickle in oil, supplied in retail jars or bulk packs for grocers and food service.',
        'about' => 'Mango pickle combines raw mango with mustard, chilli and spices in oil for a bold, tangy condiment. It is available in retail-ready jars or bulk containers for repacking and food service.',
        'uses' => ['Ethnic grocery retail', 'Restaurants and caterers', 'Private-label packing'],
    ],
    'chilli-paste' => [
        'summary' => 'Ready-to-use chilli paste with a balanced heat, in jars, pouches or bulk packs for kitchens and manufacturers.',
        'about' => 'Chilli paste gives kitchens and food makers consistent heat and colour without grinding fresh chillies. Heat level, texture and packing can be discussed to suit your product.',
        'uses' => ['Sauces, marinades and seasonings', 'Restaurant and food service kitchens', 'Retail and private-label packs'],
    ],
];
