import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetMyCart, useRemoveFromCart, useUpdateCartItem, usePlaceOrder } from "@workspace/api-client-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Trash2, Plus, Minus, Package, ArrowLeft, CheckCircle2, Truck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";

export default function CartPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [shippingForm, setShippingForm] = useState({ shippingName: "", shippingPhone: "", shippingAddress: "", shippingCity: "", notes: "" });

  const { data: cartItems = [], isLoading } = useGetMyCart({ query: { queryKey: ["cart"], enabled: !!user } });
  const removeItem = useRemoveFromCart();
  const updateItem = useUpdateCartItem();
  const placeOrder = usePlaceOrder();

  if (!user) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-20 text-center">
          <ShoppingCart className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Login to view your cart</h2>
          <p className="text-muted-foreground mb-6">You need an account to add items and checkout.</p>
          <div className="flex gap-3 justify-center">
            <Button asChild><Link href="/login">Login</Link></Button>
            <Button variant="outline" asChild><Link href="/register">Create Account</Link></Button>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (orderPlaced) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-20 text-center max-w-md">
          <div className="h-20 w-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="h-10 w-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Order Placed!</h2>
          <p className="text-muted-foreground mb-6">Your order has been placed successfully. We'll contact you to confirm.</p>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => setLocation("/shop/orders")}>View My Orders</Button>
            <Button variant="outline" onClick={() => setLocation("/shop")}>Continue Shopping</Button>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const total = cartItems.reduce((sum, item) => sum + parseFloat(item.product?.price ?? "0") * item.quantity, 0);

  const handleQuantity = async (id: number, q: number) => {
    if (q < 1) return;
    await updateItem.mutateAsync({ id, data: { productId: 0, quantity: q } });
    qc.invalidateQueries({ queryKey: ["cart"] });
  };

  const handleRemove = async (id: number) => {
    await removeItem.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: ["cart"] });
    toast({ title: "Item removed" });
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingForm.shippingName || !shippingForm.shippingPhone || !shippingForm.shippingAddress || !shippingForm.shippingCity) {
      toast({ title: "Please fill all shipping fields", variant: "destructive" }); return;
    }
    try {
      await placeOrder.mutateAsync({ data: shippingForm });
      qc.invalidateQueries({ queryKey: ["cart"] });
      setOrderPlaced(true);
    } catch {
      toast({ title: "Order failed", variant: "destructive" });
    }
  };

  return (
    <PublicLayout>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/shop")}><ArrowLeft className="h-4 w-4" /></Button>
          <h1 className="text-2xl font-bold">Shopping Cart</h1>
          {cartItems.length > 0 && <Badge variant="secondary">{cartItems.length} items</Badge>}
        </div>

        {isLoading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />)}</div>
        ) : cartItems.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingCart className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Your cart is empty</h3>
            <p className="text-muted-foreground mb-6">Add products from the shop</p>
            <Button onClick={() => setLocation("/shop")}>Browse Shop</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-3">
              {cartItems.map(item => (
                <Card key={item.id}>
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="h-16 w-16 rounded-lg bg-muted flex items-center justify-center shrink-0 overflow-hidden">
                      {item.product?.imageUrl ? (
                        <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                      ) : (
                        <Package className="h-8 w-8 text-muted-foreground/40" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm truncate">{item.product?.name}</h3>
                      <p className="text-primary font-semibold text-sm mt-0.5">৳{item.product?.price}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="outline" size="icon" className="h-7 w-7"
                        onClick={() => handleQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                      <Button variant="outline" size="icon" className="h-7 w-7"
                        onClick={() => handleQuantity(item.id, item.quantity + 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="text-right shrink-0 min-w-[60px]">
                      <p className="font-semibold text-sm">৳{(parseFloat(item.product?.price ?? "0") * item.quantity).toFixed(0)}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive h-8 w-8"
                      onClick={() => handleRemove(item.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary / Checkout */}
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {cartItems.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground truncate max-w-[140px]">{item.product?.name} × {item.quantity}</span>
                      <span className="font-medium">৳{(parseFloat(item.product?.price ?? "0") * item.quantity).toFixed(0)}</span>
                    </div>
                  ))}
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span className="text-green-600 font-medium">Free</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span className="text-primary text-lg">৳{total.toFixed(0)}</span>
                  </div>
                  <Button className="w-full gap-2 mt-2" onClick={() => setCheckoutMode(true)} disabled={checkoutMode}>
                    <Truck className="h-4 w-4" />
                    Proceed to Checkout
                  </Button>
                </CardContent>
              </Card>

              {checkoutMode && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Shipping Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handlePlaceOrder} className="space-y-3">
                      <div>
                        <Label className="text-xs">Full Name</Label>
                        <Input placeholder="Recipient name" value={shippingForm.shippingName}
                          onChange={e => setShippingForm(f => ({ ...f, shippingName: e.target.value }))} />
                      </div>
                      <div>
                        <Label className="text-xs">Phone</Label>
                        <Input placeholder="01XXXXXXXXX" value={shippingForm.shippingPhone}
                          onChange={e => setShippingForm(f => ({ ...f, shippingPhone: e.target.value }))} />
                      </div>
                      <div>
                        <Label className="text-xs">Address</Label>
                        <Input placeholder="Street address" value={shippingForm.shippingAddress}
                          onChange={e => setShippingForm(f => ({ ...f, shippingAddress: e.target.value }))} />
                      </div>
                      <div>
                        <Label className="text-xs">City</Label>
                        <Input placeholder="Dhaka, Chittagong..." value={shippingForm.shippingCity}
                          onChange={e => setShippingForm(f => ({ ...f, shippingCity: e.target.value }))} />
                      </div>
                      <div>
                        <Label className="text-xs">Notes (optional)</Label>
                        <Input placeholder="Delivery instructions..." value={shippingForm.notes}
                          onChange={e => setShippingForm(f => ({ ...f, notes: e.target.value }))} />
                      </div>
                      <Button type="submit" className="w-full" disabled={placeOrder.isPending}>
                        {placeOrder.isPending ? "Placing order..." : `Place Order • ৳${total.toFixed(0)}`}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
