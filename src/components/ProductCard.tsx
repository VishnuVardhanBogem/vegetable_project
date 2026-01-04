import { Leaf, Apple, Carrot, Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  name: string;
  pricePerUnit: number;
  onAddToCart: () => void;
  isInCart: boolean;
}

const getProductIcon = (name: string) => {
  const lowercaseName = name.toLowerCase();
  if (lowercaseName.includes('apple') || lowercaseName.includes('orange') || lowercaseName.includes('banana') || lowercaseName.includes('strawberr') || lowercaseName.includes('mango') || lowercaseName.includes('grape')) {
    return Apple;
  }
  if (lowercaseName.includes('carrot') || lowercaseName.includes('potato') || lowercaseName.includes('onion') || lowercaseName.includes('tomato') || lowercaseName.includes('cabbage')) {
    return Carrot;
  }
  return Leaf;
};

export const ProductCard = ({ name, pricePerUnit, onAddToCart, isInCart }: ProductCardProps) => {
  const Icon = getProductIcon(name);

  return (
    <div className={`
      w-full p-4 rounded-xl border-2 transition-all duration-200
      ${isInCart 
        ? 'border-primary bg-primary/5 shadow-md' 
        : 'border-border bg-card hover:border-primary/50 hover:shadow-sm'
      }
    `}>
      <div className="flex items-center gap-3">
        <div className={`
          w-12 h-12 rounded-lg flex items-center justify-center
          ${isInCart ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}
        `}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h3 className="font-display font-semibold text-card-foreground">{name}</h3>
          <p className="text-sm text-muted-foreground">
            ₹{pricePerUnit.toFixed(2)} per unit
          </p>
        </div>
        <Button
          size="sm"
          variant={isInCart ? "default" : "outline"}
          onClick={onAddToCart}
        >
          {isInCart ? (
            <>
              <Check className="w-4 h-4 mr-1" />
              Added
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 mr-1" />
              Add
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
