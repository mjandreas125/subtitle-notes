/// The Android launcher PNGs are generated from the same three-card idea in
/// mobile/tool/make_icons.py. This vector version keeps that exact mark crisp
/// in website headers, instead of drawing a second, unrelated logo. The
/// launcher's darker base strip is left out on the web: on a flat page it read
/// as a shadow under the mark rather than as part of it.
export const brandIcon = (className = 'brand-icon') => `<svg class="${className}" viewBox="0 0 64 64" role="img" aria-label="Subtitle Notes">
  <rect width="64" height="64" rx="15" fill="#2BA84A"/>
  <g transform="translate(10 22) rotate(13 17 12)"><rect width="34" height="24" rx="6" fill="#1F9BE0"/></g>
  <g transform="translate(22 22) rotate(-11 17 12)"><rect width="34" height="24" rx="6" fill="#F2A20C"/></g>
  <rect x="14" y="16" width="36" height="27" rx="8" fill="#fff"/>
  <rect x="20" y="25" width="24" height="4" rx="2" fill="#2BA84A"/>
  <rect x="20" y="33" width="15" height="4" rx="2" fill="#6EE794"/>
</svg>`;

export const brandFavicon = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='15' fill='%232BA84A'/%3E%3Cg transform='translate(10 22) rotate(13 17 12)'%3E%3Crect width='34' height='24' rx='6' fill='%231F9BE0'/%3E%3C/g%3E%3Cg transform='translate(22 22) rotate(-11 17 12)'%3E%3Crect width='34' height='24' rx='6' fill='%23F2A20C'/%3E%3C/g%3E%3Crect x='14' y='16' width='36' height='27' rx='8' fill='white'/%3E%3Crect x='20' y='25' width='24' height='4' rx='2' fill='%232BA84A'/%3E%3Crect x='20' y='33' width='15' height='4' rx='2' fill='%236EE794'/%3E%3C/svg%3E`;
