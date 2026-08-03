<?php

namespace App\Support;

class ProductImageResolver
{
    /** Keyword => image path, matched by substring against the lowercased product name. */
    private const KEYWORD_MAP = [
        'matador spiral notebook' => '/images/products/notebooks/matador-spiral-notebook.png',
        'spiral notebook' => '/images/products/notebooks/matador-spiral-notebook.png',
        'spiral binding' => '/images/products/notebooks/matador-spiral-notebook.png',
        'hard cover notebook' => '/images/products/notebooks/navana-hardcover-notebook.png',
        'hardcover' => '/images/products/notebooks/navana-hardcover-notebook.png',
        'math copy' => '/images/products/notebooks/matador-campus-notebook.png',
        'graph paper' => '/images/products/notebooks/matador-campus-notebook.png',
        'practical notebook' => '/images/products/notebooks/matador-campus-notebook.png',
        'daily planner' => '/images/products/notebooks/paper-source-daily-planner.png',
        'diary' => '/images/products/notebooks/paper-source-daily-planner.png',
        'journal' => '/images/products/notebooks/paper-source-daily-planner.png',
        'exercise book' => '/images/products/notebooks/matador-campus-notebook.png',
        'notepad' => '/images/products/notebooks/greeha-premium-notepad.png',
        'writing pad' => '/images/products/notebooks/greeha-premium-notepad.png',
        'notebook' => '/images/products/notebooks/matador-spiral-notebook.png',
        'register' => '/images/products/notebooks/navana-hardcover-notebook.png',

        'achiever' => '/images/products/pens/add-gel-achiever-pen.png',
        'gel pen' => '/images/products/pens/matador-hi-school-gel-pen.png',
        'ball pen' => '/images/products/pens/matador-ball-pen-all-time.png',
        'ballpen' => '/images/products/pens/matador-ball-pen-all-time.png',
        'fountain pen' => '/images/products/pens/add-gel-achiever-pen.png',
        'marker' => '/images/products/pens/matador-hi-school-gel-pen.png',
        'highlighter' => '/images/products/pens/matador-hi-school-gel-pen.png',
        'mechanical pencil' => '/images/products/pens/matador-ball-pen-all-time.png',
        'pencil' => '/images/products/art-supplies/artist-brush-set-10-pcs.png',
        'pen' => '/images/products/pens/matador-ball-pen-all-time.png',

        'paper rim' => '/images/products/office-supplies/double-a-paper.png',
        'a4 paper' => '/images/products/office-supplies/double-a-paper.png',
        'copier paper' => '/images/products/office-supplies/double-a-paper.png',
        'stapler' => '/images/products/office-supplies/kores-office-stapler.png',
        'staple' => '/images/products/office-supplies/kores-office-stapler.png',
        'scissor' => '/images/products/office-supplies/classic-steel-scissor.png',
        'file folder' => '/images/products/office-supplies/navana-file-folder.png',
        'document holder' => '/images/products/office-supplies/navana-file-folder.png',
        'punch' => '/images/products/office-supplies/paper-puncher.png',

        'geometry box' => '/images/products/school-supplies/matador-geometry-box.png',
        'math set' => '/images/products/school-supplies/matador-geometry-box.png',
        'compass' => '/images/products/school-supplies/matador-geometry-box.png',
        'school bag' => '/images/products/school-supplies/genius-school-backpack.png',
        'backpack' => '/images/products/school-supplies/genius-school-backpack.png',
        'lunch box' => '/images/products/school-supplies/schoolmate-lunch-box.png',
        'tiffin' => '/images/products/school-supplies/schoolmate-lunch-box.png',
        'water bottle' => '/images/products/school-supplies/water-bottle-bpa-free.png',
        'pencil box' => '/images/products/school-supplies/pencil-box-double-deck.png',
        'pencil case' => '/images/products/school-supplies/pencil-box-double-deck.png',

        'acrylic paint' => '/images/products/art-supplies/acrylic-paint-set-12-colors.png',
        'watercolor' => '/images/products/art-supplies/watercolor-palette-set.png',
        'paint brush' => '/images/products/art-supplies/artist-brush-set-10-pcs.png',
        'brush' => '/images/products/art-supplies/artist-brush-set-10-pcs.png',
        'canvas' => '/images/products/art-supplies/bd-art-canvas-board.png',
        'easel' => '/images/products/art-supplies/bd-art-canvas-board.png',
        'color pencil' => '/images/products/art-supplies/faber-castell-sketch-set.png',
        'craft' => '/images/products/art-supplies/faber-castell-sketch-set.png',
    ];

    private const CATEGORY_DEFAULTS = [
        'Notebooks' => '/images/products/notebooks/matador-spiral-notebook.png',
        'Pens' => '/images/products/pens/matador-ball-pen-all-time.png',
        'Office Supplies' => '/images/products/office-supplies/double-a-paper.png',
        'School Accessories' => '/images/products/school-supplies/genius-school-backpack.png',
        'Art Supplies' => '/images/products/art-supplies/faber-castell-sketch-set.png',
    ];

    public static function resolve(string $category, string $name): string
    {
        $lowerName = strtolower($name);

        $keywords = array_keys(self::KEYWORD_MAP);
        usort($keywords, fn ($a, $b) => strlen($b) - strlen($a));

        foreach ($keywords as $keyword) {
            if (str_contains($lowerName, $keyword)) {
                return self::KEYWORD_MAP[$keyword];
            }
        }

        return self::CATEGORY_DEFAULTS[$category] ?? self::CATEGORY_DEFAULTS['Office Supplies'];
    }
}
