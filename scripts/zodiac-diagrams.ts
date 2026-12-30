import sharp from 'sharp'
import { ZODIAC_SIGNS } from '../lib/utils/zodiac'
import { daytimeExample } from '../lib/zodiac-guide'

// Three labelled moments of a day. The sun separates the two sample births.
async function draw() {
	for (const [i, sign] of ZODIAC_SIGNS.entries()) {
		const prior = ZODIAC_SIGNS[(i + 11) % 12]
		const { date, time, year } = daytimeExample(sign)
		const rays = Array.from(
			{ length: 48 },
			(_, index) =>
				`<path d="M0 -72V-${index % 2 ? 87 : 104}" transform="rotate(${index * 7.5})"/>`
		).join('')
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="586" viewBox="0 0 1080 586">
  <defs>
   <radialGradient id="day"><stop stop-color="#ffe4a0"/><stop offset="1" stop-color="#fffbf0"/></radialGradient>
   <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#ffe799"/><stop offset="1" stop-color="#ec993b"/></linearGradient>
  </defs>
  <rect x="0" y="0" width="1080" height="586" fill="#fffbf0" rx="38"/>
  <circle cx="540" cy="285" r="248" fill="url(#day)" opacity=".74"/>
  <g fill="#192d50" text-anchor="middle" font-family="Arial, sans-serif">
  <text x="540" y="78" font-size="55" font-weight="bold">${date} ${year}</text>
  <text x="540" y="132" font-size="39" fill="#52627b">Московское время</text>
  <path d="M64 365Q540 150 1016 365" fill="none" stroke="#c89a56" stroke-dasharray="7 9" stroke-width="3"/>
  <g transform="translate(540 258)" stroke="#ca872d" stroke-width="3" stroke-linecap="round">
    ${rays}<circle r="60" fill="url(#sun)" /><circle r="49" fill="none" stroke="#fff4cc"/>
  </g>
  <path d="M75 390H540" stroke="#627fa4" stroke-width="6"/><path d="M540 390H1005" stroke="#bb7923" stroke-width="6"/>
  <g stroke="#fffbf0" stroke-width="7"><circle cx="200" cy="390" r="17" fill="#496d9d"/><circle cx="880" cy="390" r="17" fill="#bb7923"/></g>
  <path d="M540 370l20 20-20 20-20-20Z" fill="#192d50"/>
  <g font-size="47"><text x="200" y="463">06:00</text><text x="540" y="463">≈ ${time}</text><text x="880" y="463">18:00</text></g>
  <g font-weight="bold" font-size="52"><text x="200" y="535" fill="#294f82">${prior.name}</text><text x="540" y="535" font-size="41" font-weight="normal">переход</text><text x="880" y="535" fill="#895117">${sign.name}</text></g>
  </g></svg>`
		await sharp(Buffer.from(svg))
			.png({ palette: true, quality: 90, compressionLevel: 9 })
			.toFile(`public/images/tools/diagrams/zodiac-${sign.id}.png`)
	}
}
void draw()
