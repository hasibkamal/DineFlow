<?php

// ─── generatePDF ──────────────────────────────────────────────────────────────

test('generatePDF renders an A4 portrait page by default', function () {
    $pdf = generatePDF(['html' => '<p>Portrait</p>', 'output' => 'S']);

    expect($pdf)->toStartWith('%PDF')
        ->and($pdf)->toContain('/MediaBox [0 0 595.280 841.890]');
});

test('generatePDF renders a landscape page when orientation is L', function () {
    $pdf = generatePDF(['html' => '<p>Landscape</p>', 'orientation' => 'L', 'output' => 'S']);

    expect($pdf)->toStartWith('%PDF')
        ->and($pdf)->toContain('/MediaBox [0 0 841.890 595.280]');
});
