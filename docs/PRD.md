# ARSIP.01 --- Product Requirements Document

**Product:** ARSIP.01\
**Product type:** Curated secondhand marketplace\
**Platform:** Responsive web application\
**Version:** 1.0\
**Status:** Initial development

------------------------------------------------------------------------

## 1. Product Overview

ARSIP.01 is a curated secondhand marketplace that helps people discover
and purchase selected pre-owned products.

The platform focuses on carefully presented items rather than a large,
unfiltered marketplace. Every product should have clear information
about its condition, completeness, known defects, price, and
availability.

The initial market is Lamongan, Indonesia, with local Cash on Delivery
(COD) and nationwide shipping options.

**Brand tagline:** Good Things Deserve Another Life.

## 2. Product Goals

-   Create a clean, editorial-style secondhand marketplace.
-   Make product discovery simple and intuitive.
-   Build buyer trust through transparent product condition reports.
-   Make purchasing easy through WhatsApp.
-   Provide a simple admin dashboard for inventory management.
-   Deliver a responsive experience on desktop, tablet, and mobile.

## 3. Target Users

### Buyers

People looking for quality secondhand products at reasonable prices.

Their needs:

-   Browse available products.
-   Search by product name.
-   Filter by category, condition, and availability.
-   View complete product information.
-   Understand known defects before purchasing.
-   Contact the seller through WhatsApp.

### Admin

The marketplace owner responsible for managing inventory.

Their needs:

-   Add new products.
-   Edit existing products.
-   Upload and manage product photos.
-   Update product availability.
-   Mark products as booked or sold.
-   Manage product descriptions and condition information.

## 4. Brand Identity and Design System

### Visual direction

**Editorial Archive / Physical Archive**

The interface should feel like a curated independent marketplace, not a
generic e-commerce template.

Avoid:

-   Generic AI-generated dashboard aesthetics.
-   Excessive rounded cards.
-   Unnecessary gradients.
-   Heavy shadows.
-   Oversized decorative elements.
-   Excessive icons.
-   Repetitive UI patterns.

### Color palette

  Token             Hex
  ----------------- -----------
  Paper White       `#FAFAFA`
  Pure White        `#FFFFFF`
  Light Zinc        `#F4F4F5`
  Ink Black         `#111111`
  Muted Zinc        `#71717A`
  Soft Zinc         `#D4D4D8`
  Electric Cobalt   `#2563EB`
  Emerald           `#059669`
  Amber             `#D97706`

Status colors:

  Status      Background   Text
  ----------- ------------ -----------
  Available   `#DCFCE7`    `#166534`
  Booked      `#FEF3C7`    `#92400E`
  Sold        `#F3F4F6`    `#6B7280`

### Typography

-   Primary font: Plus Jakarta Sans.
-   Monospace font: JetBrains Mono.

Use JetBrains Mono for product reference numbers, categories, metadata,
labels, and small technical details.

### Design principles

-   Minimalist editorial layout.
-   Clear visual hierarchy.
-   Consistent spacing.
-   Product photography as the main visual focus.
-   Thin borders instead of heavy shadows.
-   Strong readability.
-   Responsive layouts.
-   Reuse the existing Google Stitch homepage as the primary visual
    reference. Do not redesign it without a clear reason.

## 5. Core Pages and Features

### 5.1 Homepage --- Product Catalog

**Route:** `/`

**Purpose:** Present the marketplace and help visitors discover
products.

#### Header

-   ARSIP.01 wordmark.
-   Navigation: Katalog and Tentang.
-   Search access.
-   WhatsApp contact link.

#### Hero

-   Headline: "Good Things Deserve Another Life."
-   Short marketplace description.
-   Location information: Lamongan, Indonesia.
-   Local COD and nationwide shipping information.

#### Product catalog

-   Collection heading.
-   Total product count.
-   Search input.
-   Category filters.
-   Availability filters.
-   Condition filters.
-   Sorting options.
-   Responsive product grid.

#### Product card

Each card should display:

-   Product image.
-   Product category.
-   Product name.
-   Price.
-   Original price, when available.
-   Condition grade.
-   Availability status.

Product statuses:

-   Available.
-   Booked.
-   Sold.

Selecting a product opens its detail page.

### 5.2 Product Detail Page

**Route:** `/products/[slug]`

**Purpose:** Provide complete product information and support purchase
decisions.

#### Product gallery

-   Main product image.
-   Additional product images.
-   Image navigation.
-   Defect-specific photos when available.

#### Product information

-   Product name.
-   Category.
-   Price.
-   Original price.
-   Condition grade.
-   Availability status.
-   Product reference.

#### Condition report

Display:

-   Overall condition.
-   Usage duration.
-   Product completeness.
-   Known defects.
-   Additional condition notes.

Known defects must be visible and must not be hidden or minimized.

#### Product description

-   Product specifications.
-   Additional information.
-   Seller notes.

#### Purchase information

-   Pickup location.
-   Local COD availability.
-   Nationwide shipping availability.
-   WhatsApp purchase button.

The WhatsApp message should automatically include the product name and
product URL.

For booked or sold products, disable the purchase CTA and display the
appropriate status.

### 5.3 Search and Filtering

Visitors should be able to:

-   Search products by name.
-   Filter by category.
-   Filter by availability.
-   Filter by condition.
-   Sort by newest.
-   Sort by lowest price.
-   Sort by highest price.

Filters must work together. Provide a clear option to reset all filters.

### 5.4 Admin Login

**Route:** `/admin/login`

**Purpose:** Restrict inventory management to authorized administrators.

Requirements:

-   Simple login interface.
-   Secure authentication.
-   Protected admin routes.
-   Logout functionality.
-   Clear error messages.

Use Supabase Auth or another secure authentication implementation. Do
not use a hardcoded PIN as the production authentication mechanism.

### 5.5 Admin Dashboard

**Route:** `/admin`

**Purpose:** Provide an overview of marketplace inventory.

Dashboard information:

-   Total products.
-   Available products.
-   Booked products.
-   Sold products.

Inventory management:

-   Product list.
-   Product thumbnail.
-   Product name.
-   Price.
-   Category.
-   Condition.
-   Availability.
-   Edit action.
-   Delete action.

Provide a clear Add Product action.

### 5.6 Add Product

**Route:** `/admin/products/new`

Required fields:

-   Product name.
-   Automatically generated slug and reference number (not entered by an admin).
-   Price.
-   Original price.
-   Category.
-   Condition grade.
-   Usage duration.
-   Completeness.
-   Defect notes.
-   Product description.
-   Location.
-   Availability status.
-   Product images.

Image requirements:

-   Multiple image uploads.
-   Image preview.
-   Remove uploaded image.
-   Main image selection.

Validate required fields before submission.

Slugs are generated on the server from product names and made unique with
numeric suffixes when needed. Reference numbers use the unique sequential
`ARS-001` format. Neither identifier is editable in product forms.

### 5.7 Edit Product

**Route:** `/admin/products/[id]/edit`

Requirements:

-   Load existing product data.
-   Update product information.
-   Add or remove photos.
-   Change availability status.
-   Save changes.
-   Display validation errors.

### 5.8 Public Product Submission and Moderation

**Route:** `/submit-product`

Visitors can submit a product without an account. The form collects the
product name, category, selling and optional original price, condition,
optional usage duration, location, description, accessories, condition notes,
one to five product photos, submitter name, WhatsApp number, and optional
email.

Submission requirements:

- Validate all fields on the server using the existing Zod validation approach.
- Validate photo count, actual image type, and 5 MB maximum size on the server.
- Use a server-only submission mechanism; public visitors cannot write directly
  to product tables or Storage.
- Apply Cloudflare Turnstile and a honeypot, plus database-backed limits of
  three submission attempts per hour and ten per day per hashed IP.
- Store contact information separately from product rows and restrict it to
  admins.
- Generate product slugs and `ARS-###` references on the server/database.
- Every public submission that passes server validation and abuse checks is
  automatically `APPROVED`, `AVAILABLE`, and published.
- Public submissions do not require admin approval before appearing in the
  catalog.
- Existing pending or rejected submissions remain unpublished; the admin
  review tools are retained only for legacy pending records.
- Admins can hide and restore products without deleting them, and can mark a
  problematic product `UNAVAILABLE`.
- Unavailable products are always unpublished and excluded from public product
  and image reads.
- Show a successful submitter the generated reference number without exposing
  internal admin details.

Review status is independent from availability:

- `PENDING`: legacy submission awaiting admin review; cannot be published.
- `APPROVED`: eligible for publication; public submissions are published
  automatically after validation.
- `REJECTED`: declined; remains unpublished.

## 6. Product Data Structure

Initial product model:

  -----------------------------------------------------------------------
  Field                   Type                    Notes
  ----------------------- ----------------------- -----------------------
  `id`                    UUID                    Primary identifier

  `slug`                  Text                    URL-friendly identifier

  `reference`             Text                    Unique sequential product
                                                  reference, generated by the
                                                  database

  `title`                 Text                    Product name

  `price`                 Numeric                 Current selling price

  `original_price`        Numeric, nullable       Original retail price,
                                                  if known

  `category`              Text                    Product category

  `condition_grade`       Text                    Like New, Excellent,
                                                  Good, or Fair

  `usage_duration`        Text, nullable          Usage information

  `completeness`          Text, nullable          Included accessories or
                                                  components

  `defects_note`          Text, nullable          Known defects

  `description`           Text                    Product description

  `location`              Text                    Product location

  `status`                Enum                    Available, Booked, Sold, or
                                                  Unavailable; unavailable
                                                  products are not public

  `review_status`         Enum                    Pending, Approved, or
                                                  Rejected; independent from
                                                  availability

  `images`                Array or relational     Product image
                          records                 references

  `created_at`            Timestamp               Creation time

  `updated_at`            Timestamp               Last update time
  -----------------------------------------------------------------------

Condition grades:

-   Like New
-   Excellent
-   Good
-   Fair

Product statuses:

-   Available
-   Booked
-   Sold

Use a database schema that supports future expansion. Prefer a separate
product-images table if image ordering, captions, or defect labels need
to be managed independently.

Public submitter contact details must be stored separately from the product
row and must not be included in public catalog query results.

## 7. Initial Sample Products

Use the following sample data for development. Treat it as sample
content, not verified live inventory.

### Product 1

**Sony A6000 Mirrorless Kit 16-50mm Silver**

-   Price: Rp4.650.000
-   Original price: Rp7.200.000
-   Condition: Good
-   Status: Available

### Product 2

**Keychron K2 V2 Mechanical Keyboard**

-   Price: Rp850.000
-   Condition: Like New
-   Status: Booked

### Product 3

**Nike Air Force 1 White**

-   Price: Rp550.000
-   Condition: Good
-   Status: Sold

### Product 4

**Canon EF 50mm f/1.8 STM**

-   Price: Rp1.150.000
-   Condition: Fair
-   Status: Available

Use clearly identified placeholder images during development. Do not
present unrelated stock photos as authentic product photos.

## 8. Technical Architecture

### Frontend

-   Next.js App Router.
-   React.
-   TypeScript.
-   Tailwind CSS.

### Backend

-   Supabase.

### Database

-   PostgreSQL through Supabase.

### Authentication

-   Supabase Auth.

### Storage

-   Supabase Storage.

### Deployment

-   Vercel.

Implementation principles:

-   Use Server Components by default.
-   Use Client Components only when interactivity requires them.
-   Keep application logic separate from UI components.
-   Validate important inputs on the server.
-   Keep secrets in environment variables.

## 9. Suggested Project Structure

The current project uses the App Router directly in the root, without a
`src/` directory. Adapt the structure below to the existing project. Do
not recreate the project or move directories without a clear reason.

``` text
arsip-01/
├── app/
│   ├── admin/
│   │   ├── login/
│   │   ├── products/
│   │   └── page.tsx
│   ├── products/
│   │   └── [slug]/
│   ├── about/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── layout/
│   ├── product/
│   ├── admin/
│   └── ui/
├── lib/
│   ├── supabase/
│   ├── utils/
│   └── whatsapp.ts
├── types/
├── public/
│   └── images/
├── docs/
│   └── PRD.md
├── AGENTS.md
└── package.json
```

## 10. Non-Functional Requirements

### Performance

-   Optimize product images.
-   Avoid unnecessary client-side JavaScript.
-   Use appropriate loading states.
-   Keep pages responsive and fast.

### Accessibility

-   Use semantic HTML.
-   Provide accessible form labels.
-   Support keyboard navigation.
-   Maintain sufficient color contrast.
-   Use descriptive image alt text.

### Security

-   Protect admin routes.
-   Validate data on the server.
-   Restrict database access using Supabase Row Level Security.
-   Secure image upload permissions.
-   Never expose Supabase service-role keys in client-side code.
-   Do not permit public direct writes to products or Storage.
-   Keep submitter contact records, pending products, and unpublished photos
    inaccessible to public roles.
-   Verify CAPTCHA, rate limits, image MIME signatures, file size, and upload
    count on the server.

### Responsive design

-   Desktop: four-column product grid.
-   Tablet: two or three columns depending on available width.
-   Mobile: two-column product grid.
-   Product detail: adapt gallery and information layout for small
    screens.

## 11. Development Phases

### Phase 1 --- Project Foundation

-   Review the existing project structure.
-   Establish design tokens.
-   Configure typography.
-   Set global styles.
-   Update metadata.
-   Create shared layout and UI components.

### Phase 2 --- Marketplace Frontend

-   Homepage.
-   Product cards.
-   Search and filtering.
-   Product detail page.
-   Responsive layout.

### Phase 3 --- Backend Integration

-   Supabase configuration.
-   Database schema.
-   Product queries.
-   Image storage.
-   Server-side validation.

### Phase 4 --- Admin System

-   Authentication.
-   Dashboard.
-   Add product.
-   Edit product.
-   Delete product.
-   Inventory status management.

### Phase 5 --- Public Product Submissions

-   Database-generated product slugs and sequential references.
-   Anonymous public submission form and server-validated photo uploads.
-   Private submitter contact details, rate limiting, and spam protection.
-   Automatically approve and publish submissions after server validation and
    abuse checks; no admin approval is required.
-   Retain admin review tools for pending submissions created by older
    deployments.
-   Let admins hide/unpublish and restore product visibility without deleting
    records, or mark a product unavailable.

### Phase 6 --- Testing and Deployment

-   Responsive testing.
-   Functional testing.
-   Security checks.
-   Performance checks.
-   Production deployment.

## 12. Acceptance Criteria

The MVP is ready when:

-   Visitors can browse the product catalog.
-   Visitors can search and filter products.
-   Visitors can open product detail pages.
-   Product condition and known defects are clearly displayed.
-   Visitors can contact the seller through WhatsApp.
-   Admins can securely log in.
-   Admins can create, edit, and delete products.
-   Admins can upload product images.
-   Admins do not enter product slugs or reference numbers manually.
-   Visitors can submit products without creating an account.
-   Valid public submissions appear in the catalog immediately without admin
    approval.
-   Hidden and unavailable products do not appear in public catalogs or detail
    pages; their product and image records remain stored.
-   Submitter contact information remains private from public visitors.
-   Product availability updates correctly.
-   The application works on desktop and mobile.
-   The production build completes successfully.

## 13. Out of Scope for MVP

Do not implement these features in the MVP:

-   Customer registration.
-   Customer accounts.
-   Online payment gateway.
-   Shopping cart.
-   Automated checkout.
-   Order tracking.
-   Seller registration.
-   Multi-vendor functionality.
-   Customer reviews.
-   Loyalty program.

These features may be considered in future versions.

## 14. Implementation Rules for AI Coding Agents

This PRD is the primary product specification.

### Before writing code

1.  Read this PRD completely.
2.  Read the existing `AGENTS.md`.
3.  Inspect the current project structure and configuration.
4.  Read relevant local Next.js documentation as required by
    `AGENTS.md`.
5.  Review the Google Stitch design reference.
6.  Create an implementation plan.
7.  Identify dependencies, assumptions, and risks.

### Development rules

-   Do not recreate the existing project.
-   Do not replace working configurations without a reason.
-   Do not invent product information.
-   Do not change the approved design direction.
-   Do not implement all phases in one operation.
-   Do not install unnecessary dependencies.
-   Keep components reusable.
-   Keep TypeScript types explicit.
-   Validate code after each implementation phase.
-   Run lint and build checks before considering a phase complete.
-   Explain changed files and implementation decisions.
-   Ask before making significant assumptions.

### First task

Implement **Phase 1 only**.

Do not start Supabase integration, admin authentication, or inventory
functionality until the frontend foundation has been reviewed and
approved.
