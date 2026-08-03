<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $products = [
            // --- Notebooks ---
            ['name' => 'Matador Spiral Notebook A4', 'price' => 180, 'category' => 'Notebooks', 'description' => 'High-quality A4 spiral notebook with smooth white pages.', 'stock' => 50, 'image' => '/images/products/notebooks/matador-spiral-notebook.png', 'rating' => 4.5],
            ['name' => 'Greeha Premium Note Pad', 'price' => 120, 'category' => 'Notebooks', 'description' => 'Compact notepad for quick notes and daily tasks.', 'stock' => 100, 'image' => '/images/products/notebooks/greeha-premium-notepad.png', 'rating' => 4.2],
            ['name' => 'Navana Hard Cover Notebook', 'price' => 350, 'category' => 'Notebooks', 'description' => 'Durable hard cover notebook for long-term usage.', 'stock' => 30, 'image' => '/images/products/notebooks/navana-hardcover-notebook.png', 'rating' => 4.8],
            ['name' => 'Paper Source A5 Daily Planner', 'price' => 450, 'category' => 'Notebooks', 'description' => 'Organize your day efficiently with this daily planner.', 'stock' => 40, 'image' => '/images/products/notebooks/paper-source-daily-planner.png', 'rating' => 4.7],
            ['name' => 'Matador Campus Notebook', 'price' => 80, 'category' => 'Notebooks', 'description' => 'Standard exercise book perfect for students.', 'stock' => 200, 'image' => '/images/products/notebooks/matador-campus-notebook.png', 'rating' => 4.3],

            // --- Pens ---
            ['name' => 'Matador Ball Pen All-Time', 'price' => 10, 'category' => 'Pens', 'description' => 'Reliable everyday ballpoint pen.', 'stock' => 500, 'image' => '/images/products/pens/matador-ball-pen-all-time.png', 'rating' => 4.6],
            ['name' => 'Matador Hi-School Gel Pen', 'price' => 15, 'category' => 'Pens', 'description' => 'Smooth gel ink for fast writing.', 'stock' => 300, 'image' => '/images/products/pens/matador-hi-school-gel-pen.png', 'rating' => 4.5],
            ['name' => 'Add Gel Achiever Pen', 'price' => 25, 'category' => 'Pens', 'description' => 'Premium gel pen with a comfortable grip.', 'stock' => 150, 'image' => '/images/products/pens/add-gel-achiever-pen.png', 'rating' => 4.7],
            ['name' => 'Greeha Grip Ball Pen', 'price' => 12, 'category' => 'Pens', 'description' => 'Ergonomic grip for stress-free writing.', 'stock' => 200, 'image' => '/images/products/pens/greeha-grip-ball-pen.png', 'rating' => 4.4],
            ['name' => 'Econo Ball Pen', 'price' => 6, 'category' => 'Pens', 'description' => 'Cost-effective ball pen for bulk use.', 'stock' => 1000, 'image' => '/images/products/pens/econo-ball-pen.png', 'rating' => 4.2],

            // --- Office Supplies ---
            ['name' => 'Double A A4 Paper Rim', 'price' => 550, 'category' => 'Office Supplies', 'description' => '500 sheets of premium 80gsm copier paper.', 'stock' => 100, 'image' => '/images/products/office-supplies/double-a-paper.png', 'rating' => 4.9],
            ['name' => 'Kores Office Stapler', 'price' => 250, 'category' => 'Office Supplies', 'description' => 'Sturdy stapler capable of binding 25 sheets.', 'stock' => 60, 'image' => '/images/products/office-supplies/kores-office-stapler.png', 'rating' => 4.7],
            ['name' => 'Paper Puncher Heavy Duty', 'price' => 450, 'category' => 'Office Supplies', 'description' => 'Two-hole punch with guide bar.', 'stock' => 40, 'image' => '/images/products/office-supplies/paper-puncher.png', 'rating' => 4.8],
            ['name' => 'Navana File Folder Set', 'price' => 300, 'category' => 'Office Supplies', 'description' => 'Set of 10 file folders for document organization.', 'stock' => 80, 'image' => '/images/products/office-supplies/navana-file-folder.png', 'rating' => 4.5],
            ['name' => 'Classic Steel Scissor', 'price' => 120, 'category' => 'Office Supplies', 'description' => 'Sharp stainless steel blades for paper cutting.', 'stock' => 120, 'image' => '/images/products/office-supplies/classic-steel-scissor.png', 'rating' => 4.6],

            // --- School Accessories ---
            ['name' => 'Matador Geometry Box', 'price' => 220, 'category' => 'School Accessories', 'description' => 'Complete math instrument set for geometry.', 'stock' => 80, 'image' => '/images/products/school-supplies/matador-geometry-box.png', 'rating' => 4.8],
            ['name' => 'Genius School Backpack', 'price' => 1250, 'category' => 'School Accessories', 'description' => 'Spacious backpack with multiple compartments.', 'stock' => 25, 'image' => '/images/products/school-supplies/genius-school-backpack.png', 'rating' => 4.7],
            ['name' => 'SchoolMate Lunch Box', 'price' => 350, 'category' => 'School Accessories', 'description' => 'Airtight lunch box keeps food fresh.', 'stock' => 60, 'image' => '/images/products/school-supplies/schoolmate-lunch-box.png', 'rating' => 4.5],
            ['name' => 'Water Bottle BPA-Free', 'price' => 280, 'category' => 'School Accessories', 'description' => 'Safe plastic bottle with leak-proof cap.', 'stock' => 70, 'image' => '/images/products/school-supplies/water-bottle-bpa-free.png', 'rating' => 4.6],
            ['name' => 'Pencil Box Double Deck', 'price' => 150, 'category' => 'School Accessories', 'description' => 'Two-sided magnetic pencil box.', 'stock' => 90, 'image' => '/images/products/school-supplies/pencil-box-double-deck.png', 'rating' => 4.4],

            // --- Art Supplies ---
            ['name' => 'Faber-Castell Sketch Set', 'price' => 850, 'category' => 'Art Supplies', 'description' => 'Professional graphite pencils graded 2H to 8B.', 'stock' => 40, 'image' => '/images/products/art-supplies/faber-castell-sketch-set.png', 'rating' => 4.9],
            ['name' => 'Acrylic Paint Set 12 Colors', 'price' => 1250, 'category' => 'Art Supplies', 'description' => 'Vibrant acrylics suitable for canvas and wood.', 'stock' => 35, 'image' => '/images/products/art-supplies/acrylic-paint-set-12-colors.png', 'rating' => 4.8],
            ['name' => 'Artist Brush Set 10 pcs', 'price' => 550, 'category' => 'Art Supplies', 'description' => 'Synthetic hair brushes in various shapes and sizes.', 'stock' => 50, 'image' => '/images/products/art-supplies/artist-brush-set-10-pcs.png', 'rating' => 4.6],
            ['name' => 'Watercolor Palette Set', 'price' => 1800, 'category' => 'Art Supplies', 'description' => 'Portable watercolor pan set with mixing tray.', 'stock' => 25, 'image' => '/images/products/art-supplies/watercolor-palette-set.png', 'rating' => 4.7],
            ['name' => 'BD Art Canvas Board 12x16', 'price' => 220, 'category' => 'Art Supplies', 'description' => 'Primed canvas board ready for painting.', 'stock' => 60, 'image' => '/images/products/art-supplies/bd-art-canvas-board.png', 'rating' => 4.5],
        ];

        foreach ($products as $product) {
            Product::firstOrCreate(
                ['name' => $product['name']],
                $product
            );
        }
    }
}
