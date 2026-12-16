import React from "react";
import { Box } from "@mui/material";
import ProductCard from "./ProductCard";
import { ProductSkeletonGrid } from "./LoadingSkeleton";
import EmptyState from "./EmptyState";
import { PackageOpen, SearchX } from "lucide-react";

export default function ProductGrid({
  products = [],
  loading = false,
  gridView = true,
  cart = [],
  onAdd,
  searchQuery = "",
  onClearSearch,
}) {
  if (loading) {
    return <ProductSkeletonGrid count={8} gridView={gridView} />;
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={searchQuery ? SearchX : PackageOpen}
        title={searchQuery ? "No matching products found" : "No active products available"}
        description={
          searchQuery
            ? `We couldn't find any products matching "${searchQuery}". Try checking for spelling errors or searching another keyword.`
            : "There are currently no active products in this catalog or category. Please check your inventory and price list settings."
        }
        actionLabel={searchQuery ? "Clear Search" : undefined}
        onAction={searchQuery ? onClearSearch : undefined}
      />
    );
  }

  const cartQtyMap = {};
  cart.forEach((item) => {
    cartQtyMap[item.id] = (cartQtyMap[item.id] || 0) + item.qty;
  });

  return (
    <Box
      sx={{
        width: "100%",
        display: gridView ? "grid" : "flex",
        flexDirection: gridView ? undefined : "column",
        gridTemplateColumns: gridView
          ? {
              xs: "repeat(auto-fill, minmax(150px, 1fr))",
              sm: "repeat(auto-fill, minmax(170px, 1fr))",
              md: "repeat(auto-fill, minmax(185px, 1fr))",
            }
          : undefined,
        gap: 1.5,
        alignContent: "start",
        pb: 2,
      }}
    >
      {products.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          onAdd={onAdd}
          gridView={gridView}
          cartQty={cartQtyMap[p.id] || 0}
        />
      ))}
    </Box>
  );
}
