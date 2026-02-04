# Facilitator Images Guide

This guide explains how facilitator images are managed in the MindAtlas platform.

## 📁 Image Storage Location

All facilitator images are stored in:
```
/public/images/facilitators/
```

**Current images:**
- `steph.png` - Steph's profile image (1.4 MB)
- `shannon.png` - Shannon's profile image (842 KB)

## 🎯 Centralized Image Management

All image references are managed through a single source of truth:

```typescript
// src/data/facilitatorImages.ts
export const StephImage = "/images/facilitators/steph.png";
export const ShannonImage = "/images/facilitators/shannon.png";
export const FallbackImage = "data:image/svg+xml..."; // SVG fallback
```

## 📝 How to Use in Components

### Importing
```typescript
import { StephImage, ShannonImage } from '../data/facilitatorImages';
```

### Using with Error Handling
```tsx
const [imageError, setImageError] = useState(false);

{!imageError ? (
  <img
    src={StephImage}
    alt="Steph - Mental Health Nurse"
    onError={() => setImageError(true)}
  />
) : (
  <User size={64} className="text-eucalyptus-600" />
)}
```

## 🔍 Validation

### Run Image Validation
```bash
npm run validate:images
```

This script checks:
- ✅ Image files exist
- ✅ Files are not directories
- ✅ File extensions are valid (.png, .jpg, .jpeg)
- ✅ File sizes are reasonable (warns if < 10 KB or > 5 MB)

### Build Integration
The validation script runs automatically during development and:
- **Warns** if images are missing or misconfigured
- **Does NOT fail** the build (warnings only)

## 🚀 Adding a New Facilitator Image

### Step 1: Add the image file
```bash
# Place the image in:
public/images/facilitators/facilitator-name.png
```

**Requirements:**
- Use lowercase filenames (e.g., `steph.png`, not `Steph.PNG`)
- Use `.png`, `.jpg`, or `.jpeg` extensions
- Keep file size under 2 MB (optimize for web)

### Step 2: Update the central file
```typescript
// src/data/facilitatorImages.ts
export const NewFacilitatorImage = "/images/facilitators/facilitator-name.png";
```

### Step 3: Use in components
```typescript
import { NewFacilitatorImage } from '../data/facilitatorImages';

<img src={NewFacilitatorImage} alt="New Facilitator" />
```

### Step 4: Validate
```bash
npm run validate:images
```

## 🛡️ Best Practices

### ✅ DO
- Always use the centralized imports from `facilitatorImages.ts`
- Use absolute paths starting with `/images/facilitators/`
- Include error handling with fallback UI
- Optimize images before adding (compress, resize)
- Use lowercase filenames to avoid Linux case-sensitivity issues

### ❌ DON'T
- Don't use relative paths like `../public/images/...`
- Don't import images directly in components
- Don't use hardcoded paths in multiple places
- Don't forget the `onError` handler
- Don't upload images larger than 2 MB without optimization

## 🔧 Troubleshooting

### Images not showing in production
**Problem:** Images work locally but not in production
**Solution:**
- Ensure images are in `/public/images/facilitators/`
- Use absolute paths: `/images/facilitators/image.png`
- Check build output: `ls dist/images/facilitators/`

### Images showing broken icon
**Problem:** Image fails to load
**Solution:**
- Check the file exists: `ls public/images/facilitators/`
- Run validation: `npm run validate:images`
- Verify the path in `facilitatorImages.ts`
- Check browser console for errors

### Case sensitivity issues
**Problem:** Works on Windows/Mac but fails on Linux
**Solution:**
- Use lowercase filenames consistently
- Update references to match exact case

## 📊 Current Usage

Facilitator images are used in:
- `src/pages/FacilitatorsPage.tsx` - Main facilitator profiles
- `src/pages/OneOnOneSessionsPage.tsx` - Session booking page

## 🔐 Security & Performance

- Images are served statically from `/public` (no database queries)
- Lazy loading with `loading="lazy"` attribute
- Fallback handling prevents broken UI
- Error boundaries catch image loading failures
- Validation ensures files are properly configured

## 📚 Related Files

- `/public/images/facilitators/` - Image storage
- `src/data/facilitatorImages.ts` - Central image registry
- `scripts/validate-facilitator-images.js` - Validation script
- `src/pages/FacilitatorsPage.tsx` - Main usage example
- `src/pages/OneOnOneSessionsPage.tsx` - Session booking usage

---

**Last Updated:** February 2, 2026
**Maintained By:** MindAtlas Development Team
