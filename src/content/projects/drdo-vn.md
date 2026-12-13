---
title: DrDo.vn
tagline: "Storefront mỹ phẩm mã nguồn mở: khách vãng lai, VietQR, tồn kho theo biến thể và vận hành đơn."
taglineEn: "Open-source skincare storefront: guest checkout, VietQR, per-variant stock and order operations."
repo: thanhdotien278/drdo-vn
status: beta
order: 4
stack: [React, Vite, Express, MongoDB, TypeScript]
screenshots:
  - /screenshots/drdo-vn/home.webp
---

<div data-lang-en>
  <p>Storefront for skincare products. React + Vite frontend, Express + Mongoose backend on a MongoDB replica set, with backend-enforced roles for customers, employees and admins.</p>
  <h2>What it does</h2>
  <ul>
    <li>Catalogue with per-variant price, SKU and stock.</li>
    <li>Guest checkout, order lookup by number and phone, VietQR transfer image with the exact amount.</li>
    <li>Manual payment confirmation, shipping with carrier and tracking code, audit log.</li>
    <li>Coupons and a points programme with four tiers.</li>
  </ul>
  <p>MIT licence. Payments are reconciled by hand; there is no automatic gateway yet.</p>
</div>

<div data-lang-vi>
  <p>Storefront mỹ phẩm. Frontend React + Vite, backend Express + Mongoose trên MongoDB replica set, phân quyền khách, nhân viên, admin do backend quyết định.</p>
  <h2>Hiện có</h2>
  <ul>
    <li>Catalog với giá, SKU và tồn kho theo từng biến thể.</li>
    <li>Khách vãng lai đặt hàng, tra cứu đơn bằng mã đơn và số điện thoại, ảnh VietQR đúng số tiền.</li>
    <li>Xác nhận thanh toán thủ công, giao hàng với đơn vị vận chuyển và mã vận đơn, nhật ký kiểm toán.</li>
    <li>Mã giảm giá và điểm thưởng với bốn hạng.</li>
  </ul>
  <p>Giấy phép MIT. Thanh toán đối soát thủ công, chưa có cổng tự động.</p>
</div>
