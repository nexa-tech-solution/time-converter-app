// Same file in the web repo (src/lib/timezone-data.ts): keep both copies identical.
export type Timezone = {
  id: string;
  city: string;
  country: string;
  flag: string;
  /** Other cities in this zone, matched by search. */
  also?: string;
};

// id | city | country | ISO country code | other cities
const ROWS = `
Pacific/Pago_Pago|Pago Pago|American Samoa|AS
Pacific/Honolulu|Honolulu|USA|US|Hawaii
America/Anchorage|Anchorage|USA|US|Alaska
America/Los_Angeles|Los Angeles|USA|US|San Francisco, Seattle, San Diego, Las Vegas, Portland, San Jose
America/Phoenix|Phoenix|USA|US|Arizona, Tucson
America/Denver|Denver|USA|US|Salt Lake City, Albuquerque
America/Chicago|Chicago|USA|US|Houston, Dallas, Austin, San Antonio, Minneapolis, New Orleans
America/New_York|New York|USA|US|Washington, Boston, Miami, Atlanta, Philadelphia, Detroit, Orlando
America/Vancouver|Vancouver|Canada|CA|Victoria
America/Edmonton|Calgary|Canada|CA|Edmonton
America/Winnipeg|Winnipeg|Canada|CA
America/Toronto|Toronto|Canada|CA|Montreal, Ottawa, Quebec
America/Halifax|Halifax|Canada|CA
America/St_Johns|St. John's|Canada|CA|Newfoundland
America/Tijuana|Tijuana|Mexico|MX
America/Mexico_City|Mexico City|Mexico|MX|Guadalajara, Monterrey
America/Cancun|Cancún|Mexico|MX|Cancun
America/Guatemala|Guatemala City|Guatemala|GT
America/El_Salvador|San Salvador|El Salvador|SV
America/Tegucigalpa|Tegucigalpa|Honduras|HN
America/Managua|Managua|Nicaragua|NI
America/Costa_Rica|San José|Costa Rica|CR|San Jose
America/Panama|Panama City|Panama|PA
America/Havana|Havana|Cuba|CU
America/Jamaica|Kingston|Jamaica|JM
America/Santo_Domingo|Santo Domingo|Dominican Republic|DO
America/Puerto_Rico|San Juan|Puerto Rico|PR
America/Bogota|Bogotá|Colombia|CO|Bogota, Medellin
America/Guayaquil|Quito|Ecuador|EC|Guayaquil
America/Lima|Lima|Peru|PE
America/Caracas|Caracas|Venezuela|VE
America/La_Paz|La Paz|Bolivia|BO
America/Santiago|Santiago|Chile|CL
America/Asuncion|Asunción|Paraguay|PY|Asuncion
America/Montevideo|Montevideo|Uruguay|UY
America/Sao_Paulo|São Paulo|Brazil|BR|Sao Paulo, Rio de Janeiro, Brasilia
America/Manaus|Manaus|Brazil|BR
America/Argentina/Buenos_Aires|Buenos Aires|Argentina|AR|Cordoba
Atlantic/Azores|Ponta Delgada|Portugal|PT|Azores
Atlantic/Reykjavik|Reykjavík|Iceland|IS|Reykjavik
Europe/London|London|United Kingdom|GB|Manchester, Edinburgh, Birmingham, England, Scotland, UK
Europe/Dublin|Dublin|Ireland|IE
Europe/Lisbon|Lisbon|Portugal|PT|Porto
Europe/Paris|Paris|France|FR|Lyon, Marseille, Nice
Europe/Madrid|Madrid|Spain|ES|Barcelona, Valencia, Seville
Atlantic/Canary|Las Palmas|Spain|ES|Canary Islands, Tenerife
Europe/Berlin|Berlin|Germany|DE|Munich, Frankfurt, Hamburg, Cologne
Europe/Amsterdam|Amsterdam|Netherlands|NL|Rotterdam, The Hague
Europe/Brussels|Brussels|Belgium|BE|Antwerp
Europe/Luxembourg|Luxembourg|Luxembourg|LU
Europe/Zurich|Zurich|Switzerland|CH|Geneva, Basel, Bern
Europe/Rome|Rome|Italy|IT|Milan, Venice, Naples
Europe/Malta|Valletta|Malta|MT
Europe/Vienna|Vienna|Austria|AT
Europe/Prague|Prague|Czechia|CZ
Europe/Bratislava|Bratislava|Slovakia|SK
Europe/Budapest|Budapest|Hungary|HU
Europe/Ljubljana|Ljubljana|Slovenia|SI
Europe/Zagreb|Zagreb|Croatia|HR
Europe/Sarajevo|Sarajevo|Bosnia and Herzegovina|BA
Europe/Belgrade|Belgrade|Serbia|RS
Europe/Skopje|Skopje|North Macedonia|MK
Europe/Tirane|Tirana|Albania|AL
Europe/Copenhagen|Copenhagen|Denmark|DK
Europe/Stockholm|Stockholm|Sweden|SE|Gothenburg
Europe/Oslo|Oslo|Norway|NO
Europe/Helsinki|Helsinki|Finland|FI
Europe/Tallinn|Tallinn|Estonia|EE
Europe/Riga|Riga|Latvia|LV
Europe/Vilnius|Vilnius|Lithuania|LT
Europe/Warsaw|Warsaw|Poland|PL|Krakow
Europe/Kiev|Kyiv|Ukraine|UA|Kiev, Lviv, Odesa
Europe/Chisinau|Chișinău|Moldova|MD|Chisinau
Europe/Bucharest|Bucharest|Romania|RO
Europe/Sofia|Sofia|Bulgaria|BG
Europe/Athens|Athens|Greece|GR
Europe/Istanbul|Istanbul|Turkey|TR|Ankara
Europe/Minsk|Minsk|Belarus|BY
Europe/Moscow|Moscow|Russia|RU|Saint Petersburg
Asia/Yekaterinburg|Yekaterinburg|Russia|RU
Asia/Novosibirsk|Novosibirsk|Russia|RU
Asia/Vladivostok|Vladivostok|Russia|RU
Africa/Casablanca|Casablanca|Morocco|MA|Rabat, Marrakesh
Africa/Dakar|Dakar|Senegal|SN
Africa/Accra|Accra|Ghana|GH
Africa/Abidjan|Abidjan|Ivory Coast|CI
Africa/Algiers|Algiers|Algeria|DZ
Africa/Tunis|Tunis|Tunisia|TN
Africa/Lagos|Lagos|Nigeria|NG|Abuja
Africa/Douala|Douala|Cameroon|CM
Africa/Kinshasa|Kinshasa|DR Congo|CD
Africa/Luanda|Luanda|Angola|AO
Africa/Tripoli|Tripoli|Libya|LY
Africa/Cairo|Cairo|Egypt|EG
Africa/Khartoum|Khartoum|Sudan|SD
Africa/Johannesburg|Johannesburg|South Africa|ZA|Cape Town, Durban, Pretoria
Africa/Harare|Harare|Zimbabwe|ZW
Africa/Lusaka|Lusaka|Zambia|ZM
Africa/Maputo|Maputo|Mozambique|MZ
Africa/Kigali|Kigali|Rwanda|RW
Africa/Nairobi|Nairobi|Kenya|KE
Africa/Kampala|Kampala|Uganda|UG
Africa/Dar_es_Salaam|Dar es Salaam|Tanzania|TZ
Africa/Addis_Ababa|Addis Ababa|Ethiopia|ET
Indian/Antananarivo|Antananarivo|Madagascar|MG
Indian/Mauritius|Port Louis|Mauritius|MU
Asia/Jerusalem|Jerusalem|Israel|IL|Tel Aviv
Asia/Beirut|Beirut|Lebanon|LB
Asia/Amman|Amman|Jordan|JO
Asia/Damascus|Damascus|Syria|SY
Asia/Baghdad|Baghdad|Iraq|IQ
Asia/Kuwait|Kuwait City|Kuwait|KW
Asia/Riyadh|Riyadh|Saudi Arabia|SA|Jeddah, Mecca
Asia/Bahrain|Manama|Bahrain|BH
Asia/Qatar|Doha|Qatar|QA
Asia/Dubai|Dubai|UAE|AE|Abu Dhabi
Asia/Muscat|Muscat|Oman|OM
Asia/Tehran|Tehran|Iran|IR
Asia/Tbilisi|Tbilisi|Georgia|GE
Asia/Yerevan|Yerevan|Armenia|AM
Asia/Baku|Baku|Azerbaijan|AZ
Asia/Kabul|Kabul|Afghanistan|AF
Asia/Karachi|Karachi|Pakistan|PK|Lahore, Islamabad
Asia/Tashkent|Tashkent|Uzbekistan|UZ
Asia/Almaty|Almaty|Kazakhstan|KZ|Astana
Asia/Bishkek|Bishkek|Kyrgyzstan|KG
Asia/Kolkata|Mumbai|India|IN|New Delhi, Bangalore, Bengaluru, Chennai, Kolkata, Hyderabad, Pune
Asia/Colombo|Colombo|Sri Lanka|LK
Indian/Maldives|Malé|Maldives|MV|Male
Asia/Kathmandu|Kathmandu|Nepal|NP
Asia/Thimphu|Thimphu|Bhutan|BT
Asia/Dhaka|Dhaka|Bangladesh|BD
Asia/Yangon|Yangon|Myanmar|MM|Rangoon
Asia/Bangkok|Bangkok|Thailand|TH|Chiang Mai, Phuket
Asia/Vientiane|Vientiane|Laos|LA
Asia/Phnom_Penh|Phnom Penh|Cambodia|KH|Siem Reap
Asia/Ho_Chi_Minh|Ho Chi Minh City|Vietnam|VN|Hanoi, Ha Noi, Da Nang, Saigon, Hai Phong, Can Tho, Nha Trang, Hue
Asia/Jakarta|Jakarta|Indonesia|ID|Bandung, Surabaya
Asia/Makassar|Denpasar|Indonesia|ID|Bali, Makassar
Asia/Jayapura|Jayapura|Indonesia|ID
Asia/Singapore|Singapore|Singapore|SG
Asia/Kuala_Lumpur|Kuala Lumpur|Malaysia|MY|Penang, Johor Bahru
Asia/Brunei|Bandar Seri Begawan|Brunei|BN
Asia/Manila|Manila|Philippines|PH|Cebu
Asia/Hong_Kong|Hong Kong|Hong Kong|HK
Asia/Macau|Macau|Macau|MO
Asia/Taipei|Taipei|Taiwan|TW|Kaohsiung
Asia/Shanghai|Shanghai|China|CN|Beijing, Shenzhen, Guangzhou, Chengdu
Asia/Ulaanbaatar|Ulaanbaatar|Mongolia|MN
Asia/Seoul|Seoul|South Korea|KR|Busan
Asia/Pyongyang|Pyongyang|North Korea|KP
Asia/Tokyo|Tokyo|Japan|JP|Osaka, Kyoto, Nagoya, Sapporo, Fukuoka
Australia/Perth|Perth|Australia|AU
Australia/Darwin|Darwin|Australia|AU
Australia/Adelaide|Adelaide|Australia|AU
Australia/Brisbane|Brisbane|Australia|AU|Gold Coast, Cairns
Australia/Sydney|Sydney|Australia|AU|Canberra
Australia/Melbourne|Melbourne|Australia|AU
Australia/Hobart|Hobart|Australia|AU|Tasmania
Pacific/Guam|Hagåtña|Guam|GU|Hagatna
Pacific/Port_Moresby|Port Moresby|Papua New Guinea|PG
Pacific/Noumea|Nouméa|New Caledonia|NC|Noumea
Pacific/Auckland|Auckland|New Zealand|NZ|Wellington, Christchurch
Pacific/Fiji|Suva|Fiji|FJ
Pacific/Tongatapu|Nukuʻalofa|Tonga|TO|Nukualofa
Pacific/Apia|Apia|Samoa|WS`;

function flagOf(code: string): string {
  return String.fromCodePoint(...Array.from(code, (c) => c.charCodeAt(0) + 0x1f1a5));
}

export const TIMEZONES: Timezone[] = ROWS.trim()
  .split("\n")
  .map((row) => {
    const [id, city, country, code, also] = row.split("|");
    return { id, city, country, flag: flagOf(code), also };
  });

// Devices report old or new IANA names depending on the OS version.
const TIMEZONE_ALIASES: Record<string, string> = {
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Katmandu": "Asia/Kathmandu",
  "Asia/Rangoon": "Asia/Yangon",
  "Europe/Kyiv": "Europe/Kiev",
  "America/Buenos_Aires": "America/Argentina/Buenos_Aires",
  "Atlantic/Faeroe": "Atlantic/Faroe",
};

const byId = new Map(TIMEZONES.map((t) => [t.id, t]));

/** Zones outside the list still get a readable name, e.g. "America/Boise" -> "Boise". */
export function findTimezone(id: string): Timezone {
  const normalizedId = TIMEZONE_ALIASES[id] ?? id;
  return (
    byId.get(normalizedId) ?? {
      id: normalizedId,
      city: (normalizedId.split("/").pop() ?? normalizedId).replace(/_/g, " "),
      country: "",
      flag: "🌐",
    }
  );
}

export function matchesTimezone(tz: Timezone, query: string): boolean {
  return `${tz.city} ${tz.country} ${tz.also ?? ""} ${tz.id}`
    .toLowerCase()
    .includes(query.trim().toLowerCase());
}
