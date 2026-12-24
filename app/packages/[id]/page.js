"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { serverFetch } from "@/lib/api";

   function PackageDetails() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    serverFetch(`/packages/${id}`).then(setItem).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="p-16 text-center">{error}</p>;
  if (!item) return <div className="flex justify-center p-16"><span className="loading loading-spinner loading-lg" /></div>;

  return (
    <main className="mx-auto max-w-5xl p-4">
      <img src={item.image} alt={item.name} className="h-72 w-full rounded-box object-cover" />
      <span className="badge badge-secondary mt-4">{item.categoryName}</span>
      <h1 className="text-3xl font-bold">{item.name}</h1>
      <p className="my-2">{item.description}</p>
      <p className="text-xl font-semibold text-primary">{item.pricePerPerson} BDT per person</p>
      <p>Minimum {item.minGuests} guests</p>
      {item.additionalInfo && <p className="mt-2">{item.additionalInfo}</p>}

      <h2 className="mb-3 mt-6 text-2xl font-bold">Included menu</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {item.menuItems.map((food) => (
          <div key={food.id} className="card bg-base-200">
            {food.image && <img src={food.image} alt={food.name} className="h-40 w-full rounded-t-box object-cover" />}
            <div className="card-body">
              <h3 className="card-title">{food.name}</h3>
              <span className="badge badge-outline">{food.category}</span>
              <p>{food.description}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-6 text-xl font-bold">Offered by</h2>
      <p>{item.manager?.businessName || item.manager?.name}</p>
      <p>{item.manager?.email}</p>

      <Link href={`/packages/${id}/book`} className="btn btn-primary mt-4">Book This Package</Link>
    </main>
  );
}
export default function PackageDetailsPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-16"><span className="loading loading-spinner loading-lg" /></div>}>
      <PackageDetails />
    </Suspense>
  );
}