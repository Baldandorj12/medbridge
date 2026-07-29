# WebMD-Style Body Map Asset Pack

Энэ folder нь WebMD symptom checker шиг body-part highlight хийхэд хэрэгтэй base render + region catalog юм.

## Хэдэн зураг хэрэгтэй вэ?

Нэг body part тутам тусдаа зураг хийх шаардлагагүй.

Зөв бүтэц:

- 6 minimum base image
- 9 recommended base image
- 60-90 SVG/JSON mask region

Энэ folder-д одоогоор 9 base image байна:

- `body-front.png`
- `body-back.png`
- `head-front.png`
- `upper-body-front.png`
- `torso-front.png`
- `abdomen-pelvis-front.png`
- `legs-front.png`
- `torso-back.png`
- `legs-back.png`

## Яаж ажиллуулах вэ?

1. Base image-г дэлгэц дээр тавина.
2. `region-catalog.json`-оос тухайн view-д харьяалагдах region-үүдийг уншина.
3. Hover/tap үед region-ийн shape-г SVG overlay дээр цэнхэрээр будна.
4. Label pill-г region-ийн centroid орчимд байрлуулна.
5. Том хэсэг дээр дарахад zoom view рүү шилжинэ. Жишээ: `head` -> `head-front`, `chest` -> `torso-front`.

## Яагаад ийм бүтэц зөв вэ?

- Апп хурдан: 80 хэсэгт 80 зураг ачаалахгүй.
- Засахад амар: хэсгийн байрлал буруу бол JSON дахь coordinate л засна.
- WebMD шиг мэдрэмжтэй: base render хэвээр, дээр нь translucent blue mask сууна.
- Лицензийн эрсдэл багатай: asset-үүд шинээр generate хийсэн generic render.

## Дараагийн хийх ажил

- Prototype-д region renderer нэмэх.
- `region-catalog.json`-ийн coordinate-уудыг UI дээр drag/tune хийж нарийвчлах.
- Гар, хөл, нүүрний нарийвчилсан sub-view хэрэгтэй бол нэмэлт base image үүсгэх.
