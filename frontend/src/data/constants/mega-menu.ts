export interface MegaMenuGroup {
  heading: string
  links: Array<{ label: string; to: string }>
}

export interface MegaMenuCategory {
  slug: string
  label: string
  groups: MegaMenuGroup[]
}

export const MEGA_MENU_CATEGORIES: readonly MegaMenuCategory[] = [
  {
    slug: 'phones-accessories',
    label: 'Phones & Accessories',
    groups: [
      {
        heading: 'Mobile Phones',
        links: [
          { label: 'Smartphones', to: '/categories/phones-accessories?q=smartphone' },
          { label: 'Feature Phones', to: '/categories/phones-accessories?q=phone' },
          { label: '5G Phones', to: '/categories/phones-accessories?q=5g' },
          { label: 'Refurbished Phones', to: '/categories/phones-accessories' },
        ],
      },
      {
        heading: 'Top Brands',
        links: [
          { label: 'Apple iPhone', to: '/categories/phones-accessories?q=iphone' },
          { label: 'Samsung Galaxy', to: '/categories/phones-accessories?q=samsung' },
          { label: 'Oppo', to: '/categories/phones-accessories?q=oppo' },
          { label: 'Realme', to: '/categories/phones-accessories?q=realme' },
          { label: 'Vivo', to: '/categories/phones-accessories?q=vivo' },
        ],
      },
      {
        heading: 'Phone Accessories',
        links: [
          { label: 'Cases & Shockproof Covers', to: '/categories/phones-accessories?q=case' },
          { label: 'Chargers & Adapters', to: '/categories/phones-accessories?q=charger' },
          { label: 'Power Banks & Battery Packs', to: '/categories/phones-accessories?q=battery' },
          { label: 'USB-C & Charging Cables', to: '/categories/phones-accessories?q=cable' },
          { label: 'Wireless Charging Pads', to: '/categories/phones-accessories?q=wireless' },
          { label: 'Screen Protectors', to: '/categories/phones-accessories?q=screen' },
        ],
      },
      {
        heading: 'Stands & Mounts',
        links: [
          { label: 'Selfie Sticks & Monopods', to: '/categories/phones-accessories?q=selfie' },
          { label: 'Phone Holders & Stands', to: '/categories/phones-accessories?q=stand' },
          { label: 'Car Mounts', to: '/categories/phones-accessories?q=mount' },
          { label: 'Ring Lights', to: '/categories/phones-accessories?q=ring' },
        ],
      },
      {
        heading: 'By Fulfilment',
        links: [
          { label: 'Nigeria Warehouse Stock', to: '/categories/phones-accessories?source=NIGERIA' },
          { label: 'China Direct Import', to: '/categories/phones-accessories?source=CHINA' },
          { label: 'Flash Deals', to: '/deals' },
        ],
      },
    ],
  },
  {
    slug: 'electronics',
    label: 'Electronics',
    groups: [
      {
        heading: 'Audio & Headphones',
        links: [
          { label: 'Wireless Earbuds', to: '/categories/electronics?q=earbuds' },
          { label: 'Over-Ear Headphones', to: '/categories/electronics?q=headset' },
          { label: 'Neckband Earphones', to: '/categories/electronics?q=earphones' },
          { label: 'Bluetooth Speakers', to: '/categories/electronics?q=speaker' },
          { label: 'Smart Hubs & Echo', to: '/categories/electronics?q=echo' },
        ],
      },
      {
        heading: 'Wearables',
        links: [
          { label: 'Smart Watches', to: '/categories/electronics?q=watch' },
          { label: 'Fitness Trackers', to: '/categories/electronics?q=tracker' },
          { label: 'Watch Straps & Bands', to: '/categories/electronics?q=band' },
        ],
      },
      {
        heading: 'Computers & Tablets',
        links: [
          { label: 'MacBook & Ultrabooks', to: '/categories/electronics?q=macbook' },
          { label: 'Dell Laptops', to: '/categories/electronics?q=dell' },
          { label: 'iPad & Tablets', to: '/categories/electronics?q=ipad' },
          { label: 'Android Tablets', to: '/categories/electronics?q=tab' },
        ],
      },
      {
        heading: 'Camera & Creator Gear',
        links: [
          { label: 'Camera Tripods', to: '/categories/electronics?q=tripod' },
          { label: 'Studio Stands', to: '/categories/electronics?q=stand' },
          { label: 'Monopods', to: '/categories/electronics?q=monopod' },
        ],
      },
      {
        heading: 'Brands',
        links: [
          { label: 'Apple', to: '/categories/electronics?q=apple' },
          { label: 'Samsung', to: '/categories/electronics?q=samsung' },
          { label: 'Beats', to: '/categories/electronics?q=beats' },
          { label: 'Amazon', to: '/categories/electronics?q=amazon' },
          { label: 'Dell', to: '/categories/electronics?q=dell' },
        ],
      },
    ],
  },
  {
    slug: 'fashion-clothing',
    label: 'Fashion & Clothing',
    groups: [
      {
        heading: 'Footwear',
        links: [
          { label: 'Sneakers & Trainers', to: '/categories/fashion-clothing?q=sneakers' },
          { label: 'Slippers & Sandals', to: '/categories/fashion-clothing?q=slippers' },
          { label: "Women's Heels & Flats", to: '/categories/fashion-clothing?q=heels' },
          { label: 'Casual Shoes', to: '/categories/fashion-clothing?q=shoes' },
        ],
      },
      {
        heading: "Men's Clothing",
        links: [
          { label: 'Casual Shirts', to: '/categories/fashion-clothing?q=shirt' },
          { label: 'T-Shirts & Polos', to: '/categories/fashion-clothing?q=polo' },
          { label: 'Trousers & Chinos', to: '/categories/fashion-clothing?q=trouser' },
          { label: 'Hoodies & Jackets', to: '/categories/fashion-clothing?q=jacket' },
        ],
      },
      {
        heading: 'Bags & Luggage',
        links: [
          { label: 'Travel Backpacks', to: '/categories/fashion-clothing?q=backpack' },
          { label: "Women's Handbags", to: '/categories/fashion-clothing?q=handbag' },
          { label: 'Tote & Shoulder Bags', to: '/categories/fashion-clothing?q=bag' },
        ],
      },
      {
        heading: 'Watches & Eyewear',
        links: [
          { label: "Men's Wristwatches", to: '/categories/fashion-clothing?q=watch' },
          { label: "Women's Wristwatches", to: '/categories/fashion-clothing?q=gold' },
          { label: 'Sunglasses', to: '/categories/fashion-clothing?q=sunglass' },
        ],
      },
    ],
  },
  {
    slug: 'home-living',
    label: 'Home & Living',
    groups: [
      {
        heading: 'Kitchen Appliances',
        links: [
          { label: 'Blenders & Mixers', to: '/categories/home-living?q=blender' },
          { label: 'Microwaves & Ovens', to: '/categories/home-living?q=microwave' },
          { label: 'Electric Stoves & Hotplates', to: '/categories/home-living?q=stove' },
          { label: 'Air Fryers', to: '/categories/home-living?q=fryer' },
        ],
      },
      {
        heading: 'Furniture',
        links: [
          { label: 'Sofas & Living Seating', to: '/categories/home-living?q=sofa' },
          { label: 'Office & Study Chairs', to: '/categories/home-living?q=chair' },
          { label: 'Bedside & Side Tables', to: '/categories/home-living?q=table' },
        ],
      },
      {
        heading: 'Cookware',
        links: [
          { label: 'Pots & Lids', to: '/categories/home-living?q=pot' },
          { label: 'Woks & Frying Pans', to: '/categories/home-living?q=wok' },
          { label: 'Kitchen Storage', to: '/categories/home-living?q=storage' },
        ],
      },
      {
        heading: 'Lighting & Decor',
        links: [
          { label: 'Table & Bedside Lamps', to: '/categories/home-living?q=lamp' },
          { label: 'Plants & Pots', to: '/categories/home-living?q=plant' },
          { label: 'Wall & Desk Decor', to: '/categories/home-living?q=decor' },
        ],
      },
    ],
  },
  {
    slug: 'beauty-personal-care',
    label: 'Beauty & Care',
    groups: [
      {
        heading: 'Makeup',
        links: [
          { label: 'Eyeshadow Palettes', to: '/categories/beauty-personal-care?q=eyeshadow' },
          { label: 'Mascara & Lashes', to: '/categories/beauty-personal-care?q=mascara' },
          { label: 'Lipsticks & Gloss', to: '/categories/beauty-personal-care?q=lip' },
          { label: 'Foundation & Powder', to: '/categories/beauty-personal-care?q=powder' },
        ],
      },
      {
        heading: 'Fragrances',
        links: [
          { label: "Men's Perfumes", to: '/categories/beauty-personal-care?q=perfume' },
          { label: "Women's Perfumes", to: '/categories/beauty-personal-care?q=dior' },
          { label: 'Eau de Parfum', to: '/categories/beauty-personal-care?q=chanel' },
        ],
      },
      {
        heading: 'Skincare & Grooming',
        links: [
          { label: 'Hair Trimmers & Clippers', to: '/categories/beauty-personal-care?q=trimmer' },
          { label: 'Body Lotions & Wash', to: '/categories/beauty-personal-care?q=lotion' },
          { label: 'Serums & Face Care', to: '/categories/beauty-personal-care?q=serum' },
        ],
      },
    ],
  },
  {
    slug: 'sports-outdoors',
    label: 'Sports & Outdoors',
    groups: [
      {
        heading: 'Team Sports',
        links: [
          { label: 'Footballs & Gear', to: '/categories/sports-outdoors?q=football' },
          { label: 'Basketballs', to: '/categories/sports-outdoors?q=basketball' },
          { label: 'Cricket & Baseball', to: '/categories/sports-outdoors?q=bat' },
        ],
      },
      {
        heading: 'Fitness & Training',
        links: [
          { label: 'Running Accessories', to: '/categories/sports-outdoors?q=run' },
          { label: 'Outdoor Backpacks', to: '/categories/sports-outdoors?q=bag' },
          { label: 'Water Bottles', to: '/categories/sports-outdoors?q=bottle' },
        ],
      },
    ],
  },
  {
    slug: 'toys-games',
    label: 'Laptops & Tablets',
    groups: [
      {
        heading: 'Laptops',
        links: [
          { label: 'Apple MacBook', to: '/categories/toys-games?q=macbook' },
          { label: 'Dell XPS & Inspiron', to: '/categories/toys-games?q=dell' },
          { label: 'Business Laptops', to: '/categories/toys-games?q=laptop' },
        ],
      },
      {
        heading: 'Tablets',
        links: [
          { label: 'iPad & iPad Mini', to: '/categories/toys-games?q=ipad' },
          { label: 'Samsung Galaxy Tab', to: '/categories/toys-games?q=tab' },
        ],
      },
    ],
  },
  {
    slug: 'health-wellness',
    label: 'Health & Wellness',
    groups: [
      {
        heading: 'Daily Care',
        links: [
          { label: 'Body Wash & Soaps', to: '/categories/health-wellness?q=wash' },
          { label: 'Moisturizers & Oils', to: '/categories/health-wellness?q=lotion' },
          { label: 'Personal Hygiene', to: '/categories/health-wellness' },
        ],
      },
      {
        heading: 'Self-Care Essentials',
        links: [
          { label: 'Aromatherapy', to: '/categories/health-wellness' },
          { label: 'Grooming Kits', to: '/categories/health-wellness' },
        ],
      },
    ],
  },
]
