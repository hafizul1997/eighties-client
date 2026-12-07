
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Header from "@/components/layout/header";
import {
  useCart,
  type ModifierGroup,
} from "@/context/cart-context";

type Category = {
  _id: string;
  name: string;
  slug: string;
};

type MenuItem = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  category: Category;
  image?: string;
  price: number;
  isAvailable: boolean;
};

type CustomerMenuResponse = {
  success: boolean;
  results: number;
  data: {
    menuItems: MenuItem[];
  };
};

type MenuItemDetails = MenuItem & {
  modifierGroups: ModifierGroup[];
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const CURRENT_YEAR = 2026;


import HeroSection, {
  type HeroFood,
} from "@/components/home/HeroSection";


const heroFoods: HeroFood[] = [
  {
    name: "Burger",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600",
    description: "Juicy & delicious",
  },
  {
    name: "French Fries",
    image:
      "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600",
    description: "Golden & crispy",
  },
  {
    name: "Pasta",
    image:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600",
    description: "Freshly prepared",
  },
  {
    name: "Pizza",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600",
    description: "Fresh from the oven",
  },
  {
    name: "Chicken",
    image:
      "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600",
    description: "Crispy & tasty",
  },
  {
    name: "BBQ",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=600",
    description: "Grilled favourites",
  },
];



export default function Home() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [heroDisplayMode, setHeroDisplayMode] = useState<
    "image" | "icon"
  >("image");

  const [failedHeroImages, setFailedHeroImages] = useState<string[]>([]);

  const [cartOpen, setCartOpen] = useState(false);
  const [modifierItem, setModifierItem] =
    useState<MenuItemDetails | null>(null);
  const [modifierSelections, setModifierSelections] =
    useState<Record<string, string[]>>({});
  const [modifierError, setModifierError] = useState("");
  const [addingItem, setAddingItem] = useState(false);

  const {
    cart,
    cartCount,
    cartSubtotal,
    addConfiguredItem,
    updateQuantity,
    removeItem,
  } = useCart();

  // Load customer menu
  useEffect(() => {
    const controller = new AbortController();

    const loadMenu = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/customer-menu`,
          {
            method: "GET",
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          }
        );

        const result =
          (await response.json()) as CustomerMenuResponse;

        if (!response.ok || !result.success) {
          throw new Error("Unable to load the menu.");
        }

        setMenuItems(result.data.menuItems || []);
      } catch (err) {
        if (
          err instanceof Error &&
          err.name === "AbortError"
        ) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadMenu();

    return () => controller.abort();
  }, []);

  // Categories
  const categories = useMemo(() => {
    const uniqueCategories = new Map<string, Category>();

    menuItems.forEach((item) => {
      if (item.category?._id) {
        uniqueCategories.set(item.category._id, item.category);
      }
    });

    return Array.from(uniqueCategories.values());
  }, [menuItems]);

  // Filter menu items
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" ||
        item.category?._id === selectedCategory;

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        item.name.toLowerCase().includes(searchText) ||
        (item.description?.toLowerCase().includes(searchText) ?? false);

      return matchesCategory && matchesSearch;
    });
  }, [menuItems, selectedCategory, search]);

  // Add item to cart
  const handleAddToCart = async (item: MenuItem) => {
    if (!item.isAvailable || addingItem) return;

    try {
      setAddingItem(true);
      setModifierError("");

      const response = await fetch(
        `${API_URL}/api/customer-menu/${item._id}/details`,
        {
          headers: {
            Accept: "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Could not load item options."
        );
      }

      const details = result.data as MenuItemDetails;
      const groups = details.modifierGroups || [];

      if (groups.length === 0) {
        addConfiguredItem(details, {});
      } else {
        setModifierItem(details);
        setModifierSelections({});
        setModifierError("");
      }
    } catch (err) {
      setModifierError(
        err instanceof Error
          ? err.message
          : "Could not add this item."
      );
    } finally {
      setAddingItem(false);
    }
  };

  // Validate modifier selections and add item
  const validateAndAddConfiguredItem = () => {
    if (!modifierItem) return;

    for (const { group, modifiers } of modifierItem.modifierGroups) {
      const selected = modifierSelections[group._id] || [];

      const availableSelected = selected.filter((id) =>
        modifiers.some(
          (modifier) =>
            modifier._id === id && modifier.isAvailable
        )
      );

      const minimum = Math.max(
        group.minSelection,
        group.isRequired ? 1 : 0
      );

      if (availableSelected.length < minimum) {
        setModifierError(
          `${group.name}: please select at least ${minimum}.`
        );
        return;
      }

      if (availableSelected.length > group.maxSelection) {
        setModifierError(
          `${group.name}: select no more than ${group.maxSelection}.`
        );
        return;
      }
    }

    addConfiguredItem(modifierItem, modifierSelections);

    setModifierItem(null);
    setModifierSelections({});
    setModifierError("");
  };

  // Calculate customized item price
  const customizedPrice = modifierItem
    ? modifierItem.price +
      modifierItem.modifierGroups.reduce(
        (sum, entry) =>
          sum +
          (modifierSelections[entry.group._id] || []).reduce(
            (inner, id) => {
              const modifier = entry.modifiers.find(
                (item) =>
                  item._id === id && item.isAvailable
              );

              return inner + (modifier?.priceAdjustment || 0);
            },
            0
          ),
        0
      )
    : 0;

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#faf9f6] text-slate-900">
      {/* Navigation */}
      {/* Navigation */}
<Header
  cartCount={cartCount}
  onCartClick={() => setCartOpen(true)}
/>

     
     {/* Hero Section */}
<HeroSection foods={heroFoods} />

      {/* Menu Section */}
      <section
        id="menu"
        className="mx-auto max-w-7xl px-4 py-14 pb-28 sm:px-6 sm:py-16 sm:pb-16 lg:px-8"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-600">
              Freshly prepared
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Explore Our Menu
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Find something delicious for your next meal.
            </p>
          </div>

          <div className="w-full sm:max-w-xs">
            <label htmlFor="menu-search" className="sr-only">
              Search menu
            </label>

            <input
              id="menu-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your favourite food..."
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-500/10"
            />
          </div>
        </div>

        {modifierError && !modifierItem && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {modifierError}
          </p>
        )}

        {/* Categories */}
        {!loading && !error && categories.length > 0 && (
          <div className="-mx-4 mt-8 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
            <div className="flex w-max gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  selectedCategory === "all"
                    ? "bg-slate-950 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600"
                }`}
              >
                All Items
              </button>

              {categories.map((category) => (
                <button
                  key={category._id}
                  type="button"
                  onClick={() => setSelectedCategory(category._id)}
                  className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                    selectedCategory === category._id
                      ? "bg-slate-950 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600"
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-2 gap-4 py-10 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl bg-white"
              >
                <div className="aspect-4/3 bg-slate-200" />

                <div className="space-y-3 p-4">
                  <div className="h-4 w-3/4 rounded bg-slate-200" />
                  <div className="h-3 w-full rounded bg-slate-100" />
                  <div className="h-4 w-1/3 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 px-5 py-10 text-center">
            <p className="font-semibold text-red-700">
              Unable to load the menu
            </p>

            <p className="mt-2 text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Menu Items */}
        {!loading && !error && (
          <>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-600">
                {filteredItems.length}{" "}
                {filteredItems.length === 1 ? "item" : "items"} found
              </p>

              {/* Grid / List View Toggle */}
              <div
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
                role="group"
                aria-label="Choose menu layout"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Show menu in grid view"
                  aria-pressed={viewMode === "grid"}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg transition ${
                    viewMode === "grid"
                      ? "bg-slate-950 text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect x="3.5" y="3.5" width="7" height="7" rx="1.2" />
                    <rect x="13.5" y="3.5" width="7" height="7" rx="1.2" />
                    <rect x="3.5" y="13.5" width="7" height="7" rx="1.2" />
                    <rect x="13.5" y="13.5" width="7" height="7" rx="1.2" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="Show menu in list view"
                  aria-pressed={viewMode === "list"}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg transition ${
                    viewMode === "list"
                      ? "bg-slate-950 text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  >
                    <path d="M9 5h11M9 12h11M9 19h11" />
                    <circle cx="4.5" cy="5" r="0.8" fill="currentColor" stroke="none" />
                    <circle cx="4.5" cy="12" r="0.8" fill="currentColor" stroke="none" />
                    <circle cx="4.5" cy="19" r="0.8" fill="currentColor" stroke="none" />
                  </svg>
                </button>
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="py-20 text-center">
                <div className="text-5xl" aria-hidden="true">
                  🍽️
                </div>

                <h3 className="mt-4 text-lg font-bold">
                  No menu items found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Try another category or search term.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("all");
                  }}
                  className="mt-5 text-sm font-bold text-orange-600 hover:text-orange-700"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === "grid"
                    ? "mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
                    : "mt-5 flex flex-col gap-3"
                }
              >
                {filteredItems.map((item) => (
                  <article
                    key={item._id}
                    className={`group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:shadow-xl ${
                      viewMode === "grid"
                        ? "hover:-translate-y-1"
                        : "flex items-stretch gap-0"
                    }`}
                  >
                    <div
                      className={`relative shrink-0 overflow-hidden bg-slate-100 ${
                        viewMode === "grid"
                          ? "aspect-4/3"
                          : "h-32 w-32 sm:h-40 sm:w-44"
                      }`}
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes={
                            viewMode === "grid"
                              ? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                              : "(max-width: 640px) 128px, 176px"
                          }
                          unoptimized
                          className={`object-cover transition duration-500 group-hover:scale-105 ${
                            !item.isAvailable ? "grayscale" : ""
                          }`}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-linear-to-br from-orange-100 to-amber-50 text-5xl">
                          🍽️
                        </div>
                      )}

                      {!item.isAvailable && (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35">
                          <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-800 sm:text-xs">
                            Currently unavailable
                          </span>
                        </div>
                      )}

                      {item.category?.name && (
                        <span className="absolute left-2 top-2 max-w-[85%] truncate rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-slate-700 shadow-sm sm:left-3 sm:top-3 sm:text-xs">
                          {item.category.name}
                        </span>
                      )}
                    </div>

                    <div
                      className={`min-w-0 flex-1 p-3 sm:p-4 ${
                        viewMode === "list"
                          ? "flex flex-col justify-center"
                          : ""
                      }`}
                    >
                      <h3 className="line-clamp-1 text-sm font-bold text-slate-900 sm:text-base">
                        {item.name}
                      </h3>

                      <p
                        className={`mt-1.5 text-[11px] leading-5 text-slate-500 sm:text-xs ${
                          viewMode === "grid"
                            ? "line-clamp-2 min-h-9"
                            : "line-clamp-2"
                        }`}
                      >
                        {item.description || "Freshly prepared for you."}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <p className="text-sm font-black text-slate-950 sm:text-base">
                          AED {item.price.toFixed(2)}
                        </p>

                        <span
                          className={`text-[10px] font-semibold sm:text-xs ${
                            item.isAvailable
                              ? "text-green-600"
                              : "text-slate-400"
                          }`}
                        >
                          {item.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!item.isAvailable || addingItem}
                        onClick={() => void handleAddToCart(item)}
                        className="mt-3 w-full rounded-xl bg-orange-500 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-300 sm:text-sm"
                      >
                        {item.isAvailable ? "＋ Add to Cart" : "Unavailable"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* Quick modifier selection */}
      {modifierItem && (
        <div className="fixed inset-0 z-70 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
                  Customize your item
                </p>

                <h2 className="mt-1 text-xl font-black">
                  {modifierItem.name}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Choose any extras you like. Required options are marked.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setModifierItem(null);
                  setModifierError("");
                  setModifierSelections({});
                }}
                className="rounded-full bg-slate-100 px-3 py-2 text-sm font-bold"
                aria-label="Close options"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {modifierItem.modifierGroups.map(
                ({ group, modifiers }) => {
                  const selected = modifierSelections[group._id] || [];

                  return (
                    <section
                      key={group._id}
                      className="border-b border-slate-100 pb-4 last:border-0"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-bold">{group.name}</h3>

                        <span className="text-[11px] text-slate-500">
                          {group.isRequired || group.minSelection > 0
                            ? `Required · Min ${Math.max(
                                group.minSelection,
                                group.isRequired ? 1 : 0
                              )}`
                            : "Optional"}
                        </span>
                      </div>

                      {group.description && (
                        <p className="mt-1 text-xs text-slate-500">
                          {group.description}
                        </p>
                      )}

                      <div className="mt-3 space-y-2">
                        {modifiers
                          .filter((modifier) => modifier.isAvailable)
                          .map((modifier) => {
                            const checked = selected.includes(modifier._id);

                            return (
                              <label
                                key={modifier._id}
                                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 hover:border-orange-300"
                              >
                                <span className="flex min-w-0 items-center gap-3">
                                  <input
                                    type={
                                      group.selectionType === "single"
                                        ? "radio"
                                        : "checkbox"
                                    }
                                    name={`modifier-${group._id}`}
                                    checked={checked}
                                    onChange={() =>
                                      setModifierSelections((previous) => {
                                        const current =
                                          previous[group._id] || [];

                                        if (group.selectionType === "single") {
                                          return {
                                            ...previous,
                                            [group._id]: checked
                                              ? []
                                              : [modifier._id],
                                          };
                                        }

                                        if (checked) {
                                          return {
                                            ...previous,
                                            [group._id]: current.filter(
                                              (id) => id !== modifier._id
                                            ),
                                          };
                                        }

                                        if (
                                          current.length >= group.maxSelection
                                        ) {
                                          return previous;
                                        }

                                        return {
                                          ...previous,
                                          [group._id]: [
                                            ...current,
                                            modifier._id,
                                          ],
                                        };
                                      })
                                    }
                                    className="h-4 w-4 accent-orange-500"
                                  />

                                  <span className="text-sm font-medium">
                                    {modifier.name}
                                  </span>
                                </span>

                                <span className="shrink-0 text-xs font-semibold text-slate-600">
                                  {modifier.priceAdjustment > 0
                                    ? `+ AED ${modifier.priceAdjustment.toFixed(2)}`
                                    : "Free"}
                                </span>
                              </label>
                            );
                          })}
                      </div>
                    </section>
                  );
                }
              )}
            </div>

            {modifierError && (
              <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {modifierError}
              </p>
            )}

            <button
              type="button"
              onClick={validateAndAddConfiguredItem}
              className="mt-5 w-full rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white hover:bg-orange-600"
            >
              Add to Cart · AED {customizedPrice.toFixed(2)}
            </button>
          </div>
        </div>
      )}

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-80 flex justify-end bg-black/60">
          <button
            type="button"
            className="absolute inset-0 cursor-default"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart overlay"
          />

          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-xl font-black">Your Cart</h2>

                <p className="text-xs text-slate-500">
                  {cartCount} {cartCount === 1 ? "item" : "items"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-full bg-slate-100 px-3 py-2 text-sm font-bold"
                aria-label="Close cart"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="text-5xl">🛒</div>

                  <h3 className="mt-4 font-bold">
                    Your cart is empty
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Add something delicious from our menu.
                  </p>

                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="mt-5 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-white"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((line) => (
                    <article
                      key={line.key}
                      className="flex gap-3 border-b border-slate-100 pb-4"
                    >
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-orange-50">
                        {line.image ? (
                          <Image
                            src={line.image}
                            alt={line.name}
                            width={64}
                            height={64}
                            unoptimized
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-2xl">🍽️</span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold">{line.name}</h3>

                        {line.modifierNames.length > 0 && (
                          <p className="mt-1 text-xs text-slate-500">
                            {line.modifierNames.join(", ")}
                          </p>
                        )}

                        <p className="mt-1 text-sm font-bold">
                          AED {(line.unitPrice * line.quantity).toFixed(2)}
                        </p>

                        <div className="mt-2 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => updateQuantity(line.key, -1)}
                            className="h-8 w-8 rounded-full border border-slate-200 font-bold"
                            aria-label={`Decrease ${line.name} quantity`}
                          >
                            −
                          </button>

                          <span className="min-w-4 text-center text-sm font-bold">
                            {line.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() => updateQuantity(line.key, 1)}
                            className="h-8 w-8 rounded-full border border-slate-200 font-bold"
                            aria-label={`Increase ${line.name} quantity`}
                          >
                            +
                          </button>

                          <button
                            type="button"
                            onClick={() => removeItem(line.key)}
                            className="ml-auto text-xs font-semibold text-red-600"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-slate-100 p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>

                  <strong className="text-lg">
                    AED {cartSubtotal.toFixed(2)}
                  </strong>
                </div>

                <p className="mt-1 text-[11px] text-slate-400">
                  Delivery charges and payment are calculated at checkout.
                </p>

                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="mt-4 flex w-full items-center justify-center rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600"
                >
                  Continue to Checkout →
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Mobile sticky cart bar */}
      {cartCount > 0 && !cartOpen && !modifierItem && (
        <div className="fixed inset-x-0 bottom-0 z-50 p-3 sm:hidden">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-slate-950 px-5 py-4 text-left text-white shadow-2xl"
          >
            <span className="text-sm font-bold">
              {cartCount} {cartCount === 1 ? "Item" : "Items"} · View Cart
            </span>

            <span className="text-sm font-black">
              AED {cartSubtotal.toFixed(2)} →
            </span>
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-[#171717] px-4 py-10 text-white sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <div className="flex flex-col items-center sm:items-start">
            <Image
              src="/images/bobasnacks-logo.webp"
              alt="Boba Snacks"
              width={150}
              height={56}
              className="h-11 w-auto object-contain"
            />

            <p className="mt-2 text-xs font-semibold tracking-wider text-amber-300">
              Live the Good Time.
            </p>
          </div>

          <p className="text-xs text-slate-400">
            © {CURRENT_YEAR} Boba Snacks. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
