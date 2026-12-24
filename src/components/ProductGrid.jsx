import ProductCard from "./ProductCard.jsx";

export default function ProductGrid({ products, className = "" }) {
  return (
    <div className={`product-grid ${className}`.trim()}>
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} index={index} />
      ))}
    </div>
  );
}
