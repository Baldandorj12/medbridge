# Body Render Assets

Prototype-д зориулж шинээр үүсгэсэн generic 3D medical mannequin asset-үүд.

## Files

- `body-front.png` - урд тал, transparent background
- `body-back.png` - ар тал, transparent background
- `head-front.png` - толгой/цээж close-up, transparent background
- `*-chromakey.png` - эх үүсвэр, flat green background-тай хувилбар
- `preview-contact-sheet.jpg` - QA preview

## Intended Use

Эдгээрийг `flow1-prototype.html`-ийн body map дээр ашиглаж болно.

Хамгийн энгийн туршилт:

1. `body-front.png`-ийг HTML-ийн хажууд `body-front.png` нэрээр тавих.
2. `body-back.png`-ийг HTML-ийн хажууд `body-back.png` нэрээр тавих.
3. Head detail screen хэрэгтэй бол `head-front.png`-ийг ашиглах.

## Notes

- Asset-үүд нь reference screenshot-уудыг шууд хуулбарлаагүй, шинээр generate хийсэн generic render.
- Prototype-д OK. Production-д ашиглахын өмнө брэндийн style guide, privacy/medical safety copy, visual accessibility-тай дахин тулгана.
- Body-region hit box-уудыг зураг оруулсны дараа UI дээр дарж шалгаад `BOXES` тохиргоогоор нарийвчлан тааруулах хэрэгтэй.
