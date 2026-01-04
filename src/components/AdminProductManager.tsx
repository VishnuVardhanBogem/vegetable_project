import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Loader2 } from "lucide-react";

interface Product {
  id: number;
  name: string;
  price_per_unit: number;
  category: string;
}

interface AdminProductManagerProps {
  products: Product[];
  onProductsChange: () => void;
}

export const AdminProductManager = ({ products, onProductsChange }: AdminProductManagerProps) => {
  const [newProductName, setNewProductName] = useState("");
  const [newProductPrice, setNewProductPrice] = useState("");
  const [newProductCategory, setNewProductCategory] = useState<string>("Vegetables");
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedName = newProductName.trim();
    const price = parseFloat(newProductPrice);

    if (!trimmedName || trimmedName.length > 100) {
      toast.error("Please enter a valid product name (max 100 characters)");
      return;
    }

    if (isNaN(price) || price <= 0 || price > 100000) {
      toast.error("Please enter a valid price (1-100000)");
      return;
    }

    setIsAdding(true);

    try {
      const { error } = await supabase
        .from("products")
        .insert({
          name: trimmedName,
          price_per_unit: price,
          category: newProductCategory,
        });

      if (error) throw error;

      toast.success(`Product "${trimmedName}" added successfully`);
      setNewProductName("");
      setNewProductPrice("");
      onProductsChange();
    } catch (error) {
      console.error("Error adding product:", error);
      toast.error("Failed to add product");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteProduct = async (productId: number, productName: string) => {
    setDeletingId(productId);

    try {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", productId);

      if (error) throw error;

      toast.success(`Product "${productName}" deleted`);
      onProductsChange();
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  };

  const vegetables = products.filter(p => p.category === "Vegetables");
  const fruits = products.filter(p => p.category === "Fruits");

  return (
    <div className="space-y-6">
      {/* Add Product Form */}
      <div className="card-fresh p-6">
        <h3 className="text-lg font-display font-semibold mb-4">Add New Product</h3>
        <form onSubmit={handleAddProduct} className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[150px]">
            <Label htmlFor="productName">Product Name</Label>
            <Input
              id="productName"
              placeholder="e.g., Tomatoes"
              value={newProductName}
              onChange={(e) => setNewProductName(e.target.value)}
              maxLength={100}
              required
            />
          </div>
          <div className="w-32">
            <Label htmlFor="productPrice">Price (₹)</Label>
            <Input
              id="productPrice"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={newProductPrice}
              onChange={(e) => setNewProductPrice(e.target.value)}
              min={0.01}
              max={100000}
              required
            />
          </div>
          <div className="w-40">
            <Label htmlFor="productCategory">Category</Label>
            <Select value={newProductCategory} onValueChange={setNewProductCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Vegetables">Vegetables</SelectItem>
                <SelectItem value="Fruits">Fruits</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={isAdding}>
              {isAdding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* Products List */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Vegetables */}
        <div className="card-fresh p-6">
          <h3 className="text-lg font-display font-semibold mb-4 text-success">Vegetables ({vegetables.length})</h3>
          {vegetables.length === 0 ? (
            <p className="text-muted-foreground text-sm">No vegetables added yet.</p>
          ) : (
            <div className="space-y-2">
              {vegetables.map(product => (
                <div key={product.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">₹{Number(product.price_per_unit).toFixed(2)}/unit</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleDeleteProduct(product.id, product.name)}
                    disabled={deletingId === product.id}
                  >
                    {deletingId === product.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Fruits */}
        <div className="card-fresh p-6">
          <h3 className="text-lg font-display font-semibold mb-4 text-warning">Fruits ({fruits.length})</h3>
          {fruits.length === 0 ? (
            <p className="text-muted-foreground text-sm">No fruits added yet.</p>
          ) : (
            <div className="space-y-2">
              {fruits.map(product => (
                <div key={product.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">₹{Number(product.price_per_unit).toFixed(2)}/unit</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleDeleteProduct(product.id, product.name)}
                    disabled={deletingId === product.id}
                  >
                    {deletingId === product.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
