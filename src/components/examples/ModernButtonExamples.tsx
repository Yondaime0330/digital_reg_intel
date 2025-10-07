'use client';
import Button from '../ui/Button';
import { Download, ArrowRight, Star, Heart } from 'lucide-react';

export default function ModernButtonExamples() {
  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-8">Modern Button Examples</h1>
      
      {/* Basic Buttons */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Basic Buttons</h2>
        <div className="flex flex-wrap gap-4">
          <Button variant="primary">Primary Button</Button>
          <Button variant="secondary">Secondary Button</Button>
          <Button variant="outline">Outline Button</Button>
          <Button variant="danger">Danger Button</Button>
          <Button variant="ghost">Ghost Button</Button>
          <Button variant="gradient">Gradient Button</Button>
        </div>
      </section>

      {/* Button Sizes */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Button Sizes</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button size="small">Small</Button>
          <Button size="medium">Medium</Button>
          <Button size="large">Large</Button>
          <Button size="xl">Extra Large</Button>
        </div>
      </section>

      {/* Buttons with Icons */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Buttons with Icons</h2>
        <div className="flex flex-wrap gap-4">
          <Button 
            icon={<Download className="w-4 h-4" />} 
            iconPosition="left"
          >
            Download
          </Button>
          <Button 
            icon={<ArrowRight className="w-4 h-4" />} 
            iconPosition="right"
          >
            Continue
          </Button>
          <Button 
            icon={<Star className="w-4 h-4" />} 
            iconPosition="left"
            variant="outline"
          >
            Add to Favorites
          </Button>
        </div>
      </section>

      {/* Loading States */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Loading States</h2>
        <div className="flex flex-wrap gap-4">
          <Button loading>Loading...</Button>
          <Button loading variant="secondary">Processing</Button>
          <Button loading variant="outline">Saving</Button>
        </div>
      </section>

      {/* Disabled States */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Disabled States</h2>
        <div className="flex flex-wrap gap-4">
          <Button disabled>Disabled Primary</Button>
          <Button disabled variant="secondary">Disabled Secondary</Button>
          <Button disabled variant="outline">Disabled Outline</Button>
        </div>
      </section>

      {/* Ripple Effects */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Ripple Effects (Click to see)</h2>
        <div className="flex flex-wrap gap-4">
          <Button ripple>With Ripple</Button>
          <Button ripple={false}>Without Ripple</Button>
          <Button ripple variant="gradient">Gradient with Ripple</Button>
        </div>
      </section>

      {/* Custom Styling */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Custom Styling</h2>
        <div className="flex flex-wrap gap-4">
          <Button 
            className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white shadow-lg"
          >
            Custom Gradient
          </Button>
          <Button 
            className="bg-green-500 hover:bg-green-600 text-white rounded-full px-8"
          >
            Rounded Button
          </Button>
          <Button 
            className="bg-yellow-400 hover:bg-yellow-500 text-black font-bold shadow-xl transform hover:scale-105 transition-transform"
          >
            Animated Button
          </Button>
        </div>
      </section>

      {/* Interactive Examples */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Interactive Examples</h2>
        <div className="flex flex-wrap gap-4">
          <Button 
            onClick={() => alert('Button clicked!')}
            icon={<Heart className="w-4 h-4" />}
            iconPosition="left"
            variant="danger"
          >
            Like this example
          </Button>
          <Button 
            onClick={() => console.log('Console log button clicked')}
            variant="outline"
          >
            Check Console
          </Button>
        </div>
      </section>
    </div>
  );
}
