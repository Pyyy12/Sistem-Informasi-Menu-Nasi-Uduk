
export type SideDish = {
  id: string;
  name: string;
  category: string;
  price: number;
  emoji: string;
  image: string;
  plateImage: string;
  description: string;
};

export const sideDishes: SideDish[] = [
  {
    id: 'ayam',
    name: 'Ayam Goreng',
    category: 'Lauk utama',
    price: 12000,
    emoji: '🍗',
    image: '/images/menu/ayam.jpg',
    plateImage: '/images/menu/ayam-cutout.png',
    description: 'Ayam goreng berbumbu gurih dan renyah',
  },
  {
    id: 'kentang',
    name: 'Kentang Balado',
    category: 'Lauk pendamping',
    price: 6000,
    emoji: '🥔',
    image: '/images/menu/kentang-balado.jpg',
    plateImage: '/images/menu/kentang-balado-cutout.png',
    description: 'Kentang potong dengan sambal balado merah',
  },
  {
    id: 'tempe',
    name: 'Tempe Goreng',
    category: 'Gorengan',
    price: 3000,
    emoji: '🟨',
    image: '/images/menu/tempe.jpg',
    plateImage: '/images/menu/tempe-cutout.png',
    description: 'Tempe goreng renyah dan gurih',
  },
  {
    id: 'tahu',
    name: 'Tahu Goreng',
    category: 'Gorengan',
    price: 3000,
    emoji: '⬜',
    image: '/images/menu/tahu.jpg',
    plateImage: '/images/menu/tahu-cutout.png',
    description: 'Tahu goreng hangat dan lembut',
  },
  {
    id: 'bakwan',
    name: 'Bakwan Sayur',
    category: 'Gorengan',
    price: 3000,
    emoji: '🥞',
    image: '/images/menu/bakwan.jpg',
    plateImage: '/images/menu/bakwan-cutout.png',
    description: 'Bakwan sayur renyah dengan wortel dan kol',
  },
  {
    id: 'bihun',
    name: 'Bihun Goreng',
    category: 'Pelengkap',
    price: 5000,
    emoji: '🍜',
    image: '/images/menu/bihun.jpg',
    plateImage: '/images/menu/bihun-cutout.png',
    description: 'Bihun goreng berbumbu sederhana',
  },
  {
    id: 'telur',
    name: 'Telur Balado',
    category: 'Lauk pendamping',
    price: 5000,
    emoji: '🍳',
    image: '/images/menu/telur.jpg',
    plateImage: '/images/menu/telur-cutout.png',
    description: 'Telur dengan sambal balado pilihan',
  },
];

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}
