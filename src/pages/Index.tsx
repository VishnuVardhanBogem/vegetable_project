import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { ProductCard } from "@/components/ProductCard";
import { OrderForm, CartItem } from "@/components/OrderForm";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Apple, Carrot } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface Product {
  id: number;
  name: string;
  price_per_unit: number;
  category: string;
}

const Index = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [lastOrderIds, setLastOrderIds] = useState<number[]>([]);
  const [activeCategory, setActiveCategory] = useState<"Fruits" | "Vegetables">("Vegetables");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .order("name");

        if (error) throw error;
        setProducts(data || []);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => p.category === activeCategory);

  const handleAddToCart = (product: Product) => {
    const existingItem = cartItems.find(item => item.id === product.id);
    if (existingItem) {
      // Remove from cart if already added
      setCartItems(cartItems.filter(item => item.id !== product.id));
    } else {
      // Add to cart with quantity 1
      setCartItems([...cartItems, {
        id: product.id,
        name: product.name,
        pricePerUnit: Number(product.price_per_unit),
        quantity: 1
      }]);
    }
  };

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    setCartItems(cartItems.map(item => 
      item.id === productId ? { ...item, quantity } : item
    ));
  };

  const handleRemoveItem = (productId: number) => {
    setCartItems(cartItems.filter(item => item.id !== productId));
  };

  const handleOrderSuccess = (orderIds: number[]) => {
    setLastOrderIds(orderIds);
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <div className="page-container">
      <Header />
      
      <main className="content-wrapper">
        <div className="mb-8">
          <h1 className="section-title mb-2">Fresh Bulk Produce</h1>
          <p className="text-muted-foreground">Select your produce and place a bulk order for delivery.</p>
        </div>

        {lastOrderIds.length > 0 && (
          <div className="mb-6 p-4 bg-success/10 border border-success/20 rounded-xl animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-success">Orders Placed Successfully!</p>
                <p className="text-sm text-muted-foreground">
                  Your order references: {lastOrderIds.map(id => <span key={id} className="font-mono font-bold">#{id} </span>)}
                </p>
              </div>
              <Link to="/track">
                <Button variant="outline" size="sm">Track Order</Button>
              </Link>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Products Grid */}
          <div className="lg:col-span-2">
            {/* Category Tabs */}
            <div className="flex gap-2 mb-6">
              <Button
                variant={activeCategory === "Vegetables" ? "default" : "outline"}
                onClick={() => setActiveCategory("Vegetables")}
                className="flex items-center gap-2"
              >
                <Carrot className="w-4 h-4" />
                Vegetables
              </Button>
              <Button
                variant={activeCategory === "Fruits" ? "default" : "outline"}
                onClick={() => setActiveCategory("Fruits")}
                className="flex items-center gap-2"
              >
                <Apple className="w-4 h-4" />
                Fruits
              </Button>
            </div>

            <h2 className="text-lg font-display font-semibold mb-4">
              Available {activeCategory}
            </h2>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground bg-muted rounded-xl">
                No {activeCategory.toLowerCase()} available.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {filteredProducts.map((product, index) => (
                  <div 
                    key={product.id} 
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <ProductCard
                      name={product.name}
                      pricePerUnit={Number(product.price_per_unit)}
                      onAddToCart={() => handleAddToCart(product)}
                      isInCart={cartItems.some(item => item.id === product.id)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Order Form */}
          <div className="lg:col-span-1">
            <div className="card-fresh p-6 sticky top-24">
              <h2 className="text-lg font-display font-semibold mb-4">Place Your Order</h2>
              <OrderForm 
                cartItems={cartItems}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onOrderSuccess={handleOrderSuccess}
                onClearCart={handleClearCart}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
