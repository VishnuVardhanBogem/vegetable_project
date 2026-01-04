import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { AdminProductManager } from "@/components/AdminProductManager";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Loader2, CheckCircle, Clock, Package, RefreshCw, ShoppingBag } from "lucide-react";

interface Order {
  id: number;
  buyer_name: string;
  product_name: string;
  quantity: number;
  delivery_address: string;
  order_status: string;
  created_at: string;
}

interface Product {
  id: number;
  name: string;
  price_per_unit: number;
  category: string;
}

const Admin = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [ordersRes, productsRes] = await Promise.all([
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("products").select("*").order("name")
      ]);

      if (ordersRes.error) throw ordersRes.error;
      if (productsRes.error) throw productsRes.error;
      
      setOrders(ordersRes.data || []);
      setProducts(productsRes.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase.from("products").select("*").order("name");
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleMarkDelivered = async (orderId: number) => {
    setUpdatingId(orderId);
    try {
      const { error } = await supabase
        .from("orders")
        .update({ order_status: "Delivered" })
        .eq("id", orderId)
        .eq("order_status", "Pending");

      if (error) throw error;

      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, order_status: "Delivered" } : order
      ));
      toast.success(`Order #${orderId} marked as delivered`);
    } catch (error) {
      console.error("Error updating order:", error);
      toast.error("Failed to update order status");
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = orders.filter(o => o.order_status === "Pending").length;
  const deliveredCount = orders.filter(o => o.order_status === "Delivered").length;

  return (
    <div className="page-container">
      <Header />
      
      <main className="content-wrapper">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="section-title mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage orders and products.</p>
          </div>
          <Button variant="outline" onClick={fetchData} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="products" className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              Products
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="space-y-6">
            {/* Stats */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="card-fresh p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <Package className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-2xl font-display font-bold">{orders.length}</p>
                    <p className="text-sm text-muted-foreground">Total Orders</p>
                  </div>
                </div>
              </div>
              <div className="card-fresh p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-warning" />
                  </div>
                  <div>
                    <p className="text-2xl font-display font-bold">{pendingCount}</p>
                    <p className="text-sm text-muted-foreground">Pending</p>
                  </div>
                </div>
              </div>
              <div className="card-fresh p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <p className="text-2xl font-display font-bold">{deliveredCount}</p>
                    <p className="text-sm text-muted-foreground">Delivered</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Orders Table */}
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : orders.length === 0 ? (
              <div className="card-fresh p-12 text-center">
                <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No orders yet.</p>
              </div>
            ) : (
              <div className="card-fresh overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        <th className="text-left py-4 px-4 font-medium text-muted-foreground text-sm">Order #</th>
                        <th className="text-left py-4 px-4 font-medium text-muted-foreground text-sm">Customer</th>
                        <th className="text-left py-4 px-4 font-medium text-muted-foreground text-sm">Product</th>
                        <th className="text-left py-4 px-4 font-medium text-muted-foreground text-sm">Qty</th>
                        <th className="text-left py-4 px-4 font-medium text-muted-foreground text-sm">Address</th>
                        <th className="text-left py-4 px-4 font-medium text-muted-foreground text-sm">Status</th>
                        <th className="text-left py-4 px-4 font-medium text-muted-foreground text-sm">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order, index) => (
                        <tr 
                          key={order.id} 
                          className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors animate-fade-in"
                          style={{ animationDelay: `${index * 30}ms` }}
                        >
                          <td className="py-4 px-4">
                            <span className="font-mono font-medium">#{order.id}</span>
                          </td>
                          <td className="py-4 px-4 font-medium">{order.buyer_name}</td>
                          <td className="py-4 px-4">{order.product_name}</td>
                          <td className="py-4 px-4">{order.quantity}</td>
                          <td className="py-4 px-4 max-w-[200px] truncate text-sm text-muted-foreground">
                            {order.delivery_address}
                          </td>
                          <td className="py-4 px-4">
                            <Badge 
                              variant={order.order_status === "Delivered" ? "default" : "secondary"}
                              className={
                                order.order_status === "Delivered" 
                                  ? "bg-success text-success-foreground" 
                                  : "bg-warning/10 text-warning border-warning/20"
                              }
                            >
                              {order.order_status}
                            </Badge>
                          </td>
                          <td className="py-4 px-4">
                            {order.order_status === "Pending" && (
                              <Button
                                size="sm"
                                onClick={() => handleMarkDelivered(order.id)}
                                disabled={updatingId === order.id}
                              >
                                {updatingId === order.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Deliver
                                  </>
                                )}
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="products">
            <AdminProductManager products={products} onProductsChange={fetchProducts} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
