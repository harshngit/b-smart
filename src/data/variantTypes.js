// Master reference of product variant types and their allowed values —
// mirrors the 70-type "Product Variants & Values" reference doc exactly.
// Every type's value list ends with 'Custom' so a seller can always type a
// value that isn't on the predefined list (except Gender, which the
// reference doc lists as a closed set with no Custom option).
export const VARIANT_TYPES = [
  { name: 'Size', values: ['XXXS', 'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL', 'Free Size', 'One Size', 'Custom'] },
  { name: 'Color', values: ['Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'Orange', 'Pink', 'Purple', 'Brown', 'Grey', 'Silver', 'Gold', 'Beige', 'Maroon', 'Navy Blue', 'Olive', 'Cream', 'Multicolor', 'Custom'] },
  { name: 'Material', values: ['Cotton', 'Polyester', 'Silk', 'Wool', 'Linen', 'Denim', 'Leather', 'Synthetic Leather', 'Plastic', 'Rubber', 'Wood', 'Steel', 'Stainless Steel', 'Aluminum', 'Glass', 'Ceramic', 'Copper', 'Brass', 'Gold', 'Silver', 'Platinum', 'Custom'] },
  { name: 'Weight', values: ['1g', '5g', '10g', '25g', '50g', '100g', '200g', '250g', '500g', '750g', '1kg', '2kg', '5kg', '10kg', '20kg', '25kg', '50kg', 'Custom'] },
  { name: 'Volume', values: ['5ml', '10ml', '15ml', '30ml', '50ml', '100ml', '150ml', '200ml', '250ml', '500ml', '750ml', '1L', '2L', '5L', '10L', '20L', 'Custom'] },
  { name: 'Storage', values: ['8GB', '16GB', '32GB', '64GB', '128GB', '256GB', '512GB', '1TB', '2TB', '4TB', '8TB', 'Custom'] },
  { name: 'RAM', values: ['1GB', '2GB', '3GB', '4GB', '6GB', '8GB', '12GB', '16GB', '24GB', '32GB', '64GB', '128GB', 'Custom'] },
  { name: 'Capacity', values: ['100ml', '250ml', '500ml', '1L', '2L', '5L', '10L', '20L', '50L', '100L', '200L', '500L', 'Custom'] },
  { name: 'Length', values: ['1cm', '5cm', '10cm', '15cm', '20cm', '30cm', '50cm', '75cm', '100cm', '150cm', '200cm', '300cm', 'Custom'] },
  { name: 'Width', values: ['1cm', '5cm', '10cm', '15cm', '20cm', '30cm', '50cm', '75cm', '100cm', '150cm', '200cm', 'Custom'] },
  { name: 'Height', values: ['5cm', '10cm', '15cm', '20cm', '30cm', '50cm', '75cm', '100cm', '150cm', '200cm', 'Custom'] },
  { name: 'Flavor', values: ['Vanilla', 'Chocolate', 'Strawberry', 'Mango', 'Orange', 'Pineapple', 'Apple', 'Banana', 'Lemon', 'Mint', 'Coffee', 'Caramel', 'Butterscotch', 'Mixed Fruit', 'Unflavored', 'Custom'] },
  { name: 'Fragrance', values: ['Rose', 'Jasmine', 'Lavender', 'Sandalwood', 'Vanilla', 'Musk', 'Citrus', 'Ocean', 'Floral', 'Woody', 'Fruity', 'Fresh', 'Oud', 'Amber', 'Unscented', 'Custom'] },
  { name: 'Pattern', values: ['Solid', 'Plain', 'Striped', 'Checked', 'Printed', 'Floral', 'Polka Dot', 'Geometric', 'Abstract', 'Camouflage', 'Animal Print', 'Embroidered', 'Custom'] },
  { name: 'Style', values: ['Casual', 'Formal', 'Traditional', 'Modern', 'Classic', 'Vintage', 'Sports', 'Party', 'Ethnic', 'Contemporary', 'Minimalist', 'Premium', 'Custom'] },
  { name: 'Shape', values: ['Round', 'Square', 'Rectangle', 'Oval', 'Triangle', 'Hexagon', 'Heart', 'Star', 'Cylindrical', 'Irregular', 'Custom'] },
  { name: 'Finish', values: ['Matte', 'Glossy', 'Semi-Gloss', 'Metallic', 'Brushed', 'Polished', 'Satin', 'Textured', 'Chrome', 'Natural', 'Custom'] },
  { name: 'Model', values: ['Basic', 'Standard', 'Pro', 'Pro Max', 'Plus', 'Ultra', 'Lite', 'Mini', 'Max', 'Premium', 'Custom'] },
  { name: 'Edition', values: ['Standard', 'Basic', 'Premium', 'Deluxe', 'Limited', 'Special', "Collector's", 'Professional', 'Enterprise', 'Custom'] },
  { name: 'Quantity', values: ['Single', 'Pack of 2', 'Pack of 3', 'Pack of 4', 'Pack of 5', 'Pack of 6', 'Pack of 10', 'Pack of 12', 'Pack of 24', 'Pack of 50', 'Pack of 100', 'Custom'] },
  { name: 'Age Group', values: ['Newborn', 'Infant', 'Toddler', 'Kids', 'Teens', 'Adults', 'Seniors', 'All Ages', 'Custom'] },
  { name: 'Gender', values: ['Men', 'Women', 'Boys', 'Girls', 'Unisex'] },
  { name: 'Voltage', values: ['5V', '12V', '24V', '48V', '110V', '120V', '220V', '230V', '240V', '380V', '415V', 'Custom'] },
  { name: 'Power', values: ['5W', '10W', '15W', '20W', '25W', '40W', '60W', '100W', '250W', '500W', '750W', '1000W', '1500W', '2000W', 'Custom'] },
  { name: 'Compatibility', values: ['Android', 'iOS', 'Windows', 'macOS', 'Linux', 'Universal', 'Device-Specific', 'Custom'] },
  { name: 'Resolution', values: ['HD', 'Full HD', '2K', 'QHD', '4K', '5K', '8K', 'Custom'] },
  { name: 'Shoe Size', values: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11', 'UK 12', 'UK 13', 'Custom'] },
  { name: 'Clothing Fit', values: ['Slim Fit', 'Regular Fit', 'Relaxed Fit', 'Loose Fit', 'Oversized', 'Skinny Fit', 'Custom'] },
  { name: 'Waist Size', values: ['24', '26', '28', '30', '32', '34', '36', '38', '40', '42', '44', '46', 'Custom'] },
  { name: 'Inseam Length', values: ['28', '30', '32', '34', '36', 'Custom'] },
  { name: 'Sleeve Length', values: ['Sleeveless', 'Short Sleeve', 'Half Sleeve', 'Three-Quarter Sleeve', 'Full Sleeve', 'Custom'] },
  { name: 'Neck Type', values: ['Round Neck', 'V-Neck', 'Polo', 'Collar', 'Turtle Neck', 'Boat Neck', 'Custom'] },
  { name: 'Fabric', values: ['Cotton', 'Polyester', 'Silk', 'Linen', 'Wool', 'Rayon', 'Nylon', 'Spandex', 'Denim', 'Custom'] },
  { name: 'Screen Size', values: ['5.5"', '6.1"', '6.5"', '6.7"', '13"', '14"', '15.6"', '17"', '24"', '32"', '43"', '50"', '55"', '65"', '75"', '85"', 'Custom'] },
  { name: 'Processor', values: ['Intel Core i3', 'Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'AMD Ryzen 3', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9', 'Apple M-Series', 'Snapdragon', 'MediaTek', 'Custom'] },
  { name: 'Operating System', values: ['Android', 'iOS', 'Windows', 'macOS', 'Linux', 'ChromeOS', 'Custom'] },
  { name: 'Connectivity', values: ['Wi-Fi', 'Bluetooth', 'USB', 'USB-C', 'HDMI', 'Ethernet', '4G', '5G', 'Custom'] },
  { name: 'Battery Capacity', values: ['1000mAh', '2000mAh', '3000mAh', '4000mAh', '5000mAh', '6000mAh', '10000mAh', '20000mAh', 'Custom'] },
  { name: 'Refresh Rate', values: ['60Hz', '75Hz', '90Hz', '120Hz', '144Hz', '165Hz', '240Hz', 'Custom'] },
  { name: 'Metal Type', values: ['Gold', 'Silver', 'Platinum', 'Rose Gold', 'White Gold', 'Stainless Steel', 'Titanium', 'Custom'] },
  { name: 'Metal Purity', values: ['9K', '14K', '18K', '22K', '24K', '925 Silver', '950 Platinum', 'Custom'] },
  { name: 'Stone Type', values: ['Diamond', 'Ruby', 'Emerald', 'Sapphire', 'Pearl', 'Opal', 'Topaz', 'Zircon', 'Amethyst', 'Custom'] },
  { name: 'Ring Size', values: ['US 4', 'US 5', 'US 6', 'US 7', 'US 8', 'US 9', 'US 10', 'US 11', 'US 12', 'US 13', 'Custom'] },
  { name: 'Skin Type', values: ['Normal', 'Dry', 'Oily', 'Combination', 'Sensitive', 'All Skin Types', 'Custom'] },
  { name: 'Hair Type', values: ['Straight', 'Wavy', 'Curly', 'Coily', 'Dry', 'Oily', 'Damaged', 'All Hair Types', 'Custom'] },
  { name: 'Shade', values: ['Fair', 'Light', 'Medium', 'Tan', 'Deep', 'Ivory', 'Beige', 'Natural', 'Honey', 'Caramel', 'Custom'] },
  { name: 'SPF', values: ['SPF 15', 'SPF 20', 'SPF 30', 'SPF 40', 'SPF 50', 'SPF 50+', 'Custom'] },
  { name: 'Dosage Form', values: ['Tablet', 'Capsule', 'Syrup', 'Cream', 'Gel', 'Drops', 'Injection', 'Powder', 'Spray', 'Custom'] },
  { name: 'Strength', values: ['5mg', '10mg', '20mg', '25mg', '50mg', '100mg', '250mg', '500mg', '1000mg', 'Custom'] },
  { name: 'Book Format', values: ['Paperback', 'Hardcover', 'eBook', 'Audiobook', 'Custom'] },
  { name: 'Language', values: ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Bengali', 'Gujarati', 'Urdu', 'Other', 'Custom'] },
  { name: 'License Type', values: ['Personal', 'Commercial', 'Single User', 'Multi-User', 'Enterprise', 'Custom'] },
  { name: 'Access Duration', values: ['1 Day', '7 Days', '30 Days', '3 Months', '6 Months', '1 Year', 'Lifetime', 'Custom'] },
  { name: 'Subscription Period', values: ['Weekly', 'Monthly', 'Quarterly', 'Half-Yearly', 'Yearly', 'Custom'] },
  { name: 'Furniture Size', values: ['Single', 'Double', 'Queen', 'King', 'Super King', 'Custom'] },
  { name: 'Mattress Firmness', values: ['Soft', 'Medium Soft', 'Medium', 'Medium Firm', 'Firm', 'Extra Firm', 'Custom'] },
  { name: 'Seating Capacity', values: ['1 Seater', '2 Seater', '3 Seater', '4 Seater', '5 Seater', '6 Seater', '8 Seater', 'Custom'] },
  { name: 'Vehicle Type', values: ['Bike', 'Scooter', 'Car', 'SUV', 'Truck', 'Bus', 'Custom'] },
  { name: 'Fuel Type', values: ['Petrol', 'Diesel', 'Electric', 'CNG', 'LPG', 'Hybrid', 'Custom'] },
  { name: 'Transmission', values: ['Manual', 'Automatic', 'AMT', 'CVT', 'DCT', 'Custom'] },
  { name: 'Wheel Size', values: ['12"', '14"', '16"', '17"', '18"', '19"', '20"', '22"', '24"', '26"', '27.5"', '29"', 'Custom'] },
  { name: 'Pack Type', values: ['Single Pack', 'Twin Pack', 'Multipack', 'Combo Pack', 'Family Pack', 'Economy Pack', 'Custom'] },
  { name: 'Food Preference', values: ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Custom'] },
  { name: 'Spice Level', values: ['Mild', 'Medium', 'Hot', 'Extra Hot', 'Custom'] },
  { name: 'Pet Size', values: ['Extra Small', 'Small', 'Medium', 'Large', 'Extra Large', 'Custom'] },
  { name: 'Pet Life Stage', values: ['Puppy/Kitten', 'Junior', 'Adult', 'Senior', 'Custom'] },
  { name: 'Diaper Size', values: ['Newborn', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom'] },
  { name: 'Custom Text', values: ['Custom'] },
  { name: 'Custom Dimensions', values: ['Custom'] },
];

export const CUSTOM_VALUE = 'Custom';

export const getVariantType = (name) => VARIANT_TYPES.find((t) => t.name === name);
export const getAllVariantTypeNames = () => VARIANT_TYPES.map((t) => t.name);

// Maps a marketplace category name to the variant types most relevant to
// it, so the Add/Edit Product form shows a short, relevant list by default
// instead of all 70 — sellers can still switch to "Show all types."
// Matched by keyword against whatever category name the admin has set up
// (see MarketplaceCategory), case-insensitively, with a sensible fallback.
const CATEGORY_KEYWORD_MAP = [
  // Fashion also carries Shoe Size directly — there's no separate
  // "Footwear" category in this app today, shoes get listed under Fashion
  // too, so the shoe-specific type needs to show up here as well, not only
  // behind a dedicated "footwear"/"shoe" category name that may not exist.
  { keywords: ['fashion', 'clothing', 'apparel', 'wear'], types: ['Size', 'Shoe Size', 'Color', 'Material', 'Fabric', 'Pattern', 'Style', 'Clothing Fit', 'Sleeve Length', 'Neck Type', 'Gender', 'Age Group'] },
  { keywords: ['footwear', 'shoe'], types: ['Shoe Size', 'Color', 'Material', 'Style', 'Gender'] },
  { keywords: ['tech', 'electronic', 'gadget', 'mobile', 'computer', 'laptop'], types: ['Storage', 'RAM', 'Color', 'Model', 'Resolution', 'Screen Size', 'Processor', 'Operating System', 'Connectivity', 'Battery Capacity', 'Compatibility', 'Voltage', 'Power'] },
  { keywords: ['beauty', 'cosmetic', 'skincare', 'makeup'], types: ['Shade', 'Skin Type', 'Hair Type', 'SPF', 'Fragrance', 'Volume', 'Color'] },
  { keywords: ['home', 'furniture', 'decor', 'kitchen'], types: ['Material', 'Color', 'Shape', 'Finish', 'Length', 'Width', 'Height', 'Furniture Size', 'Mattress Firmness', 'Seating Capacity'] },
  { keywords: ['food', 'grocery', 'beverage', 'drink', 'snack'], types: ['Flavor', 'Weight', 'Volume', 'Pack Type', 'Food Preference', 'Spice Level', 'Quantity'] },
  { keywords: ['jewellery', 'jewelry', 'accessor'], types: ['Metal Type', 'Metal Purity', 'Stone Type', 'Ring Size', 'Color', 'Style'] },
  { keywords: ['health', 'wellness', 'pharma', 'medicine'], types: ['Dosage Form', 'Strength', 'Quantity', 'Pack Type'] },
  { keywords: ['book', 'education', 'course'], types: ['Book Format', 'Language', 'License Type', 'Access Duration', 'Subscription Period'] },
  { keywords: ['vehicle', 'auto', 'bike', 'car'], types: ['Vehicle Type', 'Fuel Type', 'Transmission', 'Wheel Size', 'Color'] },
  { keywords: ['pet'], types: ['Pet Size', 'Pet Life Stage', 'Weight', 'Flavor', 'Pack Type'] },
  { keywords: ['baby', 'kids', 'toy'], types: ['Age Group', 'Diaper Size', 'Size', 'Color', 'Material'] },
  { keywords: ['service'], types: [] }, // services use their own subservice mechanism, not product variants
];

// Universal fallback shown for every category regardless of keyword match —
// covers the common cases (a size, a color, how many units) so the list is
// never empty even for an unmapped/custom category name.
const UNIVERSAL_TYPES = ['Size', 'Color', 'Material', 'Quantity'];

export const getRecommendedVariantTypes = (categoryName = '') => {
  const lower = String(categoryName || '').toLowerCase();
  const matched = CATEGORY_KEYWORD_MAP.find((entry) => entry.keywords.some((kw) => lower.includes(kw)));
  const recommended = matched ? matched.types : [];
  const combined = [...new Set([...recommended, ...UNIVERSAL_TYPES])];
  return combined.filter((name) => getVariantType(name));
};
