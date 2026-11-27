# Exchange Helper – Portfolio Project Summary

## Overview

**Exchange Helper** is a comprehensive, data-driven web platform designed to help Aarhus University students plan, evaluate, and document their semester abroad exchanges. The platform aggregates 461+ travel reports from 91 universities across 44 countries, providing peer-reviewed insights on logistics, housing, courses, social life, and common pitfalls.

**Live Features**: Rankings, filters, search, dynamic course tables, housing guides, and an interactive cost/quality comparison tool.

---

## Key Features

### 1. **Travel Reports Database**
- **461 curated travel reports** from students who have completed exchanges
- Searchable by university, country, keyword, topic (visa, housing, courses, social life)
- Summary statistics: costs, housing types, course recognition, recommendation rates
- Flagging system for outdated or conflicting information

### 2. **Smart Destination Ranking** ("Where to go")
- **Multiple ranking metrics**:
  - **Overall best** (weighted combination of all factors)
  - Most popular (by report count)
  - Highest rated (recommendation percentage)
  - Best social life (based on student feedback)
  - Easiest paperwork (problem frequency)
  - Cheapest (median monthly rent)
- **Dynamic filtering**: By country, search terms
- **View toggles**: Universities vs. Countries
- **Sample bias correction**: Places with few reports are pulled toward the average

### 3. **Exchange Guides**
- **Pinned extensive guides** for key destinations (Sophia University, USTC)
- Sections for each exchange stage: Decide → Apply → Courses → Visa/Insurance → Housing → Coming Home
- Student-authored, peer-reviewed content
- Quality tracking: last updated dates, verification timestamps, flags for stale sections

### 4. **Course Matcher**
- Keyword-based overlap detection between home and host university courses
- Helps students predict course recognition
- Lists what courses were recognized as what at Aarhus University
- Dynamically aggregates data from travel reports

### 5. **Housing Insights**
- **Aggregated housing data** from multiple students
- Types of housing (on-campus, shared, private)
- Cost ranges and tips grouped by accommodation type
- Prevents repetitive data display through intelligent aggregation

### 6. **Interactive Stats Page**
- **Visual dot field** showing student survey responses (461 dots = 461 reports)
- Color-coded for outcomes: success, problems, recommendations
- Interactive selector for problem categories
- Key statistics: "9 in 10 students recommend their exchange"

### 7. **Camps & Opportunities**
- Separate section for summer schools and short programs
- Link to external opportunity finder
- Student guides for winter camps and exchange programs

---

## Technical Stack

### Frontend
- **HTML5**: Semantic markup, accessibility-first structure
- **CSS3**: Custom properties (variables), flexbox, grid, responsive design
- **Vanilla JavaScript**: No frameworks — pure JS for routing, filtering, data aggregation
- **SVG**: Logo and favicon assets

### Architecture
- **Single-page application** with hash-based routing (#exchanges, #camps, #guide-sophia, etc.)
- **Modular data files**: guides.js, reports.js, opportunities.js, flags.js, plan.js
- **Dynamic rendering**: JavaScript builds tables, filters, and layouts on-the-fly
- **Search indexing**: Custom FTS (full-text search) implementation

### Key Files
- `index.html` — Stats page with problem analysis
- `home.html` — Main wiki/reviews hub (dynamic app)
- `destinations.html` — Ranking/comparison tool
- `app.js` — Core router and UI logic (~1700 lines)
- `style.css` — Shared design system (496 lines)
- `/data/` — Travel reports, guides, opportunities, flags

---

## Design System

### Visual Identity
- **Color Palette**: Navy (#1d3557), light backgrounds, teal accents (#5cc3ad), golden focus (#f4d35e)
- **Typography**: 
  - Headings: Bricolage Grotesque (bold, geometric)
  - Body: Atkinson Hyperlegible (accessible, readable)
- **Logo**: Globe with exchange arrows, symbolizing cross-cultural connection
- **Favicon**: SVG icon reflecting site branding

### Responsive & Accessible
- ✅ **Mobile-first** responsive design (flexbox, grid, clamp())
- ✅ **Dark mode** support with complete CSS variable overrides
- ✅ **WCAG AA** color contrast compliance
- ✅ **Keyboard navigation** with visible focus states
- ✅ **Semantic HTML** with aria-labels
- ✅ **Reduced motion** support (`prefers-reduced-motion: reduce`)
- ✅ **Touch-friendly** targets (40px+ minimum)

---

## Data & Insights

### Aggregation & Analysis
- **Travel report parsing**: Extracts housing, courses, problems, costs, recommendations
- **Statistical analysis**: Averages, medians, percentiles, recommendation rates
- **Problem categorization**: 8+ categories (visa, documents, housing, social, etc.)
- **Cost analysis**: Monthly rent aggregated, capped at 5,000+ DKK
- **Course recognition tracking**: Maps which host courses count as what at AU

### Deduplication & Optimization
- Housing entries aggregated by type + cost (eliminates 10x repetition)
- Course tables only show relevant columns (remove empty columns)
- Dynamic column hiding based on data availability
- Intelligent grouping prevents information overload

---

## User Experience

### Navigation
- **Consistent navbar** across all pages (Where to go → Reviews → Plan my exchange → Course matcher → Camps → Stats)
- **Persistent dark hero header** with matching design across pages
- **Hash-based routing** for deep linking and bookmarking
- **Breadcrumb trails** for context

### Filtering & Search
- **Full-text search** across guides and reports
- **Country filter** with live results
- **Sorting options** (popularity, rating, cost, etc.)
- **Persistent session storage** (filters remembered during session)
- **Live status updates** (count of matches, hidden entries)

### Content Organization
- **Staged information architecture**: Decide → Apply → Travel → Return
- **Progressive disclosure**: Summary cards → detailed reports
- **Multiple views**: By university, by country, by keyword
- **Related content links**: Each guide connects to relevant reports/opportunities

---

## Impact & Value

### For Students
- **Peer-reviewed decisions**: Read what actual students experienced
- **Data-driven comparisons**: Rank by what matters most (cost, social life, paperwork)
- **Practical logistics**: Housing tips, visa checklists, course recognition
- **Community insights**: 461+ students sharing lessons learned

### For Universities
- **Student success**: Better-prepared exchange students
- **Reputation building**: Real student outcomes documented
- **Program improvement**: Identify common pain points
- **Transparency**: Honest feedback loop from exchange experience

### Technical Excellence
- **Performance**: Zero external dependencies, instant search/filtering
- **Maintainability**: Clean architecture, reusable components
- **Accessibility**: WCAG AA compliant, inclusive design
- **Scalability**: Grows with new reports without code changes
- **User-centric**: Design driven by student needs

---

## Project Achievements

✅ **Comprehensive data system** — 461 reports, 91 universities, 44 countries aggregated  
✅ **Smart algorithms** — Problem analysis, ranking systems, course matching  
✅ **Polished UX** — Intuitive navigation, powerful search, responsive design  
✅ **Production-ready design** — Cohesive visual system across all pages  
✅ **Accessibility-first** — Dark mode, keyboard navigation, WCAG compliance  
✅ **Performance** — Vanilla JS, no frameworks, instant filtering  
✅ **Documentation** — Design tokens, review checklist, user guides  

---

## Learning Outcomes

Building Exchange Helper demonstrated expertise in:
- **Data-driven design**: Aggregating and visualizing complex datasets
- **Frontend architecture**: Building scalable single-page applications without frameworks
- **UX optimization**: Creating intuitive interfaces for information discovery
- **Design systems**: Maintaining consistency across multiple pages with CSS variables
- **Accessibility**: Building inclusive experiences for all users
- **Problem-solving**: Innovative solutions (housing aggregation, column hiding, bias correction)
- **Full-stack thinking**: Understanding data flow from collection to visualization

---

## URL & Access

**Repository**: D:\Github Repos\Exchange-helper  
**Main Pages**:
- Stats: `index.html`
- Reviews & Guides: `home.html`
- Destination Rankings: `destinations.html`

**Technologies**: HTML5, CSS3, Vanilla JavaScript, SVG  
**Browser Support**: Modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

---

## Summary

Exchange Helper is a **sophisticated data platform** that transforms student travel reports into actionable insights. Through intelligent aggregation, thoughtful design, and comprehensive features, it empowers exchange students to make informed decisions while providing universities with real student feedback.

The project demonstrates **full-stack web development skills**: data management, algorithm design, responsive UI, accessibility standards, and production-quality polish—all built with vanilla technologies and clean architecture.

**Perfect for**: Demonstrating web development expertise, data visualization, UX design thinking, and commitment to accessibility.
