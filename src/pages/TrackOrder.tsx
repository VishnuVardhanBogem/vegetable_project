import { Header } from "@/components/Header";
import { OrderStatusChecker } from "@/components/OrderStatusChecker";
import { Package } from "lucide-react";

const TrackOrder = () => {
  return (
    <div className="page-container">
      <Header />
      
      <main className="content-wrapper">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-primary" />
            </div>
            <h1 className="section-title mb-2">Track Your Order</h1>
            <p className="text-muted-foreground">
              Enter your order reference number to check the current status.
            </p>
          </div>

          <div className="card-fresh p-6">
            <OrderStatusChecker />
          </div>
        </div>
      </main>
    </div>
  );
};

export default TrackOrder;
