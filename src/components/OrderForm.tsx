import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ShoppingCart, Loader2, X, Minus, Plus } from "lucide-react";

export interface CartItem {
  id: number;
  name: string;
  pricePerUnit: number;
  quantity: number;
}

interface OrderFormProps {
  cartItems: CartItem[];
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onOrderSuccess: (orderIds: number[]) => void;
  onClearCart: () => void;
}

export const OrderForm = ({ 
  cartItems, 
  onUpdateQuantity, 
  onRemoveItem, 
  onOrderSuccess,
  onClearCart 
}: OrderFormProps) => {
  const [buyerName, setBuyerName] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (cartItems.length === 0) {
      toast.error("Please add products to your cart first");
      return;
    }

    const trimmedName = buyerName.trim();
    const trimmedAddress = deliveryAddress.trim();

    if (!trimmedName || trimmedName.length > 100) {
      toast.error("Please enter a valid name (max 100 characters)");
      return;
    }

    if (!trimmedAddress || trimmedAddress.length > 500) {
      toast.error("Please enter a valid delivery address (max 500 characters)");
      return;
    }

    // Validate all quantities
    for (const item of cartItems) {
      if (item.quantity < 1 || item.quantity > 10000) {
        toast.error(`Invalid quantity for ${item.name} (1-10000)`);
        return;
      }
    }

    setIsSubmitting(true);

    try {
      // Create orders for each cart item
      const orderPromises = cartItems.map(item => 
        supabase
          .from("orders")
          .insert({
            buyer_name: trimmedName,
            product_name: item.name,
            quantity: item.quantity,
            delivery_address: trimmedAddress,
            order_status: "Pending",
          })
          .select("id")
          .single()
      );

      const results = await Promise.all(orderPromises);
      
      const errors = results.filter(r => r.error);
      if (errors.length > 0) {
        throw new Error("Some orders failed to place");
      }

      const orderIds = results.map(r => r.data!.id);
      
      toast.success(`${orderIds.length} order(s) placed successfully!`);
      onOrderSuccess(orderIds);
      
      // Reset form
      setBuyerName("");
      setDeliveryAddress("");
      onClearCart();
    } catch (error) {
      console.error("Error placing orders:", error);
      toast.error("Failed to place orders. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalPrice = cartItems.reduce((sum, item) => sum + (item.pricePerUnit * item.quantity), 0);

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="buyerName">Your Name</Label>
        <Input
          id="buyerName"
          placeholder="Enter your full name"
          value={buyerName}
          onChange={(e) => setBuyerName(e.target.value)}
          required
          maxLength={100}
        />
      </div>

      <div className="space-y-2">
        <Label>Cart Items ({cartItems.length})</Label>
        {cartItems.length === 0 ? (
          <div className="p-4 bg-muted rounded-lg text-center text-sm text-muted-foreground">
            No items in cart. Add products from the list.
          </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {cartItems.map(item => (
              <div key={item.id} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-muted-foreground">₹{item.pricePerUnit.toFixed(2)}/unit</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => onUpdateQuantity(item.id, parseInt(e.target.value) || 1)}
                    className="w-16 h-7 text-center text-sm"
                    min={1}
                    max={10000}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onUpdateQuantity(item.id, Math.min(10000, item.quantity + 1))}
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-destructive hover:text-destructive"
                  onClick={() => onRemoveItem(item.id)}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Delivery Address</Label>
        <Textarea
          id="address"
          placeholder="Enter your delivery address"
          value={deliveryAddress}
          onChange={(e) => setDeliveryAddress(e.target.value)}
          required
          maxLength={500}
          rows={3}
        />
      </div>

      {cartItems.length > 0 && (
        <div className="p-4 bg-secondary rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Estimated Total:</span>
            <span className="text-xl font-display font-bold text-primary">₹{totalPrice.toFixed(2)}</span>
          </div>
        </div>
      )}

      <Button 
        type="submit" 
        className="w-full" 
        disabled={cartItems.length === 0 || isSubmitting}
        size="lg"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Placing Orders...
          </>
        ) : (
          <>
            <ShoppingCart className="mr-2 h-4 w-4" />
            Place Order ({cartItems.length} items)
          </>
        )}
      </Button>
    </form>
  );
};
