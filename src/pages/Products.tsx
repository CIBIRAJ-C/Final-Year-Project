import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Search, 
  ShoppingCart, 
  Star, 
  Filter,
  Check,
  ChevronDown
} from 'lucide-react';
import { 
  ScrollReveal, 
  StaggerContainer, 
  StaggerItem 
} from '@/components/animations';
import { motion, AnimatePresence } from 'framer-motion';
import { products, categories, getProductsByCategory, searchProducts } from '@/data/products';
import type { Product } from '@/types';

const Products: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem } = useCart();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'All'
  );
  const [sortBy, setSortBy] = useState('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [addedToCart, setAddedToCart] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Filter and sort products
  const filteredProducts = React.useMemo(() => {
    let result = selectedCategory === 'All' 
      ? products 
      : getProductsByCategory(selectedCategory);
    
    if (searchQuery) {
      result = searchProducts(searchQuery).filter(
        p => selectedCategory === 'All' || p.category === selectedCategory
      );
    }

    // Sort
    switch (sortBy) {
      case 'price-low':
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result = [...result].sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return result;
  }, [selectedCategory, searchQuery, sortBy]);

  const handleAddToCart = (product: Product) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      priceUSD: product.priceUSD,
      image: product.image,
      description: product.description,
      category: product.category,
    });
    
    setAddedToCart([...addedToCart, product.id]);
    setTimeout(() => {
      setAddedToCart(prev => prev.filter(id => id !== product.id));
    }, 2000);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    if (category === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', category);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="bg-blockchain-main pt-24 pb-12 text-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ScrollReveal>
          <div className="mb-8">
            <h1 className="font-display text-4xl font-bold text-white mb-2">All Products</h1>
            <p className="text-gray-400">
              {filteredProducts.length} products available
            </p>
          </div>
        </ScrollReveal>

        {/* Filters & Search */}
        <ScrollReveal delay={0.1}>
          <div className="flex flex-col lg:flex-row gap-4 mb-8">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>

            {/* Category Filter - Desktop */}
            <div className="hidden lg:flex gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleCategoryChange(category)}
                  className={`${
                    selectedCategory === category
                      ? 'bg-purple-600 hover:bg-purple-700'
                      : 'border-white/20 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {category}
                </Button>
              ))}
            </div>

            {/* Mobile Filter Toggle */}
            <Button
              variant="outline"
              className="lg:hidden border-white/20 text-gray-300"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              <ChevronDown className={`w-4 h-4 ml-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </Button>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full lg:w-48 bg-white/5 border-white/10 text-white">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/10">
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </ScrollReveal>

        {/* Mobile Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden mb-6 overflow-hidden"
            >
              <div className="flex flex-wrap gap-2 p-4 bg-white/5 rounded-xl border border-white/10">
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleCategoryChange(category)}
                    className={`${
                      selectedCategory === category
                        ? 'bg-purple-600'
                        : 'border-white/20 text-gray-300'
                    }`}
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <StaggerContainer staggerDelay={0.08} className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <StaggerItem key={product.id}>
                <Card className="glass-card-premium hover-glow-effect overflow-hidden group transition-all">
                  {/* Product Image */}
                  <div 
                    className="relative aspect-square overflow-hidden cursor-pointer"
                    onClick={() => setSelectedProduct(product)}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    {/* Quick View Button */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileHover={{ opacity: 1, y: 0 }}
                      className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Button 
                        className="w-full bg-white/90 text-slate-900 hover:bg-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProduct(product);
                        }}
                      >
                        Quick View
                      </Button>
                    </motion.div>

                    {/* Category Badge */}
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-purple-500/80 text-white text-xs">
                        {product.category}
                      </Badge>
                    </div>

                    {/* Stock Badge */}
                    {!product.inStock && (
                      <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center">
                        <Badge variant="destructive">Out of Stock</Badge>
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <CardContent className="p-4">
                    <h3 
                      className="font-semibold text-white mb-1 line-clamp-1 cursor-pointer hover:text-purple-400 transition-colors"
                      onClick={() => setSelectedProduct(product)}
                    >
                      {product.name}
                    </h3>
                    
                    <p className="text-sm text-gray-400 line-clamp-2 mb-3">
                      {product.description}
                    </p>

                    {/* Rating */}
                    <div className="flex items-center gap-1 mb-3">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm text-white">{product.rating}</span>
                      <span className="text-sm text-gray-500">
                        ({product.reviews} reviews)
                      </span>
                    </div>

                    {/* Price & Add to Cart */}
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-bold text-purple-400">
                          {product.price} ETH
                        </p>
                        <p className="text-sm text-gray-500">
                          ${product.priceUSD}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleAddToCart(product)}
                        disabled={!product.inStock || addedToCart.includes(product.id)}
                        className={`${
                          addedToCart.includes(product.id)
                            ? 'bg-green-600 hover:bg-green-600'
                            : 'bg-purple-600 hover:bg-purple-700'
                        }`}
                      >
                        {addedToCart.includes(product.id) ? (
                          <>
                            <Check className="w-4 h-4 mr-1" />
                            Added
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-4 h-4 mr-1" />
                            Add
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-6 bg-white/5 rounded-full flex items-center justify-center">
              <Search className="w-10 h-10 text-gray-500" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No products found
            </h3>
            <p className="text-gray-400">
              Try adjusting your search or filters
            </p>
          </div>
        )}

        {/* Product Detail Dialog */}
        <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
          <DialogContent className="max-w-3xl bg-slate-900 border-white/10 text-white max-h-[90vh] overflow-y-auto">
            {selectedProduct && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl">{selectedProduct.name}</DialogTitle>
                  <DialogDescription className="text-gray-400">
                    {selectedProduct.category}
                  </DialogDescription>
                </DialogHeader>
                
                <div className="grid md:grid-cols-2 gap-6 mt-4">
                  <div className="aspect-square rounded-xl overflow-hidden">
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                      <span className="text-white">{selectedProduct.rating}</span>
                      <span className="text-gray-500">
                        ({selectedProduct.reviews} reviews)
                      </span>
                    </div>
                    
                    <p className="text-gray-300">{selectedProduct.description}</p>
                    
                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="bg-white/10">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="pt-4 border-t border-white/10">
                      <p className="text-3xl font-bold text-purple-400">
                        {selectedProduct.price} ETH
                      </p>
                      <p className="text-gray-500">${selectedProduct.priceUSD}</p>
                    </div>
                    
                    <div className="flex gap-3">
                      <Button
                        className="flex-1 bg-purple-600 hover:bg-purple-700"
                        onClick={() => {
                          handleAddToCart(selectedProduct);
                          setSelectedProduct(null);
                        }}
                        disabled={!selectedProduct.inStock}
                      >
                        <ShoppingCart className="w-5 h-5 mr-2" />
                        Add to Cart
                      </Button>
                    </div>
                    
                    {!selectedProduct.inStock && (
                      <p className="text-red-400 text-sm">
                        This product is currently out of stock
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Products;