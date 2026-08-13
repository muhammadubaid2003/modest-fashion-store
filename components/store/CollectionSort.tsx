'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';

export default function CollectionSort({ currentSort }: { currentSort: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', e.target.value);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2 w-full md:w-auto">
      <span className="text-xs font-semibold uppercase text-[#8C8275] whitespace-nowrap">Sort By:</span>
      <select
        value={currentSort}
        onChange={handleChange}
        className="py-1.5 px-3 bg-white border border-[#EFECE6] text-xs font-semibold text-[#1A1918] focus:outline-none"
      >
        <option value="newest">Newest Arrivals</option>
        <option value="featured">Featured First</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
      </select>
    </div>
  );
}
