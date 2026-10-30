-- The demo fixtures of V2 point at files that were never shipped ("demo/mouse.png" ...), so those products showed a placeholder.
-- Point them at photos that exist in the frontend bundle (fe/public/assets/stitch). Only rows that still have the old fixture
-- reference are touched, so a seller's own image (an upload, /assets/ path or https link) is never overwritten, and orders keep
-- the image snapshot they were created with.
UPDATE products SET main_image_ref = CASE sku_code
    WHEN 'MOUSE-01'    THEN '/assets/stitch/remote/693e3414294336ef.webp'
    WHEN 'KEYBOARD-01' THEN '/assets/stitch/strap.webp'
    WHEN 'AUCTION-01'  THEN '/assets/stitch/remote/985646b3728cf41f.webp'
    WHEN 'LAST-01'     THEN '/assets/stitch/bowl.webp'
    WHEN 'RECEIPT-01'  THEN '/assets/stitch/gallery.webp'
  END
WHERE sku_code IN ('MOUSE-01', 'KEYBOARD-01', 'AUCTION-01', 'LAST-01', 'RECEIPT-01')
  AND main_image_ref LIKE 'demo/%';
