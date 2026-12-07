 
import { fetchProductsStock } from "@/app/(universal)/action/products/fetchProductsStock";
import ProductLocationStockClient from "./ProductLocationStockClient";

export default async function ProductLocationStockPage() {
  const products = await fetchProductsStock();

  return (
    <ProductLocationStockClient products={products} />
  );
}