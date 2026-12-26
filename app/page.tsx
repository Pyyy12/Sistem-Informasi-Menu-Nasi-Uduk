
'use client';

import { useEffect, useMemo, useState } from 'react';
import type { DragEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

import { formatRupiah, sideDishes } from '@/lib/menu';

type Quantities = Record<string, number>;

type CartItem = {
  id: string;
  quantities: Quantities;
  qty: number;
};

type PlatePosition = {
  x: number;
  y: number;
  size: number;
};

const RICE_PRICE = 10000;
const EMPTY_MESSAGE = 'Silakan racik piringmu...';

const categories = [
  'Semua',
  'Lauk utama',
  'Lauk pendamping',
  'Gorengan',
  'Pelengkap',
];

const slides = [
  {
    eyebrow: 'DARI DAPUR NAMI',
    title: 'Nasi hangat,',
    accent: 'hati senang.',
    description:
      'Nasi dan lauk rumahan yang bisa kamu racik sendiri. Pilih sebanyak yang kamu suka.',
    image:
      'https://images.unsplash.com/photo-1547592180-85f173990554?w=1400&q=90',
  },
  {
    eyebrow: 'RASA YANG SELALU DIRINDUKAN',
    title: 'Lauk favorit,',
    accent: 'pilihanmu.',
    description:
      'Ayam, kentang balado, gorengan, bihun dan telur. Semua bisa ada di satu piring.',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1400&q=90',
  },
  {
    eyebrow: 'GOOD FOOD, GOOD MOOD',
    title: 'Satu piring,',
    accent: 'banyak cerita.',
    description:
      'Racik sesukamu. Tambah lauk lagi kalau masih kurang. Nami siap menemani.',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1400&q=90',
  },
];

/*
|--------------------------------------------------------------------------
| POSISI LAUK DINAMIS
|--------------------------------------------------------------------------
| Nasi berada di tengah piring.
| Lauk ditempatkan mengelilingi nasi dengan jarak yang lebih rapat.
|
| Lingkaran pertama:
| - Maksimal 8 potongan.
| - Ukuran gambar lebih besar.
|
| Lingkaran kedua:
| - Untuk lauk tambahan setelah 8 potongan.
| - Ukuran sedikit lebih kecil agar tidak bertabrakan.
|--------------------------------------------------------------------------
*/

function getPlatePosition(
  index: number,
  total: number
): PlatePosition {
  const OUTER_RING_LIMIT = 8;

  let ringIndex: number;
  let ringTotal: number;
  let radius: number;
  let size: number;

  if (index < OUTER_RING_LIMIT) {
    // Lingkaran pertama mengelilingi nasi.
    ringIndex = index;
    ringTotal = Math.min(total, OUTER_RING_LIMIT);

    radius = 32;
    size = total <= 5 ? 29 : 27;
  } else {
    // Lingkaran kedua untuk tambahan lauk.
    ringIndex = index - OUTER_RING_LIMIT;
    ringTotal = Math.min(
      total - OUTER_RING_LIMIT,
      OUTER_RING_LIMIT
    );

    radius = 39;
    size = 19;
  }

  // Mulai dari posisi atas, kemudian searah jarum jam.
  const angle =
    -Math.PI / 2 +
    (2 * Math.PI * ringIndex) / ringTotal;

  return {
    x: 50 + Math.cos(angle) * radius,
    y: 50 + Math.sin(angle) * radius,
    size,
  };
}

// Menghitung harga semua lauk dan nasi.
function getDishPrice(quantities: Quantities) {
  return sideDishes.reduce(
    (sum, dish) =>
      sum + dish.price * (quantities[dish.id] || 0),
    RICE_PRICE
  );
}

// Menghitung seluruh porsi lauk.
function getDishCount(quantities: Quantities) {
  return Object.values(quantities).reduce(
    (sum, quantity) => sum + quantity,
    0
  );
}

// Identitas kombinasi pesanan.
function getSignature(quantities: Quantities) {
  return sideDishes
    .filter((dish) => (quantities[dish.id] || 0) > 0)
    .map((dish) => `${dish.id}:${quantities[dish.id]}`)
    .join('|');
}

// Membuat daftar potongan lauk secara bergantian.
// Contoh: ayam, tahu, tempe, ayam, tahu, tempe.
// Tujuannya agar lauk sejenis tidak berkumpul di satu sisi.
function createPlatePieces(quantities: Quantities) {
  const pieces: {
    key: string;
    dish: (typeof sideDishes)[number];
  }[] = [];

  const maxQuantity = Math.max(
    0,
    ...sideDishes.map(
      (dish) => quantities[dish.id] || 0
    )
  );

  for (let round = 0; round < maxQuantity; round++) {
    sideDishes.forEach((dish) => {
      if ((quantities[dish.id] || 0) > round) {
        pieces.push({
          key: `${dish.id}-${round}`,
          dish,
        });
      }
    });
  }

  return pieces;
}

export default function HomePage() {
  const [slide, setSlide] = useState(0);

  const [quantities, setQuantities] = useState<Quantities>({
    ayam: 1,
    kentang: 1,
  });

  const [activeCategory, setActiveCategory] = useState('Semua');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [draggingId, setDraggingId] = useState('');
  const [isOverPlate, setIsOverPlate] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [typedCount, setTypedCount] = useState(0);

  // Menu yang sedang dipilih.
  const chosen = useMemo(
    () =>
      sideDishes.filter(
        (dish) => (quantities[dish.id] || 0) > 0
      ),
    [quantities]
  );

  // Menu berdasarkan kategori.
  const visibleDishes = useMemo(
    () =>
      sideDishes.filter(
        (dish) =>
          activeCategory === 'Semua' ||
          dish.category === activeCategory
      ),
    [activeCategory]
  );

  // Ringkasan pesanan.
  const selectedCount = getDishCount(quantities);
  const total = getDishPrice(quantities);

  const cartCount = cart.reduce(
    (sum, item) => sum + item.qty,
    0
  );

  const cartTotal = cart.reduce(
    (sum, item) =>
      sum + getDishPrice(item.quantities) * item.qty,
    0
  );

  // HERO SLIDER OTOMATIS.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % slides.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, []);

  // NOTIFIKASI.
  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => {
      setNotice('');
    }, 2600);

    return () => window.clearTimeout(timer);
  }, [notice]);

  // TYPEWRITER LOOPING TANPA HENTI.
  useEffect(() => {
    if (selectedCount > 0) {
      setTypedCount(0);
      return;
    }

    let current = 0;
    let deleting = false;

    let timer: ReturnType<typeof setTimeout>;

    function typeNextCharacter() {
      if (deleting) return;

      current = Math.min(
        current + 1,
        EMPTY_MESSAGE.length
      );

      setTypedCount(current);

      if (current >= EMPTY_MESSAGE.length) {
        timer = setTimeout(() => {
          deleting = true;
          deleteNextCharacter();
        }, 1100);

        return;
      }

      timer = setTimeout(
        typeNextCharacter,
        55
      );
    }

    function deleteNextCharacter() {
      if (!deleting) return;

      current = Math.max(current - 1, 0);
      setTypedCount(current);

      if (current <= 0) {
        timer = setTimeout(() => {
          deleting = false;
          typeNextCharacter();
        }, 400);

        return;
      }

      timer = setTimeout(
        deleteNextCharacter,
        28
      );
    }

    timer = setTimeout(
      typeNextCharacter,
      250
    );

    return () => clearTimeout(timer);
  }, [selectedCount]);

  // TAMBAH SATU PORSI LAUK.
  function increaseDish(id: string) {
    setQuantities((current) => ({
      ...current,
      [id]: (current[id] || 0) + 1,
    }));
  }

  // KURANGI SATU PORSI LAUK.
  function decreaseDish(id: string) {
    setQuantities((current) => {
      const next = { ...current };
      const amount = next[id] || 0;

      if (amount <= 1) {
        delete next[id];
      } else {
        next[id] = amount - 1;
      }

      return next;
    });
  }

  // DRAG AND DROP.
  function handleDragStart(
    event: DragEvent<HTMLDivElement>,
    id: string
  ) {
    event.dataTransfer.setData('text/plain', id);
    event.dataTransfer.effectAllowed = 'copy';
    setDraggingId(id);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    setIsOverPlate(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    const target = event.relatedTarget;

    if (
      !(target instanceof Node) ||
      !event.currentTarget.contains(target)
    ) {
      setIsOverPlate(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();

    const id = event.dataTransfer.getData('text/plain');
    const dish = sideDishes.find((item) => item.id === id);

    setDraggingId('');
    setIsOverPlate(false);

    if (!dish) return;

    increaseDish(id);
    setNotice(`${dish.name} ditambahkan satu porsi!`);
  }

  // TAMBAHKAN KOMBINASI PESANAN KE KERANJANG.
  function addToBag() {
    if (selectedCount === 0) {
      setNotice('Pilih setidaknya satu lauk terlebih dahulu.');
      return;
    }

    const signature = getSignature(quantities);

    setCart((current) => {
      const existing = current.find(
        (item) => item.id === signature
      );

      if (existing) {
        return current.map((item) =>
          item.id === signature
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }

      return [
        ...current,
        {
          id: signature,
          quantities: { ...quantities },
          qty: 1,
        },
      ];
    });

    setNotice('Pesanan berhasil ditambahkan ke keranjang!');
  }

  // UPDATE JUMLAH PAKET DALAM KERANJANG.
  function updateCartQty(id: string, amount: number) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, qty: item.qty + amount }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  }

  // SCROLL KE BUILDER.
  function goToBuilder() {
    document
      .getElementById('builder')
      ?.scrollIntoView({ behavior: 'smooth' });

    setMobileMenuOpen(false);
  }

  // MEMBUAT ITEM VISUAL SATU PER SATU.
  // Quantity 4 ayam berarti ada 4 objek gambar ayam.
  // Urutannya diselingi dengan jenis lauk lain.
  const platePieces = useMemo(
    () => createPlatePieces(quantities),
    [quantities]
  );

  return (
    <main className="nami-site">

      {/* =====================================
          NAVBAR
      ====================================== */}
      <header className="topbar">
        <a href="#home" className="brand">
            <img
              src="/nami-mark.svg"
              alt="Nami Logo"
              className="brand-mark"
            />

            <span className="brand-word">
              NAMI<span className="brand-dot">.</span>
            </span>
          </a>

        <nav className={`nav-links ${mobileMenuOpen ? 'nav-open' : ''}`}>
          <a
            href="#home"
            onClick={() => setMobileMenuOpen(false)}
          >
            Home
          </a>

          <a
            href="#builder"
            onClick={() => setMobileMenuOpen(false)}
          >
            Racik Menu
          </a>

          <a
            href="#favourites"
            onClick={() => setMobileMenuOpen(false)}
          >
            Menu Favorit
          </a>

          <a
            href="#visit"
            onClick={() => setMobileMenuOpen(false)}
          >
            Tentang Kami
          </a>
        </nav>

        <div className="nav-actions">
          <button
            className="bag-button"
            onClick={() => setCartOpen(true)}
          >
            <ShoppingBag size={18} />
            <span>Keranjang</span>
            <b>{cartCount}</b>
          </button>

          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Buka menu"
          >
            {mobileMenuOpen ? <X /> : <span>☰</span>}
          </button>
        </div>
      </header>

      {/* =====================================
          HERO SLIDER
      ====================================== */}
      <section className="hero" id="home">
        <div className="hero-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide}
              className="hero-copy"
              initial={{
                opacity: 0,
                y: 28,
                filter: 'blur(5px)',
              }}
              animate={{
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
              }}
              exit={{
                opacity: 0,
                y: -20,
                filter: 'blur(4px)',
              }}
              transition={{
                duration: 0.7,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <span className="hero-label">
                <Sparkles size={14} />
                {slides[slide].eyebrow}
              </span>

              <h1>
                {slides[slide].title}
                <br />
                <em>{slides[slide].accent}</em>
              </h1>

              <p className="hero-description">
                {slides[slide].description}
              </p>

              <div className="hero-buttons">
                <button
                  className="button-primary"
                  onClick={goToBuilder}
                >
                  Yuk, racik sekarang
                  <ArrowRight size={17} />
                </button>

                <a href="#favourites" className="text-link">
                  Lihat menu
                  <ArrowUpRight size={16} />
                </a>
              </div>

              <div className="hero-note">
                <span className="hero-note-icon">♡</span>
                <span>Dimasak dengan rasa rumahan.</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="hero-visual">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide}
              className="hero-image-main"
              style={{
                backgroundImage: `url("${slides[slide].image}")`,
              }}
              initial={{
                opacity: 0,
                scale: 1.08,
                rotate: 3,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                rotate: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.94,
                rotate: -2,
              }}
              transition={{ duration: 0.9 }}
            />
          </AnimatePresence>

          <div className="hero-floating-card">
            <span className="floating-icon">✳</span>

            <div>
              <b>Fresh & Homemade</b>
              <small>Rasa yang bikin rindu.</small>
            </div>
          </div>

          <div className="hero-round-stamp">
            <span>GOOD</span>
            <b>FOOD</b>
            <span>GOOD MOOD</span>
          </div>
        </div>

        <div className="hero-bottom">
          <span>01 — NAMI KITCHEN</span>

          <div className="hero-slider-controls">
            <button
              onClick={() =>
                setSlide(
                  (slide - 1 + slides.length) % slides.length
                )
              }
              aria-label="Slide sebelumnya"
            >
              <ChevronLeft size={16} />
            </button>

            <span>
              0{slide + 1} / 0{slides.length}
            </span>

            <button
              onClick={() =>
                setSlide((slide + 1) % slides.length)
              }
              aria-label="Slide selanjutnya"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <span>MADE WITH LOVE ♡</span>
        </div>
      </section>

      {/* =====================================
          MENU BUILDER
      ====================================== */}
      <section className="builder" id="builder">
        <div className="builder-heading">
          <div>
            <span className="section-kicker">
              YOUR FOOD, YOUR WAY
            </span>

            <h2>
              Racik <em>sesukamu.</em>
            </h2>

            <p>
              Mau satu, dua, atau lima tahu? Semua bisa.
              Pilih sebanyak yang kamu mau!
            </p>
          </div>

          <div className="builder-counter">
            <span>TOTAL PORSI LAUK</span>
            <strong>
              {selectedCount.toString().padStart(2, '0')}
            </strong>
          </div>
        </div>

        <div className="builder-workspace">

          {/* DAFTAR MENU */}
          <aside className="menu-panel">
            <div className="menu-panel-heading">
              <div>
                <span className="small-label">
                  PILIHAN DARI DAPUR
                </span>

                <h3>
                  Menu <em>kita.</em>
                </h3>
              </div>

              <span className="menu-total">
                {sideDishes.length} menu
              </span>
            </div>

            {/* FILTER KATEGORI */}
            <div className="category-tabs">
              {categories.map((category) => (
                <button
                  key={category}
                  className={
                    activeCategory === category
                      ? 'active'
                      : ''
                  }
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <p className="drag-hint">
              <span>↕</span>
              Klik tombol + atau seret lauk ke piring.
            </p>

            {/* KARTU MENU */}
            <div className="dish-grid">
              <AnimatePresence mode="popLayout">
                {visibleDishes.map((dish, index) => {
                  const amount = quantities[dish.id] || 0;

                  return (
                    <motion.article
                      layout
                      key={dish.id}
                      className={`dish-card ${
                        amount > 0 ? 'dish-selected' : ''
                      } ${
                        draggingId === dish.id
                          ? 'dish-dragging'
                          : ''
                      }`}
                      initial={{
                        opacity: 0,
                        y: 18,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      exit={{
                        opacity: 0,
                        scale: 0.94,
                      }}
                      transition={{
                        duration: 0.4,
                        delay: index * 0.045,
                      }}
                    >
                      <div
                        className="dish-photo"
                        draggable={true}
                        onDragStart={(event) =>
                          handleDragStart(event, dish.id)
                        }
                        onDragEnd={() => setDraggingId('')}
                      >
                        <img
                          className="dish-catalog-image"
                          src={dish.plateImage}
                          alt={dish.name}
                          draggable={false}
                        />

                        <span className="dish-category">
                          {dish.category}
                        </span>

                        {amount > 0 && (
                          <span className="dish-count-badge">
                            {amount} dipilih
                          </span>
                        )}
                      </div>

                      <div className="dish-card-info">
                        <div className="dish-description">
                          <h4>{dish.name}</h4>
                          <p>{dish.description}</p>

                          <strong>
                            {formatRupiah(dish.price)}
                          </strong>

                          <small> / porsi</small>
                        </div>

                        <div className="dish-quantity">
                          {amount > 0 && (
                            <button
                              className="quantity-minus"
                              onClick={() =>
                                decreaseDish(dish.id)
                              }
                              aria-label={`Kurangi ${dish.name}`}
                            >
                              <Minus size={14} />
                            </button>
                          )}

                          <span>{amount}</span>

                          <button
                            className="quantity-plus"
                            onClick={() => {
                              increaseDish(dish.id);
                              setNotice(
                                `${dish.name} +1 porsi`
                              );
                            }}
                            aria-label={`Tambah ${dish.name}`}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          </aside>

          {/* =================================
              PIRING MAKANAN
          ================================== */}
          <div className="plate-panel">
            <div className="plate-panel-top">
              <div>
                <span className="small-label">
                  THIS IS YOUR CREATION
                </span>

                <h3>
                  Racik <em>sesukamu.</em>
                </h3>
              </div>

              <span className="plate-status">
                <span />
                {selectedCount} porsi lauk
              </span>
            </div>

            {/* AREA DRAG AND DROP */}
            <div
              className={`plate-drop-zone ${
                isOverPlate ? 'plate-hover' : ''
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="plate-glow" />

              <motion.div
                className="real-plate"
                animate={{
                  scale: isOverPlate ? 1.025 : 1,
                  rotate: isOverPlate ? -1 : 0,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 170,
                  damping: 17,
                }}
              >
                <div className="plate-inner">

                  {/* NASI TETAP DI TENGAH */}
                  <div className="rice-bed">
                    <img
                      src="/images/menu/nasi-putih-cutout.png"
                      alt="Nasi putih"
                      draggable={false}
                    />
                  </div>

                  {/* LAUK MELINGKAR DI SEKITAR NASI */}
                  <AnimatePresence>
                    {platePieces.map((piece, index) => {
                      const position = getPlatePosition(
                        index,
                        platePieces.length
                      );

                      return (
                        <motion.div
                          key={piece.key}
                          className="plate-food"
                          style={{
                            left: `${position.x}%`,
                            top: `${position.y}%`,
                            width: `${position.size}%`,
                            zIndex: 5 + index,
                          }}
                          initial={{
                            opacity: 0,
                            scale: 0.35,
                            y: -25,
                            rotate: -12,
                          }}
                          animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            rotate: 0,
                          }}
                          exit={{
                            opacity: 0,
                            scale: 0.3,
                            y: 15,
                          }}
                          transition={{
                            type: 'spring',
                            stiffness: 180,
                            damping: 16,
                          }}
                        >
                          <button
                            className="plate-food-remove"
                            onClick={() =>
                              decreaseDish(piece.dish.id)
                            }
                            title={`Kurangi ${piece.dish.name}`}
                          >
                            <X size={11} />
                          </button>

                          <img
                            className="plate-food-image"
                            src={piece.dish.plateImage}
                            alt={piece.dish.name}
                            draggable={false}
                          />
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* TYPEWRITER */}
              <AnimatePresence mode="wait">
                {selectedCount === 0 && (
                  <motion.div
                    key="empty-typing"
                    className="plate-empty-prompt"
                    initial={{
                      opacity: 0,
                      y: 12,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                      y: 8,
                    }}
                    transition={{
                      duration: 0.35,
                    }}
                  >
                    <div
                      className="typewriter-text"
                      aria-label={EMPTY_MESSAGE}
                    >
                      {EMPTY_MESSAGE.slice(0, typedCount)}
                    </div>

                    <p>
                      Pilih lauk favoritmu dari menu di sebelah kiri.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* DROP INDICATOR */}
              <AnimatePresence>
                {isOverPlate && (
                  <motion.div
                    className="drop-message"
                    initial={{
                      opacity: 0,
                      scale: 0.8,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.8,
                    }}
                  >
                    <Plus size={20} />
                    LEPASKAN DI SINI
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="plate-instruction">
              <Sparkles size={14} />
              Setiap potongan lauk bisa dikurangi langsung dari piring.
            </div>

            {/* RINCIAN LAUK */}
            <div className="selected-list">
              <div className="selected-list-heading">
                <span>ISI PIRINGMU</span>
                <span>{selectedCount} porsi</span>
              </div>

              {chosen.length > 0 ? (
                <div className="selected-items">
                  {chosen.map((dish) => (
                    <div
                      className="selected-item"
                      key={dish.id}
                    >
                      <div>
                        <span>{dish.name}</span>
                        <small>
                          {formatRupiah(dish.price)} ×{' '}
                          {quantities[dish.id]}
                        </small>
                      </div>

                      <div className="selected-item-quantity">
                        <button
                          onClick={() =>
                            decreaseDish(dish.id)
                          }
                        >
                          <Minus size={12} />
                        </button>

                        <b>{quantities[dish.id]}</b>

                        <button
                          onClick={() =>
                            increaseDish(dish.id)
                          }
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <strong>
                        {formatRupiah(
                          dish.price * quantities[dish.id]
                        )}
                      </strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-selection">
                  Belum ada lauk yang dipilih.
                </p>
              )}
            </div>

            {/* TOTAL PESANAN */}
            <div className="plate-total">
              <div>
                <span>TOTAL PESANANMU</span>
                <strong>{formatRupiah(total)}</strong>
                <small>Termasuk nasi putih Rp10.000</small>
              </div>

              <button onClick={addToBag}>
                Masukkan ke tas
                <ShoppingBag size={17} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================
          FAVORITES
      ====================================== */}
      <section className="favourites" id="favourites">
        <div className="favourite-heading">
          <div>
            <span className="section-kicker">
              DARI DAPUR NAMI
            </span>

            <h2>
              Yang paling <em>disuka.</em>
            </h2>
          </div>

          <p>
            Menu rumahan yang selalu punya
            <br />
            tempat di meja makan.
          </p>
        </div>

        <div className="favourite-grid">
          {sideDishes.slice(0, 3).map((dish, index) => (
            <motion.article
              className="favourite-card"
              key={dish.id}
              whileHover={{ y: -7 }}
              transition={{ duration: 0.3 }}
            >
              <div className="favourite-image">
                <img
                  src={dish.plateImage}
                  alt={dish.name}
                  className="favourite-food-image"
                />

                <span>
                  {index === 0
                    ? 'BEST SELLER'
                    : 'FAVORIT NAMI'}
                </span>
              </div>

              <div className="favourite-info">
                <span>
                  0{index + 1} / {dish.category.toUpperCase()}
                </span>

                <h3>{dish.name}.</h3>
                <p>{dish.description}</p>

                <div>
                  <strong>
                    {formatRupiah(dish.price)}
                  </strong>

                  <button
                    onClick={() => {
                      increaseDish(dish.id);
                      goToBuilder();
                    }}
                  >
                    Tambah menu
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* =====================================
          VISIT
      ====================================== */}
      <section className="visit" id="visit">
        <div className="visit-content">
          <span className="section-kicker">
            A LITTLE NOTE FROM NAMI
          </span>

          <h2>
            Rasa rumah,
            <br />
            <em>di setiap suapan.</em>
          </h2>

          <p>
            Terima kasih sudah menjadi bagian dari cerita Nami.
            Semoga setiap piring membawa kebahagiaan.
          </p>

          <div className="visit-details">
            <div>
              <MapPin size={18} />

              <span>
                <b>Lokasi Nami</b>
                <small>Alamat outlet akan ditambahkan</small>
              </span>
            </div>

            <div>
              <Clock3 size={18} />

              <span>
                <b>Jam operasional</b>
                <small>Setiap hari · 09.00 — 21.00</small>
              </span>
            </div>
          </div>
        </div>

        <div className="visit-photo">
          <div className="visit-quote">
            <span>GOOD FOOD</span>
            <strong>
              GOOD
              <br />
              MOOD.
            </strong>
            <small>MADE WITH LOVE ♡</small>
          </div>
        </div>
      </section>

      {/* =====================================
          FOOTER
      ====================================== */}
      <footer className="footer">
        <div className="footer-main">
          <a href="#home" className="brand footer-brand">
            <span className="brand-icon">n.</span>

            <span>
              NAMI<span className="brand-dot">.</span>
            </span>
          </a>

          <p>
            Nasi, lauk, dan cerita.
            <br />
            Dibuat dengan sepenuh hati.
          </p>

          <a
            href="#home"
            className="footer-top-link"
          >
            KEMBALI KE ATAS ↑
          </a>
        </div>

        <div className="footer-bottom">
          <span>© 2026 NAMI KITCHEN</span>
          <span>MADE WITH LOVE IN INDONESIA</span>
          <span>GOOD FOOD, GOOD MOOD.</span>
        </div>
      </footer>

      {/* =====================================
          NOTIFICATION
      ====================================== */}
      <AnimatePresence>
        {notice && (
          <motion.div
            className="toast"
            initial={{
              opacity: 0,
              y: 25,
              scale: 0.95,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 15,
              scale: 0.95,
            }}
          >
            <Check size={17} />
            {notice}
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================
          CART DRAWER
      ====================================== */}
      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.div
              className="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
            />

            <motion.aside
              className="cart-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{
                type: 'spring',
                stiffness: 180,
                damping: 25,
              }}
            >
              <div className="drawer-head">
                <div>
                  <span className="section-kicker">
                    NAMI KITCHEN
                  </span>

                  <h3>
                    Keranjang <em>kamu.</em>
                  </h3>

                  <p>{cartCount} pesanan</p>
                </div>

                <button
                  className="drawer-close"
                  onClick={() => setCartOpen(false)}
                  aria-label="Tutup keranjang"
                >
                  <X />
                </button>
              </div>

              {cart.length > 0 ? (
                <>
                  <div className="cart-items">
                    {cart.map((item) => {
                      const items = sideDishes.filter(
                        (dish) =>
                          item.quantities[dish.id] > 0
                      );

                      return (
                        <div
                          className="cart-item"
                          key={item.id}
                        >
                          <div className="cart-item-photo">
                            <img
                              src={items[0]?.plateImage || ''}
                              alt="Foto pesanan"
                            />
                          </div>

                          <div className="cart-item-content">
                            <h4>Nasi racik pilihanmu</h4>

                            <p>
                              {items
                                .map(
                                  (dish) =>
                                    `${dish.name} × ${item.quantities[dish.id]}`
                                )
                                .join(', ')}
                              {' + nasi putih'}
                            </p>

                            <strong>
                              {formatRupiah(
                                getDishPrice(item.quantities) *
                                  item.qty
                              )}
                            </strong>

                            <div className="qty-control">
                              <button
                                onClick={() =>
                                  updateCartQty(item.id, -1)
                                }
                              >
                                <Minus size={13} />
                              </button>

                              <span>{item.qty}</span>

                              <button
                                onClick={() =>
                                  updateCartQty(item.id, 1)
                                }
                              >
                                <Plus size={13} />
                              </button>

                              <button
                                className="delete-cart"
                                onClick={() =>
                                  updateCartQty(
                                    item.id,
                                    -item.qty
                                  )
                                }
                                aria-label="Hapus pesanan"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="cart-summary">
                    <div>
                      <span>Total sementara</span>
                      <strong>
                        {formatRupiah(cartTotal)}
                      </strong>
                    </div>

                    <button
                      className="checkout-button"
                      onClick={() => {
                        setCartOpen(false);
                        setNotice(
                          'Checkout akan diaktifkan setelah Supabase tersambung.'
                        );
                      }}
                    >
                      Lanjutkan pesanan
                      <ArrowRight size={17} />
                    </button>

                    <small>
                      Harga masih berupa estimasi sementara.
                    </small>
                  </div>
                </>
              ) : (
                <div className="empty-cart">
                  <ShoppingBag size={42} />

                  <h4>Tasmu masih kosong.</h4>
                  <p>Yuk, racik nasi dan lauk favoritmu.</p>

                  <button
                    onClick={() => {
                      setCartOpen(false);
                      goToBuilder();
                    }}
                  >
                    Mulai racik
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
