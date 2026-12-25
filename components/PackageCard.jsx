"use client";
import Link from "next/link";
import { motion } from "motion/react";

export default function PackageCard({ item }) {
  return (
    <motion.div whileHover={{ y: -6 }} className="card h-full bg-base-200 shadow">
      <img src={item.image} alt={item.name} className="h-48 w-full rounded-t-box object-cover" />
      <div className="card-body">
        <span className="badge badge-secondary">{item.categoryName}</span>
        <h2 className="card-title line-clamp-1">{item.name}</h2>
        <p className="line-clamp-2">{item.description}</p>
        <p className="font-semibold text-primary">{item.pricePerPerson} BDT per person</p>
        <p className="text-sm">Minimum {item.minGuests} guests</p>
        <Link href={`/packages/${item._id}`} className="btn btn-primary mt-2">View Details</Link>
      </div>
    </motion.div>
  );
}