import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { Search, Package, Loader2, CheckCircle2, Clock } from "lucide-react";

interface OrderStatus {
  id: number;
  buyer_name: string;
  product_name: string;
  quantity: number;
  order_status: string;
}

export const OrderStatusChecker = () => {
  const [orderRef, setOrderRef] = useState("");
  const [orderStatus, setOrderStatus] = useState<OrderStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const orderId = parseInt(orderRef.trim());
    if (!orderId || orderId < 1) {
      setNotFound(true);
      setOrderStatus(null);
      return;
    }

    setIsLoading(true);
    setNotFound(false);

    try {
      const { data, error } = await supabase
        .from("orders")
        .select("id, buyer_name, product_name, quantity, order_status")
        .eq("id", orderId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setOrderStatus(data);
        setNotFound(false);
      } else {
        setOrderStatus(null);
        setNotFound(true);
      }
    } catch (error) {
      console.error("Error checking order:", error);
      setNotFound(true);
      setOrderStatus(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCheck} className="flex gap-3">
        <div className="flex-1">
          <Label htmlFor="orderRef" className="sr-only">Order Reference</Label>
          <Input
            id="orderRef"
            type="number"
            placeholder="Enter order reference number"
            value={orderRef}
            onChange={(e) => setOrderRef(e.target.value)}
            min={1}
          />
        </div>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
        </Button>
      </form>

      {notFound && (
        <div className="p-6 bg-muted rounded-xl text-center">
          <Package className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">No order found with that reference number.</p>
        </div>
      )}

      {orderStatus && (
        <div className="p-6 bg-card border border-border rounded-xl animate-fade-in">
          <div className="flex items-center gap-4 mb-4">
            {orderStatus.order_status === "Delivered" ? (
              <div className="w-14 h-14 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-success" />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-full bg-warning/10 flex items-center justify-center">
                <Clock className="w-7 h-7 text-warning" />
              </div>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Order #{orderStatus.id}</p>
              <p className={`text-xl font-display font-bold ${
                orderStatus.order_status === "Delivered" ? "text-success" : "text-warning"
              }`}>
                {orderStatus.order_status}
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Customer</p>
              <p className="font-medium">{orderStatus.buyer_name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Product</p>
              <p className="font-medium">{orderStatus.product_name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Quantity</p>
              <p className="font-medium">{orderStatus.quantity} units</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
